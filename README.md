# OpenHour — Scheduling & Booking Application

A full-stack meeting scheduling and booking platform built with **React**, **TypeScript**, **Tailwind CSS**, **Express.js**, and a local **SQLite** database.

## Features

- **User Authentication**: Secure Sign Up and Log In with password hashing (`bcrypt`) and JWT session management.
- **Availability Management**: Configure weekly schedule (start/end hours per day) and block specific dates with custom reasons.
- **Public Booking Page**: Shareable link (`openhour.app/:username`) for guests to view available slots and book meetings.
- **Conflict Prevention**: Automatic detection and prevention of double-booking.
- **Host Dashboard**: View and manage upcoming and past bookings in real-time.
- **Embedded Database**: Local file-based SQLite database with WAL mode and foreign key support.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express.js, JWT, bcryptjs, CORS
- **Database**: SQLite (`better-sqlite3`)

---

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

1. Install frontend dependencies:
   ```bash
   npm install
   ```

2. Install backend dependencies:
   ```bash
   cd server && npm install && cd ..
   ```

### Running the App

1. Start the backend API server (runs on `http://localhost:3001`):
   ```bash
   npm run server
   ```

2. In another terminal, start the frontend dev server (runs on `http://localhost:5173`):
   ```bash
   npm run dev
   ```

3. Open [http://localhost:5173](http://localhost:5173) in your browser.
