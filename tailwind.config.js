/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Royal Purple brand scale (remapped cleanly for all primary brand surfaces & buttons)
        maroon: {
          50: '#FAF5FF',
          100: '#F3E8FF',
          200: '#E9D5FF',
          300: '#D8B4FE',
          400: '#C084FC',
          500: '#A855F7',
          600: '#9333EA',
          700: '#7E22CE',
          800: 'var(--primary-maroon, #6B21A8)',
          900: 'var(--dark-maroon, #4C1D95)',
          950: '#2E1065',
        },
        // Rose Pink & Warm Sunset Orange accent scale
        gold: {
          50: '#FFF5F7',
          100: '#FFE4F0',
          200: '#FBCFE8',
          300: '#F9A8D4',
          400: '#F472B6',
          500: 'var(--royal-gold, #EC4899)',
          600: 'var(--accent-gold, #F97316)',
          700: '#C2410C',
          800: '#9D174D',
          900: '#701A75',
          950: '#500724',
        },
        // Soft Rose-Lavender Cream canvas
        cream: {
          50: '#FFFFFF',
          100: 'var(--cream-bg, #FDF7FA)',
          200: '#FCE7F3',
          300: '#F5D0FE',
          400: '#E9D5FF',
          500: '#D8B4FE',
        },
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        display: ['var(--font-cinzel)', 'var(--font-playfair)', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'gold-glow': '0 10px 30px -6px rgba(236, 72, 153, 0.35)',
        'maroon-glow': '0 14px 36px -8px rgba(107, 33, 168, 0.34)',
        'royal-card': '0 20px 50px -15px rgba(76, 29, 149, 0.12)',
        'glass-pill': '0 10px 30px -5px rgba(107, 33, 168, 0.14)',
      },
    },
  },
  plugins: [],
};
