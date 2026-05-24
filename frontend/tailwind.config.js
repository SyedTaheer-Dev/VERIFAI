/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        verifai: {
          bg: '#060A10',
          card: '#111927',
          cyan: '#00D4FF',
          green: '#00FF9D',
          red: '#FF3A5C',
          amber: '#FFB800'
        }
      },
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      borderRadius: {
        card: '28px'
      },
      boxShadow: {
        glow: '0 0 28px rgba(0, 212, 255, 0.2)'
      }
    }
  },
  plugins: []
};
