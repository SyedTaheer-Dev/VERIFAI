import axios from 'axios';

const configuredBaseUrl = (import.meta.env.VITE_API_URL || '').trim();
const shouldUseProxy = import.meta.env.DEV && !configuredBaseUrl;

const API = axios.create({
  baseURL: shouldUseProxy ? '' : configuredBaseUrl,
  timeout: 120000,
  headers: { 'Content-Type': 'application/json' }
});

API.interceptors.request.use(config => {
  const token = localStorage.getItem('verifai_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  response => response,
  error => {
    const detail = error.response?.data?.detail || error.response?.data?.message;
    const networkHint = error.code === 'ERR_NETWORK'
      ? 'Backend is unreachable. Keep the Node backend running on http://127.0.0.1:8000, or set VITE_API_URL to your deployed backend URL.'
      : null;
    return Promise.reject(new Error(detail || networkHint || 'Server error. Please try again.'));
  }
);

const stripDataPrefix = value => value?.startsWith('data:') ? value.split(',')[1] : value || null;

export const analyzeContent = async ({ text, imagePreview, imageUrl, sourceUrl, videoCaption, mode, inputMode, category }) => {
  const previewIsUrl = imagePreview && /^https?:\/\//i.test(imagePreview);
  const payload = {
    text: text?.trim() || null,
    image_base64: imagePreview && !previewIsUrl ? stripDataPrefix(imagePreview) : null,
    image_url: imageUrl || (previewIsUrl ? imagePreview : null),
    source_url: sourceUrl || null,
    video_caption: videoCaption || null,
    mode: mode || 'multimodal',
    input_mode: inputMode || mode || 'multimodal',
    category: category || null
  };
  const response = await API.post('/api/analyze', payload);
  return response.data;
};

export const registerUser = async ({ name, email, password }) => {
  const response = await API.post('/api/auth/register', { name, email, password });
  return response.data;
};

export const loginUser = async ({ email, password }) => {
  const response = await API.post('/api/auth/login', { email, password });
  return response.data;
};

export const getMe = async () => (await API.get('/api/auth/me')).data;
export const logoutUser = async () => (await API.post('/api/auth/logout')).data;
export const getHistory = async (page = 1, filters = {}) => (await API.get('/api/history', { params: { page, ...filters } })).data;
export const getStats = async () => (await API.get('/api/stats')).data;
export const getHealth = async () => (await API.get('/api/health')).data;
export const checkSource = async ({ url, claimText, category, includeWebResearch = true }) => {
  const response = await API.post('/api/source-check', { url: url || null, claim_text: claimText || null, category: category || null, include_web_research: includeWebResearch });
  return response.data;
};
export const getSourceRegistry = async () => (await API.get('/api/source-registry')).data;
export const getSourceReport = async (sourceId) => (await API.get(`/api/source/${sourceId}`)).data;
