/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:'#f5f3ff',100:'#ede9fe',200:'#ddd6fe',300:'#c4b5fd',
          400:'#a78bfa',500:'#8b5cf6',600:'#7c3aed',700:'#6d28d9',
          800:'#5b21b6',900:'#4c1d95',
        },
        ink: {
          50:'#f8f8f8',100:'#f0f0f0',200:'#e4e4e4',300:'#d1d1d1',
          400:'#b4b4b4',500:'#9a9a9a',600:'#818181',700:'#6a6a6a',
          800:'#3d3d3d',900:'#1a1a1a',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 16px rgba(0,0,0,0.07)',
        'card-hover': '0 8px 32px rgba(0,0,0,0.12)',
        brand: '0 4px 20px rgba(109,40,217,0.28)',
      },
    },
  },
  plugins: [],
};
