/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          900: '#0F1B2D',
          700: '#1F3350',
        },
        paper: {
          50: '#F7F5F0',
          100: '#EFEBE3',
        },
        amber: {
          500: '#C8862B',
        },
        risk: {
          low: '#3F7A4E',
          medium: '#C99A2E',
          high: '#C8682B',
          critical: '#A23B2E',
        },
        line: {
          200: '#D9D3C7',
        },
      },
      fontFamily: {
        serif: ['"Source Serif 4"', 'Lora', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
