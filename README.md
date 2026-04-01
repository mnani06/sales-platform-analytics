# Sales Performance Analytics Dashboard

A high-fidelity, production-ready enterprise dashboard designed for sales performance tracking and coaching management. This project was developed as part of the **Darwix AI UI/UX Assessment**.

## 🚀 Overview

The dashboard provides a comprehensive view of sales team health, enabling managers to:
- **Monitor KPIs** at a glance (Call Quality, Conversion Velocity, Performance Score).
- **Identify Underperformers** using a color-coded status system (🟢 Healthy, 🟡 Coaching, 🔴 Critical).
- **Drill Down** into individual agent analytics and call logs.
- **AI-Powered Insights**: Strategic behavioral observations generated from raw data.
- **Direct Action**: Contextual side panels for assigning coaching tasks without leaving the data context.

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **Typography**: Outfit (Headings) & Inter (UI)
- **Styling**: Vanilla CSS with modern effects (Glassmorphism, CSS Variables)

### Backend
- **Environment**: [Node.js](https://nodejs.org/)
- **Framework**: [Express](https://expressjs.com/)
- **Data Source**: Local `data.json` for rapid assessment prototyping

## 📦 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd sales-platform
   ```

2. **Setup Backend**:
   ```bash
   cd backend
   npm install
   npm start # or node server.js
   ```

3. **Setup Frontend**:
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

## 🎨 Design Philosophy

The UI follows a logical drill-down hierarchy designed for speed and clarity under pressure. Key features include:

- **Premium Branding**: Royal Blue accent palette (`#2563eb`) with deep hierarchy shadows.
- **Glassmorphism**: Modern technical sophistication using glass-card containers.
- **Action Proximity**: Minimizing the steps between performance identification and management intervention.

Refer to [Design_Rationale.md](Design_Rationale.md) for a detailed breakdown of the user flow and design decisions.

---

