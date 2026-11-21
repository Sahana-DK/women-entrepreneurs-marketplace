/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        warm: {
          50: '#FAF8F5',
          100: '#F5F0EA',
          200: '#EBE3D8',
          300: '#DDD1C1',
          400: '#B8A894',
          500: '#8C7B68',
          700: '#4A4138',
          800: '#3A3531',
          900: '#23201D',
        },
        rose: {
          50: '#FFF1F2',
          100: '#FFE4E6',
          200: '#FECDD3',
          300: '#FDA4AF',
          400: '#FB7185',
          500: '#F43F5E',
          600: '#E11D48',
          700: '#BE123C',
          800: '#9F1239',
          900: '#881337',
        },
        dusty: {
          rose: '#C47B89',
          light: '#F8EFF1',
          dark: '#8E4A58',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(142, 74, 88, 0.08)',
        'card': '0 10px 30px -4px rgba(35, 32, 29, 0.06)',
      }
    },
  },
  plugins: [],
}

