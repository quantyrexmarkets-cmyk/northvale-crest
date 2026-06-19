/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: '#faf8f3',
        navy: { DEFAULT: '#0a1226', soft: '#1a2444' },
        gold: { DEFAULT: '#d4af37', soft: '#e8c860', deep: '#a8862a' },
      },
      fontFamily: {
        serif: ['Oswald', 'sans-serif'],
        sans: ['Montserrat', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
