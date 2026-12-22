const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const nodemailer = require('nodemailer');

// Capture mail instead of sending it
const sent = [];
nodemailer.createTransport = () => ({
  sendMail: (mail, cb) => { sent.push(mail); cb(null); },
});
const app = require('./server.cjs');

let server, port;
before(() => new Promise((done) => {
  server = app.listen(0, '127.0.0.1', () => { port = server.address().port; done(); });
}));
after(() => server.close());

const post = async (path, body) => {
  const res = await fetch(`http://127.0.0.1:${port}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.status;
};
const inquiry = { fullName: 'A', inquiryType: 'General Inquiry', message: 'Hi' };
const requestOtp = async (email) => {
  assert.equal(await post('/send-otp', { email }), 200);
  return sent.at(-1).text.match(/\d{6}/)[0];
};

test('a code verifies once, and confirmations go to one plain address', async () => {
  const email = 'a@example.com';
  const otp = await requestOtp(email);
  assert.equal(await post('/verify-otp', { email, otp }), 200);
  assert.equal(await post('/verify-otp', { email, otp }), 400);
  assert.equal(await post('/send-confirmation', { ...inquiry, email }), 200);
  assert.equal(sent.at(-1).to, email);
  assert.equal(await post('/send-confirmation', { ...inquiry, email: 'a@example.com,b@example.com' }), 400);
});

test('codes expire after 10 minutes', async (t) => {
  const email = 'b@example.com';
  const otp = await requestOtp(email);
  const later = Date.now() + 10 * 60 * 1000 + 1000;
  t.mock.method(Date, 'now', () => later);
  assert.equal(await post('/verify-otp', { email, otp }), 400);
});

test('five wrong guesses invalidate the code', async () => {
  const email = 'c@example.com';
  const otp = await requestOtp(email);
  for (let i = 0; i < 5; i++) assert.equal(await post('/verify-otp', { email, otp: 'wrong' }), 400);
  assert.equal(await post('/verify-otp', { email, otp }), 400);
});

test('rejects multiple recipients, then rate limits', async () => {
  const before = sent.length;
  assert.equal(await post('/send-otp', { email: 'a@example.com,b@example.com' }), 400);
  assert.equal(await post('/send-otp', { email: ['a@example.com'] }), 400);
  assert.equal(await post('/send-otp', { email: 'd@example.com' }), 429);
  assert.equal(sent.length, before);
});

test('oversized uploads are refused from the header alone', async () => {
  const status = await new Promise((resolve, reject) => {
    const req = http.request({
      port, host: '127.0.0.1', method: 'POST', path: '/api/gallery/uploads',
      headers: { 'Content-Type': 'multipart/form-data; boundary=x', 'Content-Length': 200 * 1024 * 1024 },
    }, (res) => { resolve(res.statusCode); req.destroy(); });
    req.on('error', reject);
    req.flushHeaders();
  });
  assert.equal(status, 413);
});
