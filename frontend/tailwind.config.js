/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: '#08090c',
          card: '#101118',
          border: '#1d2030',
          green: '#10b981',
          blue: '#6366f1',
          crimson: '#f43f5e',
          amber: '#f59e0b',
          text: '#94a3b8'
        }
      },
      boxShadow: {
        'glow-green': '0 0 20px rgba(16, 185, 129, 0.25)',
        'glow-blue': '0 0 20px rgba(99, 102, 241, 0.25)',
        'glow-crimson': '0 0 20px rgba(244, 63, 94, 0.25)',
        'glow-amber': '0 0 20px rgba(245, 158, 11, 0.25)',
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      }
    },
  },
  plugins: [],
}
