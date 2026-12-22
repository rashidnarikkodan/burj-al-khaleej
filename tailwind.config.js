/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Burnished Honey Gold — aligned with Burj Al Khaleej Bakery logo
        primary: {
          50: '#fbf7eb',
          100: '#f5ebd0',
          200: '#ebd49c',
          300: '#e3bf63',
          400: '#d4a843',
          500: '#c89b3c',
          600: '#a67b24',
          700: '#855f19',
          800: '#6b4c18',
          900: '#583f18',
          950: '#33220a',
        },
        accent: {
          saffron: '#d4a843',
          gold: '#c89b3c',
          pistachio: '#4b6b52',
          charcoal: '#18191c',
          cream: '#faf7f0',
        },
        // Warm Ivory Wheat (light) to Logo Matte Charcoal (dark)
        surface: {
          50: '#faf7f0',
          100: '#f3ede0',
          200: '#e5dccb',
          300: '#d2c5ae',
          400: '#9e978b',
          500: '#746f66',
          600: '#57534d',
          700: '#3f3d39',
          800: '#26272b',
          900: '#18191d',
          950: '#111214',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Fraunces', '"Plus Jakarta Sans"', 'Georgia', 'serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        arabic: ['"Readex Pro"', 'Cairo', 'sans-serif'],
        'arabic-heading': ['Cairo', '"Readex Pro"', 'sans-serif'],
        hindi: ['"Noto Sans Devanagari"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
