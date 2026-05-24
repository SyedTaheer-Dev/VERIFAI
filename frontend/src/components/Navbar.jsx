import { ChevronDown, Flame, LogOut, Menu, Moon, ShieldCheck, Sun, User, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useLanguage } from '../i18n.jsx';

const links = [
  { id: 'home', labelKey: 'home', fallback: 'Home' },
  { id: 'analyze', labelKey: 'analyze', fallback: 'Analyze' },
  { id: 'source', labelKey: 'sourceIntel', fallback: 'Source Intel' },
  { id: 'workflow', labelKey: 'howItWorks', fallback: 'How It Works' },
  { id: 'history', labelKey: 'history', fallback: 'History' },
  { id: 'insights', labelKey: 'insights', fallback: 'Insights' },
  { id: 'about', labelKey: 'about', fallback: 'About' }
];

export default function Navbar({ currentPage, setCurrentPage, theme, toggleTheme }) {
  const [open, setOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const { language, setLanguage, options, t } = useLanguage();

  const go = page => {
    setCurrentPage(page);
    setOpen(false);
    setLanguageOpen(false);
  };

  const changeLanguage = code => {
    setLanguage(code);
    setLanguageOpen(false);
  };

  return (
    <header className="navbar">
      <button className="brand" onClick={() => go('home')} aria-label="Go to VERIFAI home">
        <span className="brand-mark"><Flame size={24} /></span>
        <span>
          <strong>VERIFAI</strong>
          <small>{t('heroEyebrow', 'AI TRUTH ENGINE')}</small>
        </span>
      </button>

      <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Primary navigation">
        {links.map(link => (
          <button key={link.id} className={currentPage === link.id ? 'nav-link active' : 'nav-link'} onClick={() => go(link.id)}>
            {t(link.labelKey, link.fallback)}
          </button>
        ))}
      </nav>

      <div className="nav-actions">
        <button className="icon-button" onClick={toggleTheme} aria-label="Toggle light or dark theme" title={theme === 'dark' ? t('switchToLight', 'Switch to light theme') : t('switchToDark', 'Switch to dark theme')}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="language-menu">
          <button className="language-pill" aria-label={t('language', 'Language')} aria-expanded={languageOpen} onClick={() => setLanguageOpen(prev => !prev)}>
            {language.toUpperCase()} <ChevronDown size={15} />
          </button>
          {languageOpen && (
            <div className="language-dropdown" role="menu">
              {options.map(option => (
                <button key={option.code} className={language === option.code ? 'selected' : ''} onClick={() => changeLanguage(option.code)}>
                  <span>{option.native}</span>
                  <small>{option.label}</small>
                </button>
              ))}
            </div>
          )}
        </div>

        {isAuthenticated ? (
          <div className="account-pill" title={user?.email || 'Signed in'}>
            <User size={16} />
            <span>{user?.name?.split(' ')?.[0] || 'User'}</span>
            <button onClick={logout} aria-label="Logout"><LogOut size={15} /></button>
          </div>
        ) : (
          <button className="button ghost mini" onClick={() => go('auth')}><User size={16} /> {t('login', 'Login')}</button>
        )}

        <button className="button primary mini" onClick={() => go('analyze')}>
          <ShieldCheck size={17} /> {t('getStarted', 'Get Started')}
        </button>
        <button className="icon-button mobile-only" onClick={() => setOpen(!open)} aria-label="Open navigation menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
