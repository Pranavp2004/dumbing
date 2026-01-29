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
        primary: {
          light: '#3B82F6',
          dark: '#60A5FA'
        },
        danger: {
          light: '#EF4444',
          dark: '#F87171'
        },
        success: {
          light: '#22C55E',
          dark: '#4ADE80'
        }
      }
    },
  },
  plugins: [],
}
