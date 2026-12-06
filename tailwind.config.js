export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    colors: {
      navy: { 950: '#070d1a', 900: '#0b1426', 800: '#101c33', 700: '#16253f', 600: '#22345a' },
      accent: { DEFAULT: '#2f7bff', hover: '#4b8dff', soft: 'rgba(47,123,255,0.12)' },
    },
    keyframes: {
      fadeUp: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
      fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
      scaleIn: { from: { opacity: 0, transform: 'scale(.96)' }, to: { opacity: 1, transform: 'none' } },
      slideIn: { from: { opacity: 0, transform: 'translateX(16px)' }, to: { opacity: 1, transform: 'none' } },
      draw: { from: { strokeDashoffset: 1 }, to: { strokeDashoffset: 0 } },
      grow: { from: { transform: 'scaleY(0)' }, to: { transform: 'scaleY(1)' } },
    },
    animation: {
      'fade-up': 'fadeUp .45s cubic-bezier(.2,.7,.2,1) backwards', 'fade-in': 'fadeIn .35s ease-out backwards',
      'scale-in': 'scaleIn .18s ease-out', 'slide-in': 'slideIn .3s ease-out',
      draw: 'draw 1.1s ease-out backwards', grow: 'grow .6s cubic-bezier(.2,.7,.2,1) backwards',
    },
    boxShadow: { card: '0 1px 2px rgba(0,0,0,.35), 0 8px 24px -12px rgba(0,0,0,.5)' },
  } },
  plugins: [],
}
