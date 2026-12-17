/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        rail: 'var(--bg-rail)',
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        raised: 'var(--bg-raised)',
        ink: 'var(--text-primary)',
        'ink-secondary': 'var(--text-secondary)',
        'ink-muted': 'var(--text-muted)',
        hairline: 'var(--border-hairline)',
        'hairline-strong': 'var(--border-strong)',
        accent: 'var(--accent)',
        'accent-hover': 'var(--accent-hover)',
        'accent-ink': 'var(--accent-ink)',
        'accent-subtle': 'var(--accent-subtle)',
        positive: 'var(--positive)',
        'positive-subtle': 'var(--positive-subtle)',
        negative: 'var(--negative)',
        'negative-subtle': 'var(--negative-subtle)',
        warning: 'var(--warning)',
        'warning-subtle': 'var(--warning-subtle)',
        info: 'var(--info)',
        'info-subtle': 'var(--info-subtle)',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      transitionTimingFunction: {
        unslop: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      boxShadow: {
        'surface-light': '0 1px 2px rgba(0, 0, 0, 0.05)',
        'float-light': '0 8px 24px rgba(0, 0, 0, 0.06)',
        'inset-top': 'inset 0 1px 0 rgba(255, 255, 255, 0.10)',
      },
    },
  },
  plugins: [],
};
