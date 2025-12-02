"use client";
import { Users, Target, Zap, Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function About() {
  const { t } = useLanguage();

  return (
    <div className="pt-24 min-h-screen max-w-7xl mx-auto px-6 pb-16 relative">
      {/* Subtle background gradient orbs */}
      <div className="absolute top-40 left-10 w-96 h-96 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-3xl opacity-10"></div>
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full blur-3xl opacity-10"></div>

      <div className="text-center mb-16 animate-fade-up relative z-10">
        <h1 className="text-5xl font-bold mb-4 text-white">
          {t('about.title')} <span className="gradient-text-animated">Harmoniq</span>
        </h1>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto">
          {t('about.subtitle')}
        </p>
      </div>

      {/* Mission Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20 relative z-10">
        <div className="glass-panel p-8 rounded-2xl border-t-2 border-neon-purple/50 hover:border-neon-purple transition-all duration-300 hover:scale-105 animate-fade-up relative overflow-hidden group" style={{ animationDelay: '0.1s' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-xl inline-block mb-4 relative z-10">
            <Target className="text-white" size={40} />
          </div>
          <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent relative z-10">{t('about.ourMission')}</h3>
          <p className="text-gray-300">
            {t('about.ourMissionDesc')}
          </p>
        </div>
        <div className="glass-panel p-8 rounded-2xl border-t-2 border-neon-cyan/50 hover:border-neon-cyan transition-all duration-300 hover:scale-105 animate-fade-up relative overflow-hidden group" style={{ animationDelay: '0.2s' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-3 rounded-xl inline-block mb-4 relative z-10">
            <Zap className="text-white" size={40} />
          </div>
          <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent relative z-10">{t('about.theSpeed')}</h3>
          <p className="text-gray-300 relative z-10">
            {t('about.theSpeedDesc')}
          </p>
        </div>
        <div className="glass-panel p-8 rounded-2xl border-t-2 border-white/50 hover:border-white transition-all duration-300 hover:scale-105 animate-fade-up relative overflow-hidden group" style={{ animationDelay: '0.3s' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="bg-gradient-to-r from-green-500 to-teal-500 p-3 rounded-xl inline-block mb-4 relative z-10">
            <Users className="text-white" size={40} />
          </div>
          <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-green-400 to-teal-400 bg-clip-text text-transparent relative z-10">{t('about.theCommunity')}</h3>
          <p className="text-gray-300 relative z-10">
            {t('about.theCommunityDesc')}
          </p>
        </div>
      </div>

      {/* Who We Are Section */}
      <div className="glass-panel p-12 rounded-3xl animate-fade-up relative overflow-hidden group" style={{ animationDelay: '0.4s' }}>
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-cyan-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-4 rounded-2xl inline-block mb-6">
            <Globe className="text-white" size={48} />
          </div>
          <h2 className="text-3xl font-bold mb-6 text-white">{t('about.whoWeAre')}</h2>
          <p className="text-lg text-gray-300 mb-6">
            {t('about.whoWeAreDesc1')}
          </p>
          <p className="text-lg text-gray-300 mb-6">
            {t('about.whoWeAreDesc2')}
          </p>
          <p className="text-lg text-gray-300">
            {t('about.whoWeAreDesc3')}
          </p>
        </div>
      </div>
    </div>
  );
}
