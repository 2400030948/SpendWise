/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Manrope', 'sans-serif'],
      },
      colors: {
        ink: '#18231f',
        moss: '#2c5948',
        lime: '#c4e879',
        paper: '#f5f6f2',
      },
      boxShadow: {
        soft: '0 20px 60px -32px rgba(20, 42, 32, .22)',
      },
    },
  },
  plugins: [],
}
