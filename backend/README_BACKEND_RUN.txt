VERIFAI Backend - Production Upgrade

Run locally:
1. cd backend
2. npm install --registry=https://registry.npmjs.org/
3. copy .env.example to .env
4. npm run dev

Important:
- Without MONGO_URI, the backend runs using local JSON fallback storage.
- Add MongoDB Atlas MONGO_URI for real persistent users/history.
- Set ENABLE_OCR=true to run tesseract.js OCR on uploaded images.
- Set GOOGLE_FACT_CHECK_API_KEY to enable Google Fact Check API lookup.
