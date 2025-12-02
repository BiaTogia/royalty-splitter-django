"use client";
import Link from 'next/link';
import { ShieldCheck, Music, DollarSign, Zap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import Hero3D from '../components/Hero3D';

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col min-h-screen">
      
      {/* 🟢 HERO SECTION */}
      <section className="relative pt-20 pb-12 overflow-visible">
        {/* Background glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-hero-glow opacity-50 z-0 pointer-events-none"></div>
        {/* Animated gradient orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-20 blur-3xl animate-float"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full opacity-20 blur-3xl animate-float" style={{animationDelay: '1s'}}></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Left: Text Content */}
          <div className="text-center lg:text-left space-y-8">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight text-white">
              {t('home.heroTitle1')} <br />
              <span className="gradient-text-animated">
                {t('home.heroTitle2')}
              </span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto lg:mx-0 text-white">
              {t('home.heroDesc')}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                href="/register"
                className="px-8 py-4 rounded-full bg-gradient-to-r from-neon-purple via-pink-500 to-neon-cyan text-white font-bold text-lg shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_35px_rgba(6,182,212,0.6)] hover:scale-105 transition-all transform animate-gradient"
              >
                {t('nav.getStarted')}
              </Link>
              <Link
                href="/about"
                className="px-8 py-4 rounded-full glass-panel text-white font-medium text-lg hover:bg-white/10 transition-colors relative overflow-hidden group"
              >
                <span className="relative z-10">{t('home.howItWorks')}</span>
                <div className="absolute inset-0 bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </Link>
            </div>
          </div>

          {/* Right: 3D Hero Animation */}
          <div className="relative overflow-visible">
            <Hero3D />
          </div>

        </div>
      </section>

      {/* 🟢 ABOUT SECTION */}
      <section className="py-20 relative overflow-hidden">
        {/* Gradient background orbs */}
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full opacity-10 blur-3xl"></div>
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full opacity-10 blur-3xl"></div>

        <div className="max-w-4xl mx-auto px-4 text-center space-y-12 relative z-10">
          <h2 className="text-4xl font-bold text-white">{t('home.whyHarmoniq')} <span className="gradient-text-animated">Harmoniq?</span></h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass-panel p-8 rounded-2xl text-left hover:scale-105 transition-all duration-300 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent relative z-10">{t('home.fairSplits')}</h3>
              <p className="text-gray-300 relative z-10">
                {t('home.fairSplitsDesc')}
              </p>
            </div>
            <div className="glass-panel p-8 rounded-2xl text-left hover:scale-105 transition-all duration-300 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent relative z-10">{t('home.blockchainPowered')}</h3>
              <p className="text-gray-300 relative z-10">
                {t('home.blockchainPoweredDesc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 🟢 FEATURES SECTION */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-white">{t('home.powerfulFeatures')}</h2>
            <p className="text-gray-300">{t('home.everythingYouNeed')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard 
              icon={<Music size={32} />} 
              title={t('home.trackUpload')} 
              desc={t('home.trackUploadDesc')} 
              color="text-neon-purple"
            />
            <FeatureCard 
              icon={<Zap size={32} />} 
              title={t('home.smartSplits')} 
              desc={t('home.smartSplitsDesc')} 
              color="text-neon-cyan"
            />
            <FeatureCard 
              icon={<ShieldCheck size={32} />} 
              title={t('home.secure')} 
              desc={t('home.secureDesc')} 
              color="text-neon-purple"
            />
            <FeatureCard 
              icon={<DollarSign size={32} />} 
              title={t('home.autoPayouts')} 
              desc={t('home.autoPayoutsDesc')} 
              color="text-neon-cyan"
            />
          </div>
        </div>
      </section>

      {/* Footer (Simple) */}
      <footer className="py-8 text-center text-gray-500 border-t border-white/10 mt-auto">
        <p>{t('home.footer')}</p>
      </footer>
    </div>
  );
}

// Simple internal component for the cards to keep code clean
function FeatureCard({ icon, title, desc, color }) {
  // Gradient map for different colors
  const gradientMap = {
    'text-neon-purple': 'from-purple-400 via-purple-500 to-pink-500',
    'text-neon-cyan': 'from-cyan-400 via-blue-500 to-cyan-500'
  };

  const bgGradientMap = {
    'text-neon-purple': 'from-purple-500/5 via-pink-500/5 to-purple-500/5',
    'text-neon-cyan': 'from-cyan-500/5 via-blue-500/5 to-cyan-500/5'
  };

  return (
    <div className="glass-panel p-6 rounded-xl hover:-translate-y-2 transition-all duration-300 group cursor-default relative overflow-hidden">
      {/* Gradient background on hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${bgGradientMap[color]} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>

      {/* Icon with gradient */}
      <div className={`mb-4 relative z-10 group-hover:scale-110 transition-transform duration-300`}>
        <div className={`bg-gradient-to-r ${gradientMap[color]} p-3 rounded-lg inline-block`}>
          <div className="text-white">
            {icon}
          </div>
        </div>
      </div>

      <h3 className={`text-xl font-bold mb-2 relative z-10 bg-gradient-to-r ${gradientMap[color]} bg-clip-text text-transparent`}>{title}</h3>
      <p className="text-sm text-gray-300 relative z-10">{desc}</p>

      {/* Shimmer effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity animate-shimmer"></div>
    </div>
  );
}
