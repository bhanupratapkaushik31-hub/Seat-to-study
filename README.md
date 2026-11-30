# A Seat to Study — Smart Library Seat Finder

> Discovering and Sharing Suitable Study Spaces | Lovely Professional University

A responsive full-stack web application prototype built for academic study space discovery, interactive seat visualization, and session management.

---

## ✨ Features

- **Interactive Floor Plan (Railway/Cinema Seat Selection)**:
  - Visual layout across Ground, First, and Second floors.
  - Multi-zone classification: Silent Reading, Individual Study, Laptop & Charging, and Collaborative Study.
  - Live seat indicators: Available, Occupied, Reserved, Unavailable.
- **Smart Seat Finder & Recommendation**:
  - Filter by preferences: Quiet, Laptop & Power Outlets, Window Seating, Group Discussion.
  - *"Find Me a Seat"* instant recommendation.
- **Student Booking & Session Lifecycle**:
  - Session duration selector (30 min to 4 hours).
  - Unique booking references (`STS-2026-XXXXX`).
  - Active session live countdown timers with expiration warning.
  - Check-in, session end, and cancellation flows.
- **Library Admin Portal**:
  - Live visual Floor Monitor with one-click status overrides and maintenance notes.
  - Booking management table with administrator overrides.
  - Manual area availability management with timestamps.
  - Student feedback review & chronological activity logs.
- **PWA Ready**:
  - Web App Manifest for mobile and desktop installation.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS v4
- **Routing**: React Router v7
- **Icons**: Lucide React
- **Persistence**: LocalStorage with auto-expiry engine
- **CI/CD**: GitHub Actions for GitHub Pages deployment

---

## 🚀 Getting Started Locally

```bash
# Clone the repository
git clone <your-repo-url>
cd <repo-folder>

# Install dependencies
npm install

# Start local dev server
npm run dev
```

Visit `http://localhost:5173/` in your browser.

---

## 📜 Academic Prototype Notice

*Prototype Demonstration Only. Availability is indicative. Actual seat allocation and policies are subject to official library administration approval.*
