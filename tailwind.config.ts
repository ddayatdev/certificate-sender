import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#142E54', soft: '#2B4A78', wash: '#DCE6F5' },
        desk: '#E8ECF1',
        paper: '#F6F8FA',
        rule: '#CBD3DE',
        mute: '#5B6B80',
        brass: { DEFAULT: '#8A5E12', wash: '#F6EBD3' },
        go: { DEFAULT: '#1D6F46', wash: '#DDF0E5' },
        bad: { DEFAULT: '#A82B22', wash: '#F9E0DD' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        ui: ['var(--font-ui)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        proof: '0 1px 0 #CBD3DE, 0 14px 32px -14px rgba(20, 46, 84, 0.4)',
      },
    },
  },
  plugins: [],
};

export default config;
