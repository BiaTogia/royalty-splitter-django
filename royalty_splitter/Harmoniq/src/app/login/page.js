"use client";
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import Link from 'next/link';
import { Mail, Lock, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      return addToast(t('login.allFieldsRequired'), "error");
    }

    setLoading(true);
    try {
      const result = await login(formData.email, formData.password);
      setLoading(false);
      if (!result.success) {
        addToast(result.message || t('login.failed'), "error");
      } else {
        addToast(t('login.welcomeBackToast'), "success");
      }
    } catch (err) {
      setLoading(false);
      addToast(err.message || t('login.failed'), 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">

      {/* Background Elements */}
      <div className="absolute inset-0 animate-grid opacity-20 z-0"></div>
      <div className="absolute bottom-1/4 left-1/4 w-72 h-72 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-3xl opacity-20 animate-float"></div>
      <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full blur-3xl opacity-15 animate-float" style={{animationDelay: '1.5s'}}></div>

      <div className="relative z-10 w-full max-w-md p-8 glass-panel rounded-2xl shadow-2xl border-t border-white/10 animate-fade-up">

        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold gradient-text-animated">{t('login.welcomeBack')}</h2>
          <p className="text-gray-400 mt-2 text-sm">{t('login.accessDashboard')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="group">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t('login.email')}</label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3 text-gray-500" size={18} />
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:border-neon-cyan outline-none transition-colors"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="group">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t('login.password')}</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 text-gray-500" size={18} />
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:border-neon-cyan outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full relative overflow-hidden bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-4 rounded-lg hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] transition-all duration-300 hover:scale-[1.02]"
          >
            <span className={`flex items-center justify-center gap-2 ${loading ? 'opacity-0' : 'opacity-100'}`}>
              {t('login.logIn')} <ArrowRight size={20} />
            </span>
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-500 text-sm">
          {t('login.noAccount')} <Link href="/register" className="text-neon-cyan hover:text-white transition-colors">{t('login.signUp')}</Link>
        </p>
      </div>
    </div>
  );
}
