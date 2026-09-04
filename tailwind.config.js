/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Agriculture-themed palette
        soil: {
          50:  '#faf6f1',
          100: '#f0e6d6',
          200: '#e0ccab',
          300: '#cdad7a',
          400: '#bd9150',
          500: '#a47740',
          600: '#8a6034',
          700: '#6e4b2b',
          800: '#5b3e28',
          900: '#4d3524',
        },
        leaf: {
          50:  '#f0faf0',
          100: '#dcf2dc',
          200: '#b8e6b8',
          300: '#86d286',
          400: '#52b852',
          500: '#349c34',
          600: '#257e25',
          700: '#1f641f',
          800: '#1c501c',
          900: '#18421a',
        },
        harvest: {
          50:  '#fffbeb',
          100: '#fff3c6',
          200: '#ffe588',
          300: '#ffd24a',
          400: '#ffbe20',
          500: '#f99b0d',
          600: '#dd7507',
          700: '#b75109',
          800: '#943e0e',
          900: '#7a340f',
        },
        danger: {
          50:  '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
