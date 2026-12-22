# Woodland Conservation Site

A full-stack web application for promoting woodland conservation, biodiversity awareness, and community engagement in the Saint Margaret's Bay Area. This platform combines educational resources, interactive galleries, and conservation initiatives into a modern, accessible web experience.

![Home page](docs/screenshots/home.jpg)

## Team

Built for CSCI 3428 (Software Engineering) at Saint Mary's University by two teams. The original team started the project and passed it on to the current team, which continued its development.

### Original Team

Started the project and handed it over.

| Member | Areas |
|---|---|
| Alexander Colpitts | Weather widget, Ecosystem page |
| Aaron Jayawardana | Gallery page |
| Mohammad Zaid Khan | Backend server, contact form, dark mode |
| Raish Raj Joshi | App structure, navigation, Home, About, Ecosystem and Natural Burial pages |
| Tania Terence | Navigation and footer, Home and About pages |
| Thomas Lama | Natural Burial page |

### Current Team

Took over the project from the original team and continued it.

| Member | Areas |
|---|---|
| Samson Mate | Gallery and uploads, backend server, proximity audio, map details and compass, custom cursor |
| Olivia McNeill | Accessibility design across the entire site, Home page development |
| Jaden Eisenhauer | About, Contact, Ecosystem, Gallery, Natural Burial, Fauna/Flora/Funga and shop pages, styling |
| Freddy Rideout | Navigation, Home, Ecosystem and Natural Burial pages |
| Yacklin/Yilin Huang | Shop and Fauna/Flora/Funga pages |
| Afif Mahmud | Interactive map library, site map page |

## Project Overview

The Woodland Conservation Site is a React-based web application designed to:
- Educate visitors about local flora, fauna, and funga
- Provide a community gallery for sharing nature photography
- Promote sustainable practices and natural burial options
- Facilitate community engagement through contact forms and inquiries
- Offer accessible features like text-to-speech for all users

## Features

### Interactive Gallery
- **Image Upload System**: Visitors can upload nature photos (JPG, PNG, WebP)
- **Manual Approval**: Uploads stay in an unapproved folder until an administrator moves them
- **Public Gallery Display**: Verified images are displayed in a beautiful grid layout
- **Drag & Drop Interface**: Built with `@hello-pangea/dnd` for intuitive organization

![Gallery page](docs/screenshots/gallery.jpg)

### Interactive Site Map
- **Markers, Trails & Regions**: Driven by one config file (see the [map library docs](src/Components/MapsLib/README.md))
- **Place Details**: Google Places data, with Street View as the fallback
- **Location Features**: Optional user tracking and narration near points of interest

### Educational Pages
- **Home**: Hero section with text-to-speech functionality and conservation overview
- **Ecosystem**: Information about local ecosystems and biodiversity
- **Fauna/Flora/Funga**: Detailed information about local species
- **Natural Burial**: Sustainable burial practices and options
- **About & Contact**: Organization information and inquiry forms

| Ecosystem | Fauna / Flora / Funga |
|---|---|
| ![Ecosystem page](docs/screenshots/ecosystem.jpg) | ![Fauna, Flora and Funga page](docs/screenshots/species.jpg) |

### Communication Features
- **OTP Email Verification**: Contact form emails are verified with a one-time code sent through Nodemailer
- **Contact Form Confirmation**: Automated email responses to inquiries
- **Rate Limiting**: Uploads and email requests are limited per IP address

### Accessibility
- **Text-to-Speech**: Browser speech synthesis (Web Speech API) on content pages and map markers
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Dark/Light Mode**: Theme switching for user preference

## Tech Stack

### Frontend
- **React 19** with Vite for fast development and building
- **Tailwind CSS 4** for utility-first styling
- **React Router DOM** for client-side routing
- **React Icons** for consistent iconography
- **@hello-pangea/dnd** for drag-and-drop functionality
- **@react-google-maps/api** for the interactive map
- **Axios** for HTTP requests

### Backend
- **Express.js** server with RESTful API
- **Multer** for file upload handling
- **CORS** for cross-origin resource sharing
- **Nodemailer** for OTP and confirmation emails

### Development Tools
- **ESLint** for code quality
- **Cypress** for end-to-end and component tests
- **PostCSS** & **Autoprefixer** for CSS processing
- **Concurrently** for running multiple processes
- **Vite** for fast development server and building

## Project Structure

```
WoodlandConservationWebsite/
├── src/
│   ├── Components/          # Reusable UI components
│   │   ├── MapsLib/         # Config-driven map library
│   │   ├── GoogleMapView.jsx # Map container
│   │   ├── ImageCard.jsx    # Gallery image card
│   │   ├── navbar.jsx       # Navigation and footer
│   │   ├── UploadSection.jsx # Image upload interface
│   │   ├── VerifiedGallery.jsx # Gallery display
│   │   └── Weather.jsx      # Weather information
│   ├── pages/               # Page components
│   │   ├── Home.jsx         # Landing page
│   │   ├── About.jsx        # About us page
│   │   ├── Contact.jsx      # Contact form
│   │   ├── Ecosystem.jsx    # Ecosystem information
│   │   ├── FaunaFloraFunga.jsx # Species information
│   │   ├── Gallery.jsx      # Main gallery page
│   │   ├── NaturalBurial.jsx # Burial practices
│   │   ├── SiteMap.jsx      # Interactive map page
│   │   └── Ecommerce.jsx    # E-commerce
│   ├── assets/              # Static images and resources
│   ├── App.jsx              # Main app component with routing
│   └── main.jsx             # Application entry point
├── public/                  # Public assets
├── gallery/                 # Image storage
│   ├── approved/           # Verified public images
│   └── unapproved/         # Pending images (placeholders; real uploads are git-ignored)
├── cypress/                 # End-to-end and component tests
├── .env.example            # Environment variable template
├── docs/screenshots/        # README images
├── IMAGE_CREDITS.md        # Photo authors and licenses
├── server.cjs              # Express backend server
├── package.json            # Dependencies and scripts
└── configuration files     # Vite, Tailwind, ESLint, etc.
```

## Getting Started

### Prerequisites
- Node.js 20.19+ or 22.12+ (npm is included)
- Git for version control
- Optional API credentials, listed in step 3

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/RedactedWoodlandProject/WoodlandConservationWebsite.git
   cd WoodlandConservationWebsite
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in the values:
   ```bash
   cp .env.example .env.local
   ```

   | Variable | Used for | Where to get it |
   |---|---|---|
   | `VITE_GOOGLE_MAPS_API_KEY` | Site map | [Google Cloud Console](https://console.cloud.google.com/): enable Maps JavaScript, Places, Directions, Geocoding and Street View Static APIs |
   | `VITE_OPENWEATHER_API_KEY` | Navbar weather | [OpenWeather](https://openweathermap.org/api) |
   | `EMAIL_USER`, `EMAIL_PASS` | Contact form emails | A Gmail address and an [app password](https://support.google.com/accounts/answer/185833) |

   The site runs without them, but the matching feature will not work. `.env.local` is git-ignored; never commit it.
   `VITE_` values are included in the browser bundle, so restrict the Google key by HTTP referrer and by API.

4. **Start the development server**
   ```bash
   npm run dev
   ```
   This starts the frontend at http://localhost:3080 and the backend at http://localhost:5555. Open the frontend URL.

## Available Scripts

- `npm run dev` - Start development server (frontend + backend)
- `npm run build` - Build for production
- `npm run lint` - Run ESLint for code quality
- `npm run preview` - Preview the built frontend only (no backend)
- `npm test` - Run the backend tests
- `npm run test:e2e` - Open Cypress end-to-end tests (run `npm run dev` first)
- `npm run test:component` - Open Cypress component tests

To run the production build with its backend, run `npm run build`, then `node server.cjs`, and open http://localhost:5555.

## Configuration

### Backend Server
The Express server (`server.cjs`) provides:
- Image upload endpoints (`/api/gallery/uploads`)
- OTP verification (`/send-otp`, `/verify-otp`)
- Contact form confirmation (`/send-confirmation`)

The contact form (`src/pages/Contact.jsx`) still points at the course deployment: port 3069 for the OTP calls and the university server for the confirmation. To use it with the local server, change those three URLs to `http://localhost:5555`.
- Static file serving for approved images

### Frontend Configuration
- **Vite**: Fast development and optimized builds
- **Tailwind CSS**: Custom configuration in `tailwind.config.js`
- **ESLint**: Code quality rules in `eslint.config.js`
- **PostCSS**: CSS processing with autoprefixer

## Gallery Features

### Uploading Images
1. Navigate to the Gallery page
2. Under "Upload Images", choose files (JPG, PNG, WebP; 100 MB total)
3. Drag to reorder or remove images, then click "Submit"
4. Images await admin approval

### Image Approval Process
1. Uploaded images go to `/gallery/unapproved/`
2. An administrator manually moves approved images to `/gallery/approved/`
3. Approved images are publicly accessible via the gallery

## Testing

### Code Quality
- ESLint configuration follows React best practices
- Backend tests are in `server.test.cjs`
- Cypress specs are in `cypress/e2e` and `cypress/component`

### Browser Compatibility
- Modern browsers with ES6+ support
- Responsive layout for mobile, tablet, and desktop
- Accessibility features tested with screen readers

### Development Guidelines
- Follow existing code style and ESLint rules
- Add comments for complex logic
- Update documentation for new features
- Test changes thoroughly before submitting

### Technologies Used
- React Documentation: https://reactjs.org/
- Tailwind CSS: https://tailwindcss.com/
- Vite: https://vitejs.dev/
- Express.js: https://expressjs.com/

## Future Enhancements

- [ ] User authentication and profiles
- [ ] Admin dashboard for image approval
- [ ] E-commerce integration for conservation products
- [ ] Mobile app version using React Native
- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] Analytics dashboard for engagement metrics

*"Preserving nature today for a sustainable tomorrow."*
### Acknowledgement
Photos are openly licensed placeholders from Wikimedia Commons. Authors, sources and licenses are listed in [IMAGE_CREDITS.md](IMAGE_CREDITS.md).
