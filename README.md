# CineSync — Real-Time Seat Reservation System (MERN Stack)

A minimal, real-time theatre seat reservation prototype built with **MongoDB, Express.js, React.js, Node.js**, and **Socket.IO**.

## Features
- **Per-Tab User Login**: Uses `sessionStorage` so you can open two tabs in the same browser and log in as different users (e.g., `Alice` in Tab 1, `Bob` in Tab 2).
- **Real-Time Seat Locking**: Selecting a seat atomically marks it `reserved` in MongoDB (`heldBy`) and broadcasts the update via Socket.IO so other tabs immediately see it locked and cannot select it.
- **Confirm & Cancel Bookings**: Confirming a booking updates seats to `booked` and creates a `Booking` document in MongoDB. Cancelling a booking deletes it from MongoDB and releases the seats back to `available` in real time.
- **Demo Reset**: One-click **Reset Theatre** button clears all bookings and resets all 48 seats to `available` for clean video retakes.

## Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB**: Either a local MongoDB instance (`mongodb://127.0.0.1:27017/seat_reservation`) or a free **MongoDB Atlas** cluster URI in `server/.env`.

## Running Locally

1. **Configure MongoDB** in `server/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/seat_reservation
   CLIENT_URL=http://localhost:5173
   ```

2. **Start the Backend (Express + Socket.IO + MongoDB)**:
   ```powershell
   cd server
   npm run dev
   ```

3. **Start the Frontend (React + Vite)** in a second terminal:
   ```powershell
   cd client
   npm run dev
   ```

4. Open **two browser tabs** at `http://localhost:5173`:
   - Tab 1: Click **Alice**
   - Tab 2: Click **Bob**
   - Place them side-by-side and watch seats lock, release, and book in real time!
