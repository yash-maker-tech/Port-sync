/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#061120',
          900: '#0A1C33',
          800: '#0F2744',
          700: '#13335A',
          600: '#1B4575',
        },
        teal: {
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0B7A70',
        },
        amber: {
          400: '#FF8A3D',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
