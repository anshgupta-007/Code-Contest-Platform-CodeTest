/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#f5f6f9',
        surface: '#ffffff',
        inset: '#f0f3f8',
        line: '#dde3ec',
        'line-strong': '#a5b0c2',
        ink: '#17243b',
        body: '#3f4e66',
        muted: '#596880',
        brand: {
          DEFAULT: '#304dbc',
          hover: '#263d99',
          soft: '#eef1ff',
          line: '#ced7fa',
        },
        positive: { DEFAULT: '#17604c', soft: '#e8f6ef', line: '#b7dccd' },
        caution: { DEFAULT: '#855707', soft: '#fff5dc', line: '#eed7a0' },
        danger: { DEFAULT: '#a22142', soft: '#fceef1', line: '#edc3cf' },
        navy: '#142341',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 2px rgb(23 36 59 / .06), 0 8px 24px rgb(23 36 59 / .04)',
      },
    },
  },
  plugins: [],
};
