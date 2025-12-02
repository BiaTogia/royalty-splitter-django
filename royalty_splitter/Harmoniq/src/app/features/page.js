"use client";
import { Music, Zap, ShieldCheck, DollarSign, Users, Database, AlertTriangle, BarChart3 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function Features() {
  const { t } = useLanguage();

  const features = [
    {
      icon: <Music size={32} />,
      title: t('features.trackUpload'),
      desc: t('features.trackUploadDesc'),
      color: "text-neon-purple"
    },
    {
      icon: <Zap size={32} />,
      title: t('features.ownershipSplits'),
      desc: t('features.ownershipSplitsDesc'),
      color: "text-neon-cyan"
    },
    {
      icon: <BarChart3 size={32} />,
      title: t('features.realTimeTracking'),
      desc: t('features.realTimeTrackingDesc'),
      color: "text-neon-purple"
    },
    {
      icon: <ShieldCheck size={32} />,
      title: t('features.blockchainSecurity'),
      desc: t('features.blockchainSecurityDesc'),
      color: "text-neon-cyan"
    },
    {
      icon: <AlertTriangle size={32} />,
      title: t('features.fraudDetection'),
      desc: t('features.fraudDetectionDesc'),
      color: "text-neon-purple"
    },
    {
      icon: <DollarSign size={32} />,
      title: t('features.automatedPayouts'),
      desc: t('features.automatedPayoutsDesc'),
      color: "text-neon-cyan"
    },
    {
      icon: <Users size={32} />,
      title: t('features.teamCollaboration'),
      desc: t('features.teamCollaborationDesc'),
      color: "text-neon-purple"
    },
    {
      icon: <Database size={32} />,
      title: t('features.nftReady'),
      desc: t('features.nftReadyDesc'),
      color: "text-neon-cyan"
    }
  ];

  const gradientMap = {
    'text-neon-purple': { bg: 'from-purple-400 via-purple-500 to-pink-500', hover: 'from-purple-500/5 via-pink-500/5 to-purple-500/5' },
    'text-neon-cyan': { bg: 'from-cyan-400 via-blue-500 to-cyan-500', hover: 'from-cyan-500/5 via-blue-500/5 to-cyan-500/5' }
  };

  return (
    <div className="pt-24 min-h-screen max-w-7xl mx-auto px-6 pb-16 relative">
      {/* Background gradient orbs */}
      <div className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-3xl opacity-10"></div>
      <div className="absolute bottom-40 left-10 w-80 h-80 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full blur-3xl opacity-10"></div>

      <div className="text-center mb-16 animate-fade-up relative z-10">
        <h1 className="text-5xl font-bold mb-4 text-white">
          <span className="text-white">{t('features.title')}</span> <span className="gradient-text-animated">{t('features.titleHighlight')}</span>
        </h1>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          {t('features.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        {features.map((feat, i) => {
          const gradient = gradientMap[feat.color];
          return (
            <div
              key={i}
              className="glass-panel p-6 rounded-xl hover:-translate-y-2 transition-all duration-300 group cursor-default animate-fade-up relative overflow-hidden"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${gradient.hover} opacity-0 group-hover:opacity-100 transition-opacity`}></div>
              <div className={`mb-4 relative z-10 group-hover:scale-110 transition-transform`}>
                <div className={`bg-gradient-to-r ${gradient.bg} p-3 rounded-lg inline-block`}>
                  <div className="text-white">{feat.icon}</div>
                </div>
              </div>
              <h3 className={`text-xl font-bold mb-2 relative z-10 bg-gradient-to-r ${gradient.bg} bg-clip-text text-transparent`}>{feat.title}</h3>
              <p className="text-sm text-gray-300 relative z-10">{feat.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
