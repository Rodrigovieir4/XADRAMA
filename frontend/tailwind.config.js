/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'board-dark': '#8B4513',
        'board-light': '#F5DEB3',
      }
    },
  },
  plugins: [],
}