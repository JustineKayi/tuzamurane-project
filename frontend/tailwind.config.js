/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        slatePrimary: '#0b0f19',
        slateSecondary: '#131c31',
        slateTertiary: '#1b2641',
        borderLight: '#22304f',
        borderHover: '#314673',
        primary: {
          DEFAULT: '#6366f1',
          hover: '#4f46e5',
        },
        success: {
          DEFAULT: '#10b981',
          hover: '#059669',
        },
        danger: {
          DEFAULT: '#f43f5e',
          hover: '#e11d48',
        },
        warning: {
          DEFAULT: '#f59e0b',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 20px 0 rgba(99, 102, 241, 0.25)',
      }
    },
  },
  plugins: [],
}
