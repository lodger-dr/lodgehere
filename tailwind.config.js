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
          orange: '#F45B2A',
          'orange-hover': '#DC4A1C',
          'orange-light': '#FFF0EB',
          charcoal: '#24272B',
          'charcoal-light': '#363A40',
          'charcoal-dark': '#181A1D'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
