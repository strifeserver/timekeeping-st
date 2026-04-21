# Architecture & Build Guide: React + Serverless (CSM Pattern)

This guide breaks down the structural design of the **Figure Order Management** system to help you replicate a similar architecture for your **Timekeeping Project**.

---

## 🏗️ 1. High-Level Architecture
The project follows a **Decoupled Monorepo** approach. The frontend and backend are in the same repository but managed as separate deployments.

- **Frontend**: React 18 powered by Vite.
- **Backend**: Node.js Serverless Functions (compatible with Vercel/Netlify).
- **Database**: Supabase (PostgreSQL + Auth + Storage).

### Why this approach?
- **Scalability**: Backend logic is split into small, independently scaling functions.
- **Cost**: Serverless functions only "run" when called (Zero cost for idle time).
- **Security**: Supabase handles Row Level Security (RLS) directly on the database.

---

## ⚙️ 2. Backend: The "CSM" Pattern
For your timekeeping project, I highly recommend the **Controller-Service-Model (CSM)** pattern used here. It separates *how* data is received from *how* it's processed.

### Folder Structure (`/api`)
```text
api/
├── admin/               # HTTP Entry points (Controllers via file-routing)
│   ├── orders/          # Sub-resources
│   │   ├── [id].js      # e.g., /api/admin/orders/123
│   │   └── index.js     # e.g., /api/admin/orders
├── lib/                 # The "Engine Room" (Internal Logic)
│   ├── orders/          
│   │   ├── ordersController.js # Handles Request/Response
│   │   ├── ordersService.js    # Handles Business Logic (Calculations)
│   │   └── ordersModel.js      # Handles Database Queries (Supabase)
│   └── supabase.js      # Shared DB Client
```

### Flow of data:
1. **Controller (`ordersController.js`)**: Receives the request, extracts parameters, and calls the Service.
2. **Service (`ordersService.js`)**: Executes business rules (e.g., checking if a user has already clocked in for a shift).
3. **Model (`ordersModel.js`)**: The only place where `supabase.from('table')...` exists. It returns raw data.

> [!TIP]
> **For your Timekeeping project**: 
> - Use a `ClockService` to handle the logic of "Calculating total hours worked".
> - Use a `ClockModel` to just save/get timestamps from the database.

---

## 💻 3. Frontend: Pattern & Styling
The frontend uses a **Component-Based architecture** with a focus on speed and rich aesthetics.

### Key Directories (`/frontend/src`)
- **`/pages`**: Major routes (Dashboard, Clock-In, History).
- **`/components`**: Reusable UI atoms (Buttons, Input fields, Modals).
- **`/services/apiClient.js`**: A custom wrapper around Axios/Fetch.
    - **Interceptors**: Automatically adds authorization headers.
    - **Retry Logic**: If the backend is "sleeping" (cold start), it waits 1 second and tries again.

### Styling Philosophy
The project avoids Tailwind for **Vanilla CSS (`assets/style.css`)**. This allows for:
- **Custom Design Tokens**: Using CSS Variables (`--blue`, `--gold`, `--radius`) for a cohesive "Premium" look.
- **Performance**: No large CSS frameworks to download.
- **Glassmorphism**: Easy implementation of backdrop-blur effects for high-end feel.

---

## 🛠️ 4. Local Development: The Emulator
One of the most powerful features of this build is `scripts/local-emulator.js`. 

- **Problem**: Serverless functions (like Vercel's `/api/*.js`) don't run locally without the Vercel CLI.
- **Solution**: The custom `local-emulator.js` uses **Express** to scan the `/api` folder and "mount" those files as routes locally.

### Start Command:
```json
"dev:robust": "concurrently \"node --watch scripts/local-emulator.js\" \"npm run dev --prefix frontend\""
```
This allows you to develop the backend and frontend simultaneously with hot-reloading.

---

## 🗄️ 5. Database: Supabase Integration
The project uses Supabase as a "BaaS" (Backend as a Service).

### Why it's perfect for Timekeeping:
- **Realtime**: You can subscribe to clock-in events so the dashboard updates live for managers.
- **Postgres**: Rock-solid consistency for financial/time-based logs.
- **Storage**: If users need to upload a photo of their work or receipts, Supabase Storage is already integrated.

### Authentication Tip:
Use the **Supabase Auth** helper. Instead of building your own login system, let Supabase handle the security tokens, while your backend simply verifies them in the `apiClient`.

---

## 🏁 6. Build Checklist for Your New Project
1. [ ] **Setup Mono-repo**: Create root folder with `api/` and `frontend/` subfolders.
2. [ ] **Initialize Supabase**: Create a project on [supabase.com](https://supabase.com).
3. [ ] **Define Schema**: Create your `shifts`, `users`, and `projects` tables.
4. [ ] **Backend Framework**: Copy the `local-emulator.js` and `api/lib/supabase.js` logic.
5. [ ] **Frontend Foundation**: Use Vite + React + Vanilla CSS. Define your **Design Tokens** early.
6. [ ] **Deploy**: Link the repository to **Vercel**; it will detect the `api/` folder and `vercel.json` automatically.
