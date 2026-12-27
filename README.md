# SkillBridge — Smart Job Portal with an AI Skill-Gap Analyzer

SkillBridge is a full-stack, AI-powered job portal and skill gap analyzer designed to help job seekers discover opportunities, identify missing skills, and prepare for interviews while enabling recruiters to manage job postings and applications.

Unlike traditional job portals, SkillBridge goes beyond job listings by helping candidates understand their skill gaps, evaluate job compatibility, and generate personalized learning roadmaps.

> Project Status: Under Active Development

## Features

### For Job Seekers

- Secure registration and login using JWT and HTTP-only cookies
- Browse jobs with search, filters and pagination
- Upload PDF resumes using Cloudinary
- Automatic resume skill extraction
- AI-powered Skill-Gap Analyzer
- Candidate-job compatibility scores
- Personalized learning roadmaps
- AI-generated mock interview questions
- ATS compatibility analysis
- Apply to jobs with one click
- Save and manage bookmarked jobs
- User profile management

### For Recruiters

- Dedicated recruiter dashboard
- Create and view job postings
- Job editing and deletion APIs
- View applicants for individual jobs
- Access candidate profiles and resumes
- Update application status:
  - Applied
  - Shortlisted
  - Rejected
  - Hired
- Recruitment statistics
- Company profile management APIs

### For Admins

- Dedicated admin dashboard
- User management
- Job management
- Activate and deactivate users and jobs
- Platform statistics

### Platform

- Four defined user roles: Jobseeker, Recruiter, Company and Admin
- Role-based access control
- Protected frontend routes
- RESTful API architecture
- Landing page with job categories, latest jobs, featured companies and platform information

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Vite, Tailwind CSS |
| State Management | Zustand |
| Routing | React Router DOM |
| API Communication | Axios |
| Backend | Node.js, Express.js, REST APIs |
| Database | MongoDB, Mongoose |
| Authentication | JWT, HTTP-only Cookies, bcryptjs |
| Authorization | Role-based Middleware |
| File Storage | Cloudinary |
| File Upload | Multer |
| Resume Parsing | pdf-parse |
| Artificial Intelligence | Google Gemini API |
| Version Control | Git, GitHub |

## Architecture

```text
React + Vite (Port 5173)
        |
        | Axios (REST APIs, Cookies)
        |
        v
Express.js + Node.js (Port 5000)
        |
        | Authentication and Authorization
        |
        +------> Google Gemini API
        |
        +------> Cloudinary
        |
        | Mongoose
        v
MongoDB Atlas
```

The backend follows an MVC-inspired architecture using models,
controllers, routes and middleware to maintain separation of concerns.

## Project Structure

```text
SkillBridge/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── .gitignore
│   ├── index.js
│   ├── seed.js
│   └── package.json
│
├── documents/
├── .gitignore
├── LICENSE
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 24 LTS recommended
- npm
- Git
- MongoDB Atlas account or local MongoDB database
- Cloudinary account
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Kulsum1807/SkillBridge.git
cd SkillBridge
```

### 2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server directory using
`server/.env.example` as a reference.

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GEMINI_API_KEY=your_gemini_api_key
```

### 3. Seed Sample Data (Optional)

```bash
node seed.js
```

**Warning:** The seed script clears existing job and company records.
Only execute it against a development or disposable demo database.

### 4. Start the Backend

```bash
npm run dev
```

The backend runs at:

http://localhost:5000

### 5. Set Up the Frontend

Open a separate terminal.

```bash
cd client
npm install
```

Create a `.env` file inside the client directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 6. Start the Frontend

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## API Overview

### Authentication APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| POST | /api/auth/logout | Logout user |
| GET | /api/auth/me | Get authenticated user |

### Job APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/jobs | Browse and filter jobs |
| GET | /api/jobs/:id | Get job details |
| POST | /api/jobs | Create job |
| PUT | /api/jobs/:id | Update job |
| DELETE | /api/jobs/:id | Delete job |
| POST | /api/jobs/:id/apply | Apply for job |
| POST | /api/jobs/:id/save | Save or unsave job |
| GET | /api/jobs/my/saved | Get saved jobs |
| GET | /api/jobs/my/applied | Get applied jobs |
| GET | /api/jobs/my/posted | Get posted jobs |

### AI APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/ai/skill-gap/:jobId | Analyze skill gaps |
| GET | /api/ai/mock-interview/:jobId | Generate interview questions |
| GET | /api/ai/ats-check/:jobId | Analyze ATS compatibility |
| GET | /api/ai/rank-applicants/:jobId | Rank job applicants |

## AI-Powered Workflow

1. The job seeker uploads a resume and completes their profile.
2. Resume processing attempts to extract relevant technical skills.
3. The backend retrieves candidate information and selected job requirements.
4. The Gemini API analyzes candidate-job compatibility.
5. Structured AI responses are parsed and returned to the frontend.
6. The job seeker receives skill-gap insights, compatibility scores
   and personalized learning recommendations.

## Deployment

| Component | Platform | Status |
|-----------|----------|--------|
| Frontend | Vercel | Planned |
| Backend | Render | Planned |
| Database | MongoDB Atlas | Configured |
| File Storage | Cloudinary | Configured |

## Screenshots

Screenshots will be added as the project progresses.

## Future Enhancements

- Applied Jobs dashboard and application tracking
- Public company listings and company profiles
- Company logo uploads
- Complete recruiter job management interface
- AI applicant ranking interface
- Provider-neutral AI service architecture
- Advanced resume analysis
- AI-based mock interview feedback
- Email notifications
- Automated API and integration testing
- Responsive UI enhancements
- React Native mobile application using Expo

## Author

**Kulsum**

GitHub: [Kulsum1807](https://github.com/Kulsum1807)

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.