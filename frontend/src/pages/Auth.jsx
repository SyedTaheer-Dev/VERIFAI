import { Lock, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useLanguage } from '../i18n.jsx';

export default function Auth() {
  const { t } = useLanguage();
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'register') await register({ name, email, password });
      else await login({ email, password });
      navigate('/analyze');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="section-shell page-pad auth-page">
      <section className="auth-card glass reveal">
        <div className="auth-copy">
          <p className="eyebrow"><ShieldCheck size={16} /> {t('secureWorkspace', 'Secure workspace')}</p>
          <h1>{mode === 'register' ? t('createAccount', 'Create your VERIFAI account.') : t('loginTitle', 'Login to your VERIFAI workspace.')}</h1>
          <p>{t('authLead', 'Save verification reports, build a personal evidence history, and prepare your project for real production deployment with MongoDB-backed user data.')}</p>
          <div className="auth-points">
            <span>✓ User-specific history</span>
            <span>✓ JWT protected reports</span>
            <span>✓ MongoDB Atlas ready</span>
          </div>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <div className="auth-tabs">
            <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}><LogIn size={16} /> {t('login', 'Login')}</button>
            <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}><UserPlus size={16} /> {t('register', 'Register')}</button>
          </div>

          {mode === 'register' && (
            <>
              <label className="field-label" htmlFor="name">{t('fullName', 'Full name')}</label>
              <input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required />
            </>
          )}

          <label className="field-label" htmlFor="email">{t('email', 'Email')}</label>
          <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />

          <label className="field-label" htmlFor="password">{t('password', 'Password')}</label>
          <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimum 6 characters" minLength={6} required />

          {error && <p className="error-note"><Lock size={15} /> {error}</p>}

          <button className="button primary full" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'register' ? t('createAccount', 'Create account') : t('login', 'Login')}
          </button>
        </form>
      </section>
    </main>
  );
}
