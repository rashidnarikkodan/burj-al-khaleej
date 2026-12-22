import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Loader2, ChevronLeft, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import ThemeToggle from '../components/ui/ThemeToggle';
import LanguageToggle from '../components/ui/LanguageToggle';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import Toast from '../components/ui/Toast';

const Login = () => {
  const { lang } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [toastData, setToastData] = useState({ isOpen: false, message: '', type: 'success' });

  // Auto redirect if already logged in
  useEffect(() => {
    if (user && isAdmin) {
      const destination = location.state?.from?.pathname || '/admin';
      navigate(destination, { replace: true });
    }
  }, [user, isAdmin, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError(lang === 'ar' ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور' : 'Please enter email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(cleanEmail, password);
      const destination = location.state?.from?.pathname || '/admin';
      navigate(destination, { replace: true });
    } catch (err) {
      console.error("Authentication error:", err.code);
      setError(lang === 'ar' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : 'Invalid email or password credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center bg-surface-50 dark:bg-surface-950 px-4 transition-colors duration-300 relative ${lang === 'ar' ? 'font-arabic' : ''}`}>
      <header className="fixed top-0 left-0 right-0 p-4 sm:p-6 flex justify-between items-center z-50 max-w-7xl mx-auto">
        <Link to="/" className="flex items-center gap-2 text-surface-600 dark:text-surface-400 hover:text-primary-600 font-semibold transition-colors bg-white dark:bg-surface-900 px-4 py-2 rounded-xl border border-surface-200 dark:border-surface-800 shadow-sm">
          <ChevronLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          <span className="hidden sm:inline text-sm">{lang === 'ar' ? 'العودة للرئيسية' : 'Back Home'}</span>
        </Link>
        <div className="flex items-center gap-2.5">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="max-w-md w-full bg-white dark:bg-surface-900 p-7 sm:p-9 rounded-2xl relative z-10 border border-surface-200 dark:border-surface-800 shadow-lg"
      >
        <div className="text-center mb-7">
          <div className="w-16 h-16 bg-surface-900 dark:bg-surface-800 rounded-xl flex items-center justify-center mx-auto mb-5 border border-surface-200 dark:border-surface-700 overflow-hidden">
            <img src="/logo-round.png" alt="Burj Al Khaleej Logo" className="w-full h-full object-cover" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-surface-50 mb-1.5">
            {lang === 'ar' ? 'تسجيل دخول الموظفين' : 'Staff Login'}
          </h1>
          <p className="text-surface-500 dark:text-surface-400 font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            {lang === 'ar' ? 'بوابة الإدارة الآمنة' : 'Secure Manager Portal'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">
              {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
            </label>
            <div className="relative group">
              <Mail className={`absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors w-5 h-5`} />
              <input
                type="email"
                required
                autoComplete="email"
                className={`input-field input-with-icon-left bg-surface-50 dark:bg-surface-950/50`}
                placeholder="admin@burjalkhaleej.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">
              {lang === 'ar' ? 'كلمة المرور' : 'Password'}
            </label>
            <div className="relative group">
              <Lock className={`absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors w-5 h-5`} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                className={`input-field input-with-icon-left bg-surface-50 dark:bg-surface-950/50 ${lang === 'ar' ? 'pl-12' : 'pr-12'}`}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute ${lang === 'ar' ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1`}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="bg-red-500/10 text-red-600 dark:text-red-400 p-4 rounded-2xl text-xs sm:text-sm border border-red-500/20 font-bold flex items-center gap-3">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-4 text-lg relative overflow-hidden group shadow-lg shadow-primary-500/30"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (lang === 'ar' ? 'تسجيل الدخول' : 'Sign In')}
            </span>
          </button>
        </form>
      </motion.div>

      <footer className="mt-12 text-slate-400 text-xs font-bold uppercase tracking-widest text-center">
        &copy; {new Date().getFullYear()} Burj Al Khaleej Staff Portal
      </footer>

      <Toast
        isOpen={toastData.isOpen}
        message={toastData.message}
        type={toastData.type}
        onClose={() => setToastData(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default Login;
