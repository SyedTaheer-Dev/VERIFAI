import { useEffect, useMemo, useCallback, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import OnboardingOverlay from './components/OnboardingOverlay.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { LanguageProvider, useLanguage } from './i18n.jsx';
import About from './pages/About.jsx';
import Analyze from './pages/Analyze.jsx';
import Auth from './pages/Auth.jsx';
import History from './pages/History.jsx';
import Home from './pages/Home.jsx';
import Insights from './pages/Insights.jsx';
import SourceIntelligence from './pages/SourceIntelligence.jsx';
import Workflow from './pages/Workflow.jsx';

const pageToPath = {
  home: '/',
  analyze: '/analyze',
  source: '/source-intelligence',
  workflow: '/workflow',
  history: '/history',
  insights: '/insights',
  about: '/about',
  auth: '/auth'
};

const pathToPage = {
  '/': 'home',
  '/analyze': 'analyze',
  '/source-intelligence': 'source',
  '/workflow': 'workflow',
  '/history': 'history',
  '/insights': 'insights',
  '/about': 'about',
  '/auth': 'auth'
};

function AppLayout() {
  const [theme, setTheme] = useState(() => localStorage.getItem('verifai_theme') || 'dark');
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const currentPage = useMemo(() => pathToPage[location.pathname] || 'home', [location.pathname]);

  const navigateById = useCallback((page) => {
    const path = pageToPath[page] || '/';
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [navigate]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('verifai_theme', theme);
  }, [theme]);

  useEffect(() => {
    const revealElements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    }), { threshold: 0.12 });
    revealElements.forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <Navbar currentPage={currentPage} setCurrentPage={navigateById} theme={theme} toggleTheme={() => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))} />
      <Routes>
        <Route path="/" element={<Home setCurrentPage={navigateById} />} />
        <Route path="/analyze" element={<Analyze />} />
        <Route path="/source-intelligence" element={<SourceIntelligence />} />
        <Route path="/workflow" element={<Workflow />} />
        <Route path="/history" element={<History />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/about" element={<About />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="footer section-shell">
        <div><b>VERIFAI</b><span>{t('footerTagline', 'Burning through misinformation with AI-powered truth.')}</span></div>
        <div className="footer-links">
          <button onClick={() => navigateById('analyze')}>{t('analyze', 'Analyze')}</button>
          <button onClick={() => navigateById('source')}>{t('sourceIntel', 'Source Intel')}</button>
          <button onClick={() => navigateById('history')}>{t('history', 'History')}</button>
          <button onClick={() => navigateById('insights')}>{t('insights', 'Insights')}</button>
          <button onClick={() => navigateById('about')}>{t('about', 'About')}</button>
        </div>
        <small>© 2025 VERIFAI.</small>
      </footer>
      <OnboardingOverlay />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <HashRouter>
          <AppLayout />
        </HashRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
