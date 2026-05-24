require('dotenv').config();
const dns = require('dns');
const mongoDnsServers = process.env.MONGO_DNS_SERVERS
  ? process.env.MONGO_DNS_SERVERS.split(',').map(server => server.trim()).filter(Boolean)
  : ['8.8.8.8', '1.1.1.1'];
dns.setServers(mongoDnsServers);
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || '0.0.0.0';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-change-this-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const DATA_DIR = path.join(__dirname, 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
for (const file of [HISTORY_FILE, USERS_FILE]) if (!fs.existsSync(file)) fs.writeFileSync(file, '[]');

let mongoReady = false;

function readJson(file, fallback = []) {
  try {
    const value = JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(file, items) {
  fs.writeFileSync(file, JSON.stringify(items, null, 2));
}

function clamp(value, min = 0, max = 100) {
  const number = Number(value);
  if (Number.isNaN(number)) return min;
  return Math.max(min, Math.min(max, number));
}

function safeLower(value) {
  return String(value || '').trim().toLowerCase();
}

function getDomain(rawUrl) {
  try {
    if (!rawUrl) return null;
    const normalized = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    return new URL(normalized).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

const AnalysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  analysis_id: { type: String, index: true },
  verdict: String,
  confidence: Number,
  text_preview: String,
  category: String,
  source_url: String,
  source_domain: String,
  full_result: mongoose.Schema.Types.Mixed
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Analysis = mongoose.models.Analysis || mongoose.model('Analysis', AnalysisSchema);

async function connectMongo() {
  if (!process.env.MONGO_URI) {
    console.log('MONGO_URI not set. Running with local JSON fallback storage.');
    return;
  }
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
      family: 4
    });
    mongoReady = true;
    console.log('MongoDB Atlas connected successfully.');
  } catch (error) {
    mongoReady = false;
    console.warn('MongoDB connection failed. Falling back to local JSON storage:', error.message);
  }
}

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',

  // Render frontend
  'https://verifai-frontend-xezd.onrender.com',

  // Vercel frontend
  'https://verifai-seven.vercel.app',

  // Env based frontend URLs
  process.env.CLIENT_URL,
  process.env.LAN_CLIENT_URL
].filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    const isLocalNetwork = origin && (
      origin.startsWith('http://192.168.') ||
      origin.startsWith('http://10.') ||
      origin.startsWith('http://172.')
    );

    const isVercelPreview = origin && /^https:\/\/.*\.vercel\.app$/.test(origin);

    if (!origin || allowedOrigins.includes(origin) || isLocalNetwork || isVercelPreview) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '25mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 250, standardHeaders: true, legacyHeaders: false }));

function signToken(user) {
  return jwt.sign({ id: String(user._id || user.id), email: user.email, role: user.role || 'user' }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function publicUser(user) {
  if (!user) return null;
  return { id: String(user._id || user.id), name: user.name, email: user.email, role: user.role || 'user' };
}

function authOptional(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    req.user = jwt.verify(token, JWT_SECRET);
  } catch {
    req.user = null;
  }
  return next();
}

function authRequired(req, res, next) {
  authOptional(req, res, () => {
    if (!req.user) return res.status(401).json({ error: true, message: 'Authentication required.' });
    return next();
  });
}

function scoreText(text = '') {
  const lower = safeLower(text);
  let score = 70;
  const risky = [
    'breaking', 'viral', 'shocking', 'forward this', 'urgent', 'secret', 'guaranteed', '100%',
    'miracle', 'exposed', 'share immediately', 'doctors hate', 'they do not want you to know', 'unconfirmed'
  ];
  const credible = [
    'according to', 'official', 'report', 'study', 'source', 'statement', 'data', 'evidence',
    'confirmed', 'published', 'ministry', 'press release', 'research', 'journal', 'court'
  ];
  risky.forEach(word => { if (lower.includes(word)) score -= 5; });
  credible.forEach(word => { if (lower.includes(word)) score += 4; });
  if (lower.length < 30) score -= 8;
  if (lower.length > 280) score += 4;
  if (/[!?]{3,}/.test(text)) score -= 6;
  if (/\b\d{1,3}%\b/.test(text) && !lower.includes('source')) score -= 3;
  return clamp(Math.round(score));
}

function scoreSource(sourceUrl = '') {
  const domain = getDomain(sourceUrl);
  if (!domain) return { domain: null, score: 48, trust: 'UNKNOWN', category: 'missing' };
  const official = ['gov.in', 'nic.in', 'pib.gov.in', 'who.int', 'un.org', 'rbi.org.in', 'isro.gov.in', 'mea.gov.in'];
  const highTrustNews = ['reuters.com', 'apnews.com', 'bbc.com', 'thehindu.com', 'indianexpress.com', 'theguardian.com', 'nytimes.com'];
  const factCheckers = ['altnews.in', 'boomlive.in', 'factly.in', 'snopes.com', 'politifact.com'];
  const social = ['instagram.com', 'facebook.com', 'x.com', 'twitter.com', 'whatsapp.com', 'tiktok.com', 'telegram.org', 'youtube.com'];
  const suspicious = ['blogspot.', 'wordpress.', 'bit.ly', 'tinyurl.com', 'shorturl'];
  let score = 58;
  let category = 'open web';
  if (official.some(item => domain.endsWith(item) || domain.includes(item))) { score = 91; category = 'official'; }
  else if (factCheckers.some(item => domain.endsWith(item) || domain.includes(item))) { score = 88; category = 'fact-checker'; }
  else if (highTrustNews.some(item => domain.endsWith(item) || domain.includes(item))) { score = 82; category = 'established news'; }
  else if (social.some(item => domain.endsWith(item) || domain.includes(item))) { score = 42; category = 'social media'; }
  else if (suspicious.some(item => domain.includes(item))) { score = 35; category = 'low context'; }
  const trust = score >= 80 ? 'HIGH TRUST' : score >= 65 ? 'MODERATE TRUST' : score >= 45 ? 'QUESTIONABLE' : 'LOW TRUST';
  return { domain, score, trust, category };
}

function estimateImageSignals(imageBase64) {
  if (!imageBase64) return { hasImage: false, imageHash: null, imageSizeKb: 0, manipulationRisk: 0, notes: [] };
  const clean = String(imageBase64).replace(/^data:[^,]+,/, '');
  let buffer = Buffer.alloc(0);
  try { buffer = Buffer.from(clean, 'base64'); } catch { buffer = Buffer.alloc(0); }
  const sizeKb = Math.round(buffer.length / 1024);
  const notes = [];
  let manipulationRisk = 18;
  if (sizeKb < 15) { manipulationRisk += 15; notes.push('Very small image file; metadata/detail may be limited.'); }
  if (sizeKb > 2000) { manipulationRisk += 5; notes.push('Large image uploaded; OCR may take longer.'); }
  if (!buffer.length) { manipulationRisk += 30; notes.push('Image payload could not be decoded cleanly.'); }
  return { hasImage: true, imageHash: buffer.length ? sha256(buffer).slice(0, 16) : null, imageSizeKb: sizeKb, manipulationRisk: clamp(manipulationRisk), notes };
}

async function runOcr(imageBase64) {
  if (!imageBase64 || String(process.env.ENABLE_OCR).toLowerCase() !== 'true') {
    return { enabled: false, text: '', confidence: 0, note: 'OCR disabled. Set ENABLE_OCR=true to enable tesseract.js extraction.' };
  }
  try {
    const { createWorker } = require('tesseract.js');
    const worker = await createWorker('eng');
    const clean = String(imageBase64).replace(/^data:[^,]+,/, '');
    const buffer = Buffer.from(clean, 'base64');
    const result = await worker.recognize(buffer);
    await worker.terminate();
    return { enabled: true, text: (result.data.text || '').trim(), confidence: Math.round(result.data.confidence || 0), note: 'OCR completed using tesseract.js.' };
  } catch (error) {
    return { enabled: true, text: '', confidence: 0, note: `OCR could not complete: ${error.message}` };
  }
}

async function fetchFactChecks(query) {
  const key = process.env.GOOGLE_FACT_CHECK_API_KEY;
  if (!key || !query) return { enabled: Boolean(key), claims: [], note: key ? 'No query supplied.' : 'Google Fact Check API key not configured.' };
  try {
    const endpoint = new URL('https://factchecktools.googleapis.com/v1alpha1/claims:search');
    endpoint.searchParams.set('query', String(query).slice(0, 500));
    endpoint.searchParams.set('languageCode', 'en');
    endpoint.searchParams.set('pageSize', '5');
    endpoint.searchParams.set('key', key);
    const response = await fetch(endpoint);
    if (!response.ok) throw new Error(`Fact Check API returned ${response.status}`);
    const data = await response.json();
    const claims = (data.claims || []).slice(0, 5).map(claim => ({
      text: claim.text,
      claimant: claim.claimant,
      claimDate: claim.claimDate,
      reviews: (claim.claimReview || []).map(review => ({
        publisher: review.publisher?.name,
        url: review.url,
        title: review.title,
        textualRating: review.textualRating,
        reviewDate: review.reviewDate
      }))
    }));
    return { enabled: true, claims, note: claims.length ? 'Fact-check matches found.' : 'No fact-check matches found.' };
  } catch (error) {
    return { enabled: true, claims: [], note: `Fact-check lookup failed: ${error.message}` };
  }
}

function determineVerdict({ confidence, sourceScore, textScore, factChecks }) {
  const ratingText = JSON.stringify(factChecks?.claims || []).toLowerCase();

  // VERIFAI now shows only a binary final verdict in the UI: REAL or FAKE.
  // Any fact-check rating that clearly says false/fake/misleading becomes FAKE.
  // Any fact-check rating that clearly says true/correct becomes REAL.
  if (ratingText.includes('false') || ratingText.includes('misleading') || ratingText.includes('fake')) return 'FAKE';
  if (ratingText.includes('true') || ratingText.includes('correct')) return 'REAL';

  const blended = (confidence * 0.50) + (sourceScore * 0.30) + (textScore * 0.20);
  return blended >= 68 ? 'REAL' : 'FAKE';
}

async function createAnalysis(payload = {}, user = null) {
  const start = Date.now();
  const sourceUrl = payload.source_url || payload.sourceUrl || payload.image_url || '';
  const imageBase64 = payload.image_base64 || payload.imageBase64 || null;
  const imageSignals = estimateImageSignals(imageBase64);
  const ocr = await runOcr(imageBase64);
  const combinedText = [payload.text, payload.video_caption, ocr.text, sourceUrl].filter(Boolean).join('\n');
  const source = scoreSource(sourceUrl);
  const textScore = scoreText(combinedText);
  const imageScore = imageSignals.hasImage ? clamp(78 - imageSignals.manipulationRisk + (ocr.text ? 8 : 0)) : null;
  const crossModal = imageSignals.hasImage && combinedText ? clamp(((imageScore || 60) + textScore) / 2 - (ocr.text ? 0 : 5)) : null;
  const factChecks = await fetchFactChecks(combinedText || sourceUrl);
  let factCheckBoost = 0;
  if (factChecks.claims.length) factCheckBoost = 8;
  const sourceScore = source.score;
  const confidence = clamp(Math.round((textScore * 0.34) + ((imageScore || 58) * 0.20) + (sourceScore * 0.31) + ((crossModal || 54) * 0.10) + factCheckBoost));
  const verdict = determineVerdict({ confidence, sourceScore, textScore, factChecks });
  const flags = [];
  if (!source.domain) flags.push('No source URL provided; independent evidence is required.');
  if (source.domain && source.score < 55) flags.push('Source is social, shortened, or low-context and needs confirmation.');
  if (textScore < 55) flags.push('Claim language contains urgency, hype, or weak evidence signals.');
  if (imageSignals.hasImage && !ocr.text) flags.push('Image was uploaded, but OCR text was unavailable or disabled.');
  if (!factChecks.claims.length) flags.push('No matching fact-check claim found from configured API.');
  if (!flags.length) flags.push('No major risk flags detected.');

  const result = {
    analysis_id: `vf-${crypto.randomUUID()}`,
    user_id: user?.id || null,
    verdict,
    confidence,
    text_score: textScore,
    image_score: imageScore,
    source_score: sourceScore,
    cross_modal_match: crossModal,
    ocr,
    image_forensics: imageSignals,
    fact_check: factChecks,
    flags,
    explanation: verdict === 'REAL'
      ? 'The content shows stronger credibility signals. VERIFAI classifies it as REAL based on available evidence.'
      : 'The content does not have enough strong evidence or has risk signals. VERIFAI classifies it as FAKE until verified by official or credible sources.',
    evidence_highlights: [
      { title: 'Text Signal', detail: `Text credibility scored ${textScore}/100 using risk and evidence language patterns.`, tone: textScore >= 70 ? 'success' : 'warning' },
      { title: 'Source Signal', detail: source.domain ? `${source.domain} scored ${sourceScore}/100 as ${source.trust}.` : 'No source domain was supplied.', tone: sourceScore >= 70 ? 'success' : 'warning' },
      { title: 'OCR / Image Signal', detail: imageSignals.hasImage ? `${ocr.note} Image score: ${imageScore}/100.` : 'No image evidence supplied.', tone: imageScore && imageScore >= 70 ? 'success' : 'info' },
      { title: 'Fact Check Signal', detail: factChecks.note, tone: factChecks.claims.length ? 'success' : 'info' }
    ],
    sources_checked: [
      ...(source.domain ? [{ title: 'Submitted Source', domain: source.domain, url: sourceUrl || null, credibility: source.trust, match_type: 'DIRECT', snippet: `${source.category} source evaluated by VERIFAI source intelligence.` }] : []),
      ...factChecks.claims.flatMap(claim => (claim.reviews || []).slice(0, 2).map(review => ({
        title: review.title || claim.text || 'Fact-check review',
        domain: getDomain(review.url) || review.publisher || 'fact-check source',
        url: review.url,
        credibility: review.textualRating || 'Reviewed',
        match_type: 'FACT_CHECK',
        snippet: `${review.publisher || 'Fact checker'}: ${review.textualRating || 'rating available'}`
      })))
    ],
    recommended_action: verdict === 'REAL' ? 'REAL' : 'FAKE',
    why_verdict: {
      verdict_reasoning: `Verdict combines text score (${textScore}), image/OCR score (${imageScore ?? 'not supplied'}), source score (${sourceScore}), cross-modal consistency (${crossModal ?? 'not supplied'}), and fact-check matches (${factChecks.claims.length}).`,
      evidence_found: flags,
      evidence_missing: [
        !sourceUrl ? 'Official source URL missing' : null,
        !factChecks.claims.length ? 'No third-party fact-check match found' : null,
        imageSignals.hasImage && !ocr.text ? 'OCR text not extracted from image' : null
      ].filter(Boolean),
      source_rating_reasoning: source.domain ? `${source.domain} was scored as ${source.trust} (${source.category}).` : 'No domain was available for source trust scoring.'
    },
    input_summary: {
      mode: payload.mode || 'multimodal',
      category: payload.category || 'uncategorized',
      has_image: imageSignals.hasImage,
      source_domain: source.domain,
      authenticated: Boolean(user)
    },
    processing_time_ms: Math.max(20, Date.now() - start),
    timestamp: new Date().toISOString()
  };
  return result;
}

async function createSourceReport(payload = {}) {
  const url = payload.url || payload.source_url || '';
  const source = scoreSource(url);
  const factChecks = await fetchFactChecks(payload.claim_text || url);
  const flags = [];
  if (!source.domain) flags.push({ id: 'no-domain', label: 'Missing source URL', severity: 'medium', explanation: 'No valid domain was provided for website trust scoring.' });
  if (source.score < 55) flags.push({ id: 'social-only', label: 'Low-context source', severity: 'medium', explanation: 'The source is not enough on its own and requires stronger confirmation.' });
  if (source.score >= 75) flags.push({ id: 'trusted-domain', label: 'High-trust domain', severity: 'low', explanation: 'The domain is considered comparatively reliable based on current source rules.' });
  return {
    source_id: `src-${crypto.randomUUID()}`,
    domain: source.domain || 'unknown',
    verdict: source.score >= 75 ? 'SOURCE LIKELY TRUSTED' : source.score >= 50 ? 'SOURCE QUESTIONABLE' : 'SOURCE NEEDS VERIFICATION',
    domain_trust_score: source.score,
    trust_level: source.trust,
    short_summary: source.domain ? `${source.domain} was evaluated using source reputation, domain type, and optional fact-check matches.` : 'No valid URL was available for trust scoring.',
    recommended_action: source.score >= 75 ? 'Cross-check the exact claim, but the source domain is comparatively reliable.' : 'Look for official or high-trust confirmation before accepting the claim.',
    website_trust_report: { domain_trust_score: source.score, trust_level: source.trust, trust_explanation: `${source.category} domain classified as ${source.trust}.` },
    risk_flags: flags,
    trusted_references: [
      { title: 'Official confirmation recommended', domain: 'official source', credibility_score: 90, match_type: 'REFERENCE', short_summary: 'Use government, organization, or primary-source confirmation where possible.' },
      ...factChecks.claims.slice(0, 3).map(claim => ({ title: claim.text || 'Fact-check match', domain: 'Google Fact Check', credibility_score: 82, match_type: 'FACT_CHECK', short_summary: (claim.reviews || []).map(r => r.textualRating).filter(Boolean).join(', ') || factChecks.note }))
    ],
    evidence_summary: { evidence_strength: source.score >= 75 || factChecks.claims.length ? 'moderate to strong' : 'limited', evidence_timeline: [{ step: 'URL parsed', detail: source.domain || 'No valid domain' }, { step: 'Trust score generated', detail: `${source.score}/100` }, { step: 'Fact-check lookup', detail: factChecks.note }] },
    source_comparison: { supporting_sources: source.score >= 75 ? [{ title: 'Submitted source', domain: source.domain, credibility_score: source.score, match_type: 'SUPPORT' }] : [], contradicting_sources: [], neutral_sources: factChecks.claims.length ? [] : [{ title: 'Further verification needed', domain: 'open web', credibility_score: 50, match_type: 'CONTEXT' }] },
    why_this_result: { evidence_found: flags.map(f => f.explanation), evidence_missing: factChecks.claims.length ? [] : ['Independent fact-check confirmation may be required.'], source_rating_reasoning: `Domain score: ${source.score}/100. Trust level: ${source.trust}.`, verdict_reasoning: 'Source intelligence combines source reputation and optional fact-check lookup.' }
  };
}

async function saveAnalysis(result, payload, user) {
  const item = {
    analysis_id: result.analysis_id,
    userId: user?.id || null,
    verdict: result.verdict,
    confidence: result.confidence,
    text_preview: (payload.text || payload.video_caption || payload.source_url || result.explanation || 'Verification report').slice(0, 220),
    category: payload.category || 'uncategorized',
    source_url: payload.source_url || null,
    source_domain: result.input_summary?.source_domain || null,
    full_result: result,
    timestamp: result.timestamp,
    createdAt: new Date().toISOString()
  };
  if (mongoReady) {
    await Analysis.create(item);
  } else {
    const history = readJson(HISTORY_FILE, []);
    history.unshift(item);
    writeJson(HISTORY_FILE, history.slice(0, 500));
  }
}

async function getHistory({ page = 1, q = '', verdict = '', category = '', user = null }) {
  const pageSize = 20;
  const queryText = safeLower(q);
  if (mongoReady) {
    const filter = {};
    if (user) filter.userId = user.id;
    if (verdict && verdict !== 'all') filter.verdict = new RegExp(verdict.replaceAll('_', ' '), 'i');
    if (category && category !== 'all') filter.category = new RegExp(category, 'i');
    if (queryText) filter.$or = [{ text_preview: new RegExp(queryText, 'i') }, { verdict: new RegExp(queryText, 'i') }, { category: new RegExp(queryText, 'i') }];
    const total = await Analysis.countDocuments(filter);
    const docs = await Analysis.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean();
    return { items: docs.map(d => ({ ...d, timestamp: d.createdAt || d.timestamp })), total, page, pages: Math.max(1, Math.ceil(total / pageSize)) };
  }
  let items = readJson(HISTORY_FILE, []);
  if (user) items = items.filter(item => String(item.userId || '') === String(user.id));
  if (queryText) items = items.filter(item => JSON.stringify(item).toLowerCase().includes(queryText));
  if (verdict && verdict !== 'all') items = items.filter(item => safeLower(item.verdict).includes(safeLower(verdict).replaceAll('_', ' ')));
  if (category && category !== 'all') items = items.filter(item => safeLower(item.category).includes(safeLower(category)));
  return { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length, page, pages: Math.max(1, Math.ceil(items.length / pageSize)) };
}

app.get('/', (_req, res) => res.json({ status: 'ok', service: 'VERIFAI backend', docs: '/api/health' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', db_status: mongoReady ? 'mongodb-atlas' : 'local-json-fallback', models_loaded: true, uptime_seconds: Math.round(process.uptime()), version: '2.0.0-production-upgrade', ocr_enabled: String(process.env.ENABLE_OCR).toLowerCase() === 'true', fact_check_configured: Boolean(process.env.GOOGLE_FACT_CHECK_API_KEY) }));

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password || String(password).length < 6) return res.status(400).json({ error: true, message: 'Name, valid email, and password with minimum 6 characters are required.' });
    const normalizedEmail = safeLower(email);
    const passwordHash = await bcrypt.hash(password, 10);
    let user;
    if (mongoReady) {
      const exists = await User.findOne({ email: normalizedEmail });
      if (exists) return res.status(409).json({ error: true, message: 'Email already registered.' });
      user = await User.create({ name, email: normalizedEmail, passwordHash });
    } else {
      const users = readJson(USERS_FILE, []);
      if (users.some(u => u.email === normalizedEmail)) return res.status(409).json({ error: true, message: 'Email already registered.' });
      user = { id: crypto.randomUUID(), name, email: normalizedEmail, passwordHash, role: 'user', createdAt: new Date().toISOString() };
      users.push(user);
      writeJson(USERS_FILE, users);
    }
    const token = signToken(user);
    return res.status(201).json({ token, user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ error: true, message: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = safeLower(email);
    let user;
    if (mongoReady) user = await User.findOne({ email: normalizedEmail });
    else user = readJson(USERS_FILE, []).find(u => u.email === normalizedEmail);
    if (!user) return res.status(401).json({ error: true, message: 'Invalid email or password.' });
    const ok = await bcrypt.compare(password || '', user.passwordHash || '');
    if (!ok) return res.status(401).json({ error: true, message: 'Invalid email or password.' });
    const token = signToken(user);
    return res.json({ token, user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ error: true, message: error.message });
  }
});

app.get('/api/auth/me', authRequired, async (req, res) => {
  try {
    if (mongoReady) {
      const user = await User.findById(req.user.id);
      return res.json({ user: publicUser(user) });
    }
    const user = readJson(USERS_FILE, []).find(u => u.id === req.user.id);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ error: true, message: error.message });
  }
});

app.post('/api/auth/logout', (_req, res) => res.json({ ok: true }));

app.post('/api/analyze', authOptional, async (req, res) => {
  try {
    const result = await createAnalysis(req.body || {}, req.user || null);
    await saveAnalysis(result, req.body || {}, req.user || null);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ error: true, message: error.message || 'Analyze failed.' });
  }
});

app.get('/api/history', authOptional, async (req, res) => {
  try {
    const data = await getHistory({ page: Math.max(1, Number(req.query.page || 1)), q: req.query.q || req.query.search || '', verdict: safeLower(req.query.verdict || ''), category: safeLower(req.query.category || ''), user: req.user || null });
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: true, message: error.message });
  }
});

app.get('/api/stats', authOptional, async (req, res) => {
  try {
    const data = await getHistory({ page: 1, user: req.user || null });
    const all = mongoReady
      ? await Analysis.find(req.user ? { userId: req.user.id } : {}).lean()
      : readJson(HISTORY_FILE, []).filter(item => !req.user || String(item.userId || '') === String(req.user.id));
    const breakdown = {};
    const categories = {};
    all.forEach(item => {
      breakdown[item.verdict] = (breakdown[item.verdict] || 0) + 1;
      categories[item.category || 'uncategorized'] = (categories[item.category || 'uncategorized'] || 0) + 1;
    });
    const avg = all.length ? Math.round(all.reduce((sum, item) => sum + Number(item.confidence || 0), 0) / all.length) : 0;
    return res.json({ total_analyses: all.length, verdict_breakdown: breakdown, avg_confidence: avg, category_breakdown: categories, recent: data.items.slice(0, 5), daily_trend: [] });
  } catch (error) {
    return res.status(500).json({ error: true, message: error.message });
  }
});

app.post('/api/source-check', async (req, res) => {
  try { return res.json(await createSourceReport(req.body || {})); }
  catch (error) { return res.status(500).json({ error: true, message: error.message }); }
});

app.get('/api/source-registry', (_req, res) => res.json({ items: [
  { domain: 'pib.gov.in', trust_level: 'HIGH TRUST', domain_trust_score: 92, category: 'official' },
  { domain: 'who.int', trust_level: 'HIGH TRUST', domain_trust_score: 91, category: 'official' },
  { domain: 'reuters.com', trust_level: 'HIGH TRUST', domain_trust_score: 88, category: 'established news' },
  { domain: 'altnews.in', trust_level: 'HIGH TRUST', domain_trust_score: 86, category: 'fact-checker' },
  { domain: 'instagram.com', trust_level: 'QUESTIONABLE', domain_trust_score: 42, category: 'social media' }
]}));
app.get('/api/source/:id', (req, res) => res.json({ source_id: req.params.id, note: 'Source detail endpoint ready for database-backed reports.' }));

app.use((req, res) => res.status(404).json({ error: true, message: `Route not found: ${req.method} ${req.path}` }));
app.use((error, _req, res, _next) => res.status(500).json({ error: true, message: error.message || 'Internal server error' }));

connectMongo().finally(() => {
  app.listen(PORT, HOST, () => {
    console.log(`VERIFAI backend running on http://127.0.0.1:${PORT}`);
    console.log(`Storage: ${mongoReady ? 'MongoDB Atlas' : 'Local JSON fallback'}`);
  });
});
