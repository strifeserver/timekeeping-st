# 🐾 Paws & Personnel: The Organic Atelier

A high-fidelity Employee Management and Attendance Intelligence platform designed with an "Organic Atelier" aesthetic. This system provides a sophisticated terminal for tracking personnel movements, managing operational shifts, and synchronizing administrative oversight.

## ✨ Features

- **📊 Administrative Intelligence**: Real-time dashboard with employee counting, attendance metrics, and late arrival tracking.
- **🗓️ Workforce Dynamics**: Full shift template management and weekly schedule assignments.
- **⚡ Multi-Path Operational Requests**: Category-driven request system for Leave, Shift Changes, and Time Corrections.
- **🎨 Organic Design System**: A custom-built, premium UI using glass-morphism, vibrant palettes, and responsive dual-pane terminals.
- **👤 Identity Management**: Simplified employee provisioning with direct password management and role-based access.

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Framer Motion, Lucid Icons, SweetAlert2.
- **Backend API**: Node.js Express (Dynamic Route Emulator).
- **Database/Auth**: Supabase (PostgreSQL).
- **Styling**: Vanila CSS (Organic Design System Tokens).

## 🚀 Local Development Setup

### 1. Prerequisites

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher

### 2. Installation

Clone the repository and install dependencies in the root directory:

```bash
git clone https://github.com/strifeserver/timekeeping-st.git
cd timekeeping-st
npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

### 3. Environment Configuration

Create a `.env` file in the root directory and provide your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. Running Locally

The project uses a **Robust Emulator** to run both the API and the Frontend concurrently.

```bash
npm run dev:robust
```

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **API Emulator**: [http://localhost:5001/api](http://localhost:5001/api)

## 🏗️ Architecture Overview

- `/api`: Serverless-style Javascript handlers for personnel logic.
- `/frontend`: React application containing the Organic Design System and Page Terminals.
- `/scripts`: Operational tools including the local API emulator and database seeders.
- `.gitignore`: Configured to exclude OS-specific files, secrets, and transient local data.

## 📄 License

This project is licensed under the ISC License.
