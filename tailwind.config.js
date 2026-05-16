/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ig: {
          pink: '#E1306C',
          purple: '#833AB4',
          orange: '#F77737',
        }
      }
    }
  },
  plugins: [],
}
