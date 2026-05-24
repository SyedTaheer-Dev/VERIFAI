# VERIFAI — AI-Assisted Misinformation Verification Platform

VERIFAI is a production-upgraded full-stack project for verifying viral text, screenshots, images, URLs, and social media claims. The project now includes a real Node.js backend, authentication, MongoDB Atlas support, OCR-ready image analysis, source credibility scoring, Google Fact Check API hooks, React Router navigation, and Render deployment configuration.

## What Changed in This Production Upgrade

- Removed incomplete Python/FastAPI skeleton to avoid backend confusion.
- Rebuilt backend with Express.js, CORS, Helmet, rate limiting, JWT auth, and MongoDB Atlas support.
- Added JSON fallback storage so the app still runs locally without MongoDB.
- Added user registration/login and user-specific history support.
- Added OCR-ready image analysis using `tesseract.js` when `ENABLE_OCR=true`.
- Added optional Google Fact Check Tools API lookup using `GOOGLE_FACT_CHECK_API_KEY`.
- Added React Router based navigation using HashRouter for deployment-safe static hosting.
- Added improved API layer with Bearer token handling.
- Added Render deployment files and environment examples.

## Project Structure

```text
verifai/
  backend/
    server.js
    package.json
    .env.example
    data/                 # local JSON fallback storage
  frontend/
    src/
      components/
      contexts/AuthContext.jsx
      pages/
      lib/api.js
      App.jsx
    package.json
    .env.example
    vite.config.js
  render.yaml
  README.md
```

## Local Setup

### Backend

```bash
cd backend
npm install --registry=https://registry.npmjs.org/
cp .env.example .env
npm run dev
```

Backend runs on:

```text
http://127.0.0.1:8000
```

### Frontend

```bash
cd frontend
npm install --registry=https://registry.npmjs.org/
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

## Environment Variables

### Backend `.env`

```env
PORT=8000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
GOOGLE_FACT_CHECK_API_KEY=
ENABLE_OCR=false
```

## Production Notes

This upgrade makes VERIFAI a real-world-ready prototype, but not a final misinformation authority. Real deployment still needs stronger AI models, human review workflows, privacy review, data retention policy, and continuous bias/performance evaluation.

## Render Deployment

1. Push this repo to GitHub.
2. Create backend as Render Web Service:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
3. Add backend environment variables.
4. Create frontend as Render Static Site:
   - Root Directory: `frontend`
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
5. Set frontend env variable:
   - `VITE_API_URL=https://your-backend.onrender.com`
6. Set backend env variable:
   - `CLIENT_URL=https://your-frontend.onrender.com`

## Important Disclaimer

VERIFAI provides evidence-based decision support. It should not be treated as absolute truth, legal judgment, medical advice, or journalistic final verification. Sensitive claims must be confirmed through primary sources and human review.
