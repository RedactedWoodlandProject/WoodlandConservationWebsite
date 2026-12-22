/**
 * ============================================================
 *  Saint Margaret’s Bay Area Gallery Backend Server
 *  ------------------------------------------------------------
 *  Description:
 *  This Express.js server provides backend functionality for the
 *  Saint Margaret’s Bay Area Gallery web application. It handles
 *  image uploads, OTP-based email verification, contact form
 *  confirmation emails, and serves verified images for display.
 *
 *  Key Features:
 *   - Secure image uploads with file type and size validation
 *   - Temporary unapproved image storage before admin verification
 *   - OTP (One-Time Password) email verification using Nodemailer
 *   - Inquiry confirmation email system
 *   - Basic in-memory rate limiting per IP address
 *   - Static file serving for approved images and frontend build
 *
 *  Tech Stack:
 *   - Node.js + Express.js
 *   - Nodemailer (email service)
 *   - Multer (file uploads)
 *   - CORS & Body-Parser middleware
 *
 *  Directory Structure:
 *   - /gallery/approved     → Verified images (served via /api/gallery/approved endpoint)
 *   - /gallery/unapproved   → Pending images awaiting verification
 *   - /dist                 → Frontend build output served by Express
 *
 *  Environment Notes:
 *   - EMAIL_USER and EMAIL_PASS are read from .env.local (see .env.example).
 *   - OTPs are stored in-memory, expire after 10 minutes and are single-use.
 *     Use a database or cache (e.g., Redis) for production-grade apps.
 *
 *  Authors:
 *   @author Mohammad Zaid Khan
 *   @author Samson Mate
 *
 *  Last Updated: October 2025
 * ============================================================
 */

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const nodemailer = require('nodemailer');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const envFile = path.join(__dirname, '.env.local');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const { EMAIL_USER, EMAIL_PASS } = process.env;
if (!EMAIL_USER || !EMAIL_PASS) {
  console.warn('EMAIL_USER / EMAIL_PASS not set: contact form emails will fail. See .env.example.');
}

const app = express();
const PORT = 5555;

app.use(bodyParser.json());
app.use(cors());

// ==== Paths ====
const approvedPath = path.join(__dirname, 'gallery', 'approved');
const unapprovedPath = path.join(__dirname, 'gallery', 'unapproved');

fs.mkdirSync(approvedPath, { recursive: true });
fs.mkdirSync(unapprovedPath, { recursive: true });

// ==== Multer Storage ====
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, unapprovedPath),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

// Allow only common image mime types/extensions
const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;
const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isImageMime = file.mimetype.startsWith('image/');
    if (!isImageMime || !allowedExtensions.has(ext)) {
      return cb(new Error('Only image files are allowed (.jpg, .jpeg, .png, .webp)'));
    }
    cb(null, true);
  }
});

// Reject oversized requests before anything is written to disk
function limitUploadSize(req, res, next) {
  const length = Number(req.headers['content-length']);
  if (!length) return res.status(411).json({ error: 'Content-Length is required' });
  // 1 MB allowance for multipart headers
  if (length > MAX_UPLOAD_BYTES + 1024 * 1024) {
    return res.status(413).json({ error: 'Total upload exceeds 100MB limit' });
  }
  next();
}

// In-memory rate limit: max requests per IP per 10 minutes
// shortcut: behind a reverse proxy all visitors share one IP, set Express 'trust proxy' when deploying behind one
function rateLimit(maxAttempts) {
  const windowMs = 10 * 60 * 1000;
  const attemptsByIp = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const recent = (attemptsByIp.get(req.ip) || []).filter((t) => now - t < windowMs);
    if (recent.length >= maxAttempts) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }
    recent.push(now);
    attemptsByIp.set(req.ip, recent);
    next();
  };
}

// ==== In-memory store for OTPs ====
const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const otpStore = new Map(); // email -> { otp, expires, attempts }

// One plain address only: separators would let a caller add extra recipients
const isEmail = (value) =>
  typeof value === 'string' && value.length <= 254 && /^[^\s@,;:<>"()]+@[^\s@,;:<>"()]+\.[^\s@,;:<>"()]+$/.test(value);

function checkOtp(email, otp) {
  const entry = otpStore.get(email);
  if (!entry) return false;
  if (Date.now() > entry.expires || entry.attempts >= MAX_OTP_ATTEMPTS) {
    otpStore.delete(email);
    return false;
  }
  if (entry.otp === otp) return true;
  entry.attempts += 1;
  return false;
}

// ==== Email Configuration ====
const transporter = nodemailer.createTransport({
  service: 'Gmail',
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

// ==== OTP Generation ====
const generateOtp = () => crypto.randomInt(100000, 1000000).toString();

/**
 * ==== API ROUTES ====
 */

// ==== Send OTP ====
app.post('/send-otp', rateLimit(5), (req, res) => {
  const { email } = req.body || {};
  if (!isEmail(email)) return res.status(400).json({ error: 'A valid email is required' });

  const otp = generateOtp();
  const now = Date.now();
  for (const [key, entry] of otpStore) if (now > entry.expires) otpStore.delete(key);
  otpStore.set(email, { otp, expires: now + OTP_TTL_MS, attempts: 0 });

  const mailOptions = {
    from: EMAIL_USER,
    to: email,
    subject: 'Your OTP for Verification',
    text: `Your OTP is ${otp}. It will expire in 10 minutes.`,
  };

  transporter.sendMail(mailOptions, (err) => {
    if (err) {
      console.error('Failed to send OTP email:', err);
      return res.status(500).json({ error: 'Failed to send OTP. Please try again.' });
    }
    console.log('OTP sent to:', email);
    res.status(200).json({ message: 'OTP sent successfully' });
  });
});

// ==== Verify OTP ====
app.post('/verify-otp', rateLimit(20), (req, res) => {
  const { email, otp } = req.body || {};
  if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required' });

  if (checkOtp(email, otp)) {
    otpStore.delete(email); // single use
    return res.status(200).json({ message: 'OTP verified successfully' });
  }

  res.status(400).json({ error: 'Invalid or expired OTP' });
});

// ==== Send Confirmation Email ====
// shortcut: trusts the form to have verified the OTP first, check it here before a public deployment
app.post('/send-confirmation', rateLimit(10), (req, res) => {
  const { email, fullName, inquiryType, message } = req.body || {};

  if (!email || !fullName || !inquiryType || !message) {
    return res.status(400).json({ error: 'All fields are required to send confirmation email' });
  }
  if (!isEmail(email)) return res.status(400).json({ error: 'A valid email is required' });

  const mailOptions = {
    from: EMAIL_USER,
    to: email,
    subject: 'Confirmation of Your Inquiry',
    text:
      `Hello ${fullName},\n\n` +
      `Thank you for reaching out to us with your inquiry. Here are the details:\n\n` +
      `Inquiry Type: ${inquiryType}\nMessage: ${message}\n\n` +
      `We will get back to you as soon as possible.\n\n` +
      `Best regards,\nThe Support Team`,
  };

  transporter.sendMail(mailOptions, (err) => {
    if (err) {
      console.error('Failed to send confirmation email:', err);
      return res.status(500).json({ error: 'Failed to send confirmation email' });
    }
    console.log('Confirmation email sent to:', email);
    res.status(200).json({ message: 'Confirmation email sent successfully' });
  });
});

// ==== Upload Images ====
function handleUpload(req, res) {
  // Check if files are present
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }

  // Collect uploaded files
  const uploadedFiles = req.files.map(file => file.filename);
  console.log(`Uploaded ${uploadedFiles.length} image(s) to unapproved folder.`);

  res.status(200).json({
    message: `Successfully uploaded ${uploadedFiles.length} image(s)! They will be visible for everyone once verified by site administrators.`,
    files: uploadedFiles,
  });
}

// New RESTful upload endpoint (preferred)
const uploadMiddleware = [rateLimit(20), limitUploadSize, upload.array('images')];
app.post('/api/gallery/uploads', uploadMiddleware, handleUpload);

// Back-compat legacy endpoint
app.post('/upload-image', uploadMiddleware, handleUpload);

/**
 * Returns list of verified images urls
 */
app.get('/api/gallery/approved', (req, res) => {
  fs.readdir(approvedPath, (err, files) => {
    if (err) return res.status(500).json({ error: 'Could not read verified images' });

    const imageFiles = files.filter(f => allowedExtensions.has(path.extname(f).toLowerCase()));
    // Use /api/gallery/approved/ prefix so images are accessible through the API proxy
    const urls = imageFiles.map(fname => `/api/gallery/approved/${fname}`);
    res.json({ images: urls });
  });
});

// ==== Serve verified images as static files through API endpoint ====
app.use('/api/gallery/approved', express.static(approvedPath));

// ==== Serve Frontend and catch-all for SPA ====
const clientBuildPath = path.join(__dirname, 'dist');
app.use(express.static(clientBuildPath));
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'));
});

// ==== Start Server ====
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
