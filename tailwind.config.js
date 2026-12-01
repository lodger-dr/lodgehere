/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: 'oklch(0.64 0.20 35)',
          'orange-hover': 'oklch(0.57 0.20 35)',
          'orange-text': 'oklch(0.52 0.19 35)',
          'orange-light': 'oklch(0.96 0.03 35)',
          charcoal: 'oklch(0.27 0.01 255)',
          'charcoal-light': 'oklch(0.35 0.01 255)',
          'charcoal-dark': 'oklch(0.20 0.01 255)'
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'DM Sans', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(-3px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.15s cubic-bezier(0.2, 0, 0, 1) forwards',
      },
    },
  },
  plugins: [],
}