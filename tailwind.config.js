/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ses: {
          navy: '#081B38',
          deep: '#050F20',
          royal: '#0F2E5C',
          blue: '#1E6BB8',
          sky: '#5AA5E6',
          gold: '#D99B26',
          amber: '#F0B840',
          mist: '#F4F7FB',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(30, 107, 184, 0.45)',
        gold: '0 0 36px -10px rgba(217, 155, 38, 0.5)',
      },
    },
  },
  plugins: [],
};
