# TeamPulse 💓

TeamPulse is an anonymous team health tracking and continuous feedback platform designed to foster psychological safety, spot burnout early, and celebrate wins without compromising user privacy.

## ✨ Features

- **Truly Anonymous Check-ins**: Privacy by design. Feedback is captured without ever storing user IDs in the database.
- **Smart Insights & Alerts**: Aggregated mood trends and burnout warnings displayed only when a privacy-safe threshold of members have responded.
- **Live Kudos Feed**: Real-time peer-to-peer appreciation board powered by WebSockets.
- **Role-Based Workspaces**: Secure team environments managed by invite codes with distinct permissions (Manager, Member).
- **Responsive Dashboard**: Beautiful, data-rich analytics with custom Recharts visualizations.

## 🛠️ Tech Stack

**Frontend**
- **React** (Vite)
- **Zustand** (Global state management)
- **React Router v6** (Protected routing)
- **Recharts** (Data visualization)
- **Vanilla CSS** (Custom, modern glassmorphism design system)

**Backend**
- **Node.js & Express** 
- **MongoDB** (Mongoose with aggregation pipelines)
- **Socket.IO** (Real-time updates)
- **JWT** (Stateless authentication & Role-Based Access Control)

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas cluster (or local instance)

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/TeamPulse.git
   cd TeamPulse
   ```

2. **Backend Setup**
   ```bash
   cd server
   npm install
   ```
   Create a `.env` file in the `/server` directory:
   ```env
   PORT=3000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_jwt_key
   ```
   Start the backend:
   ```bash
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd ../client
   npm install
   ```
   Start the frontend:
   ```bash
   npm run dev
   ```

4. **Access the App**
   Open your browser and navigate to `http://localhost:5173`.

## 🔒 Security & Privacy Notes

TeamPulse was built with a core focus on protecting responder identity:
- The check-in schema intentionally lacks a `userId` reference.
- Managers cannot view check-in trends unless a configurable threshold (e.g., 3 members) have responded in a given week, preventing process-of-elimination tracking.
- Passwords are encrypted via `bcrypt` using Mongoose pre-save hooks.

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
