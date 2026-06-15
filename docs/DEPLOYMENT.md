# Deployment Guide

## Frontend → Vercel

1. **Push to GitHub** and connect the repo to [Vercel](https://vercel.com)
2. **Settings:**
   - Framework: Vite
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. **Environment Variables:**
   ```
   VITE_API_URL=https://your-backend.onrender.com/api
   ```
4. The `vercel.json` SPA rewrite is already configured.

## Backend → Render

1. **Create a Web Service** on [Render](https://render.com)
2. **Settings:**
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Environment: Node
3. **Environment Variables:**
   ```
   PORT=5000
   NODE_ENV=production
   DB_HOST=<railway-mysql-host>
   DB_PORT=<railway-mysql-port>
   DB_USER=<railway-mysql-user>
   DB_PASSWORD=<railway-mysql-password>
   DB_NAME=smart_job_portal
   JWT_SECRET=<strong-random-secret>
   JWT_EXPIRES_IN=24h
   AI_SERVICE_URL=https://your-ai-service.onrender.com
   FRONTEND_URL=https://your-app.vercel.app
   ```

## Database → Railway MySQL

1. Create a **MySQL** service on [Railway](https://railway.app)
2. Run the schema and seed SQL:
   ```bash
   mysql -h <host> -P <port> -u <user> -p<password> < database/schema.sql
   mysql -h <host> -P <port> -u <user> -p<password> < database/seed.sql
   ```
3. Copy the connection details to Render environment variables.

## AI Service → Render

1. **Create another Web Service** on Render
2. **Settings:**
   - Root Directory: `ai-service`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn --bind 0.0.0.0:$PORT --workers 2 app:app`
   - Environment: Python 3
3. **Environment Variables:**
   ```
   FLASK_ENV=production
   ```

## Post-Deployment Checklist

- [ ] Verify CORS origin matches Vercel domain
- [ ] Test all API endpoints with production URLs
- [ ] Ensure JWT_SECRET is strong and unique
- [ ] Test file uploads
- [ ] Verify database connection
- [ ] Test AI service connectivity
- [ ] Check rate limiting is active
