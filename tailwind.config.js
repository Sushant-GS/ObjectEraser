/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"  // Added components directory
  ],
  theme: {
    extend: {
      colors: {
        'dark-green': '#1A3636',
        'light-green': '#40534C',
        'sage': '#677D6A',
        'beige': '#D6BD98',
      },
      fontFamily: {
        'poppins': ['Poppins', 'sans-serif'],
      }
    },
  },
  plugins: [],
}