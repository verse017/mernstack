# Ready to Eat — Kathmandu Restaurant Directory & Table Reservations

A minimalist, flat-aesthetic MERN stack web application for browsing dining spots in Kathmandu Valley, checking real-time Google Maps metadata (popular rush hours, price tiers, verified diner reviews), and making instant table reservations.

---

## Fullstack Vercel Deployment Guide

This project is pre-configured with `vercel.json` and `api/index.js` to host **both the React frontend and Express/MongoDB backend together on Vercel** under a single domain.

### Step 1: Allow Access From Anywhere on MongoDB Atlas
Because Vercel serverless functions run on dynamic cloud IPs, MongoDB Atlas must permit connections from all IPs:
1. Log in to [cloud.mongodb.com](https://cloud.mongodb.com).
2. Go to **Security** &rarr; **Network Access**.
3. If `0.0.0.0/0` is not present, click **+ Add IP Address**.
4. Select **Allow Access From Anywhere** (`0.0.0.0/0`) and click **Confirm**.

---

### Step 2: Push Your Code to GitHub
From the project root:
```powershell
cd "c:\Users\verse\Desktop\resturant recomend\ready-to-eat"
git init
git add .
git commit -m "Deploy: Fullstack MERN Ready to Eat"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
git push -u origin main
```

---

### Step 3: Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) and log in.
2. Click **Add New...** &rarr; **Project**.
3. Select and import your GitHub repository.
4. Leave **Root Directory** as `./` (the root).
5. Open **Environment Variables** and add:
   * **`ATLAS_URI`**:
     ```text
     mongodb+srv://tsufyur_db_user:b6D6rs1WSS9LybH0@cluster0.glm8dik.mongodb.net/readytoeat?retryWrites=true&w=majority
     ```
   * **`JWT_SECRET`**:
     ```text
     readytoeat_minimalist_secret_2026
     ```
6. Click **Deploy**.

Vercel will automatically:
* Build the React frontend into `frontend/build` (served at `/`).
* Deploy the Express serverless function at `/api` (handles `/api/restaurants`, `/api/reservations`, `/api/auth`).
* Provide a live HTTPS URL (e.g. `https://ready-to-eat.vercel.app`).

---

## Local Development

```powershell
cd "c:\Users\verse\Desktop\resturant recomend\ready-to-eat"
npm run dev
```

* **Frontend:** `http://localhost:3000`
* **Backend:** `http://localhost:5000`

---

## MongoDB Compass Inspection
Connect to:
```text
mongodb+srv://tsufyur_db_user:b6D6rs1WSS9LybH0@cluster0.glm8dik.mongodb.net/readytoeat?retryWrites=true&w=majority
```
Database: **`readytoeat`**
Collections: **`restaurants`**, **`users`**, **`reservations`**
