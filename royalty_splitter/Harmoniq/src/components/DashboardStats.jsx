import { TrendingUp } from 'lucide-react';

export default function DashboardCard({ title, value, subtext, icon, colorClass, delay }) {
  const gradients = {
    'neon-cyan': {
      bg: 'from-cyan-400 via-blue-500 to-cyan-500',
      glow: 'bg-gradient-to-r from-cyan-500 to-blue-500',
      text: 'text-cyan-400'
    },
    'neon-purple': {
      bg: 'from-purple-400 via-purple-500 to-pink-500',
      glow: 'bg-gradient-to-r from-purple-500 to-pink-500',
      text: 'text-purple-400'
    }
  };

  const gradient = gradients[colorClass] || gradients['neon-purple'];

  return (
    <div
      className="glass-panel p-6 rounded-2xl relative overflow-hidden group animate-fade-up hover:scale-105 transition-all duration-300 hover:shadow-2xl"
      style={{ animationDelay: delay }}
    >
      {/* Animated gradient background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient.bg} opacity-0 group-hover:opacity-10 transition-all duration-500`}></div>

      {/* Background Glow Orbs */}
      <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-all duration-500 ${gradient.glow}`}></div>
      <div className={`absolute -left-5 -bottom-5 w-24 h-24 rounded-full blur-2xl opacity-10 group-hover:opacity-30 transition-all duration-500 ${gradient.glow}`}></div>

      <div className="relative z-10 flex justify-between items-start">
        <div>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">{title}</p>
          <h3 className={`text-3xl font-bold mt-2 bg-gradient-to-r ${gradient.bg} bg-clip-text text-transparent`}>{value}</h3>
          <p className={`text-xs mt-2 flex items-center gap-1 ${gradient.text}`}>
            <TrendingUp size={12} /> {subtext}
          </p>
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient.bg} text-white group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-lg`}>
          {icon}
        </div>
      </div>

      {/* Shimmer effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity animate-shimmer"></div>
    </div>
  );
}