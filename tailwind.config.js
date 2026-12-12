const c = (v) => `rgb(var(--${v}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: c('bg'),
        surface: c('surface'),
        surface2: c('surface2'),
        surface3: c('surface3'),
        line: c('line'),
        fg: c('fg'),
        muted: c('muted'),
        accent: c('accent'),
        accent2: c('accent2'),
        onaccent: c('onaccent'),
        success: c('success'),
        info: c('info'),
        warning: c('warning'),
        danger: c('danger'),
      },
      fontFamily: { sans: ['Marianne', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'] },
      borderRadius: { '4xl': '2rem', '5xl': '2.5rem' },
      boxShadow: {
        soft: '0 18px 60px -28px rgb(0 0 0 / 0.55)',
        pop: '0 32px 90px -30px rgb(0 0 0 / 0.65)',
        glow: '0 18px 50px -22px rgb(var(--accent) / 0.55)',
      },
      maxWidth: { page: '1560px' },
    },
  },
  plugins: [],
}
