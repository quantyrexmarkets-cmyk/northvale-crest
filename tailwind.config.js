/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: '#faf8f3',
        navy: { DEFAULT: '#0a1226', soft: '#1a2444' },
        gold: { DEFAULT: '#c9a227', soft: '#e0b94a', deep: '#8a6f1c' },
      },
      fontFamily: {
        serif: ['Oswald', 'sans-serif'],
        sans: ['Montserrat', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
