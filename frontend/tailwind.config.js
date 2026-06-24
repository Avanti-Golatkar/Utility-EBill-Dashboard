export default {
  content: ['./index.html','./src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: { 950:'#050d1a', 900:'#0a1628', 800:'#0f2040', 700:'#152b55' },
        accent: { DEFAULT:'#3b82f6', light:'#60a5fa', dim:'#1d4ed8' },
        surface: { DEFAULT:'#0f172a', raised:'#1e293b', border:'#334155', muted:'#475569' },
      },
      fontFamily: { sans:['DM Sans','system-ui','sans-serif'], mono:['IBM Plex Mono','monospace'] },
      animation: { 'fade-in':'fadeIn 0.4s ease-out', 'slide-up':'slideUp 0.35s ease-out', 'pulse-slow':'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite' },
      keyframes: {
        fadeIn: { from:{ opacity:0 }, to:{ opacity:1 } },
        slideUp: { from:{ opacity:0, transform:'translateY(12px)' }, to:{ opacity:1, transform:'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
