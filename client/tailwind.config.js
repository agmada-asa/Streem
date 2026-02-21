/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        playingPulse: {
          '0%, 100%': {  opacity: '1', scale: '1.2' },
          '50%': { opacity: '.5', scale: '1' },
        }
      },
      animation: {
        'playing-pulse': 'playingPulse 1.5s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}

