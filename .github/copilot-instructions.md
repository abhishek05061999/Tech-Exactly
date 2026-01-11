# TechExactly Project Setup Guide

## Project Overview
Multi-Tenant Inventory Management System - A SaaS platform with full-stack architecture.

## Installation & Build Instructions

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies  
```bash
cd frontend
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env` in the backend directory and configure:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/techexactly
JWT_SECRET=your_super_secret_jwt_key
```

### 4. Start Development Servers

**Backend** (from backend directory):
```bash
npm run dev
```
Server runs on http://localhost:5000

**Frontend** (from frontend directory):
```bash
npm start
```
Application runs on http://localhost:3000

### 5. Database Setup
MongoDB must be running locally or accessible via MongoDB Atlas URI.

## Project Structure

```
TechExactly/
├── backend/              # Node.js/Express API
│   ├── src/
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # API endpoints
│   │   ├── controllers/  # Business logic
│   │   ├── middleware/   # Auth, error handling
│   │   └── utils/        # JWT, helpers
│   ├── scripts/          # Database seed scripts
│   └── package.json
├── frontend/             # React application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Page components
│   │   ├── store/        # Zustand state management
│   │   ├── utils/        # API clients, socket
│   │   └── App.js
│   ├── public/           # Static assets
│   └── package.json
├── README.md
├── ARCHITECTURE.md
└── .env.example
```

## Key Technologies

- **Frontend**: React 18, React Router, Zustand, Socket.io
- **Backend**: Express, MongoDB, Mongoose, JWT, Socket.io
- **Architecture**: Multi-tenant with schema isolation

## Development Notes

- Backend uses `nodemon` for hot reload during development
- Frontend uses Create React App's development server
- Proxy configured in frontend package.json to backend API
- Real-time updates via Socket.io for inventory changes

## API Documentation

See ARCHITECTURE.md for detailed API endpoints and design decisions.

## Testing

Backend: `npm test` (from backend directory)
Frontend: `npm test` (from frontend directory)
