module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#101318',
        base: '#14171c',
        panel: '#1b1f26',
        raised: '#242932',
        line: '#2f3540',
        fg: '#ece6e1',
        dim: '#a39890',
        accent: {
          DEFAULT: '#e09a62',
          strong: '#eaaa78',
          deep: '#b9763f',
        },
        teal: '#4cc3c4',
        danger: '#e26d6d',
        ok: '#6fbf8b',
      },
      fontFamily: {
        sans: ['"Source Sans 3 Variable"', 'system-ui', 'sans-serif'],
        display: ['"Barlow Condensed"', '"Source Sans 3 Variable"', 'sans-serif'],
        jp: ['"Yu Mincho"', '"Hiragino Mincho ProN"', '"Noto Serif CJK JP"', 'serif'],
      },
      borderRadius: {
        DEFAULT: '6px',
        lg: '10px',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
