/** @type {import('tailwindcss').Config} */

/**
 * Azhagan Murugan Temple — devotee portal palette.
 *
 * Five brand colours are fixed by the client; everything else here is a tint or
 * shade derived from them so the whole site reads as one system.
 *
 *   Temple Green  #0B3026  dark sections, footer, headings, selected nav
 *   Warm Ivory    #FAF7F1  page background
 *   Saffron Gold  #D99628  primary highlights and devotional accents
 *   Critical Red  #E22E26  alerts and warnings
 *   Success Green #16834A  healthy / low-crowd / confirmed
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        /* ---- Brand anchors ----
         * Class names are kept stable across the codebase:
         *   temple-deep    = Temple Green  #0B3026
         *   temple-gold    = Saffron Gold  #D99628
         *   temple-crimson = Critical Red  #E22E26
         *   temple-green   = Success Green #16834A
         *   temple-saffron = derived ember #DB6A1E (the tier between gold and red)
         */
        temple: {
          deep: '#0B3026', // anchor — Temple Green
          gold: '#D99628', // anchor — Saffron Gold
          crimson: '#E22E26', // anchor — Critical Red
          green: '#16834A', // anchor — Success Green
          saffron: '#DB6A1E', // derived — "high" tier, between gold and red
          ember: '#DB6A1E',
          cream: '#F2EDE2',

          // Derived Temple Green ramp (dark surfaces)
          'deep-950': '#051A14',
          'deep-900': '#06201A',
          'deep-800': '#0B3026',
          'deep-700': '#12463A',
          'deep-600': '#1A5A49',
          'deep-500': '#27745F',

          // Derived gold ramp
          'gold-700': '#9C6413',
          'gold-600': '#B87A1C',
          'gold-500': '#D99628',
          'gold-400': '#E5AE4E',
          'gold-300': '#EFC06B',
          'gold-100': '#FBEED6',

          // Derived alert ramp
          'crimson-700': '#B51F19',
          'crimson-100': '#FDECEA',
          'green-100': '#E9F4EE',
          'saffron-100': '#FAE3CE',
        },

        /* ---- Surfaces ---- */
        ivory: {
          DEFAULT: '#FAF7F1', // anchor — Warm Ivory, page background
          hi: '#FFFDF9', // raised cards
          lo: '#F2EDE2', // sunken rows, inset wells
          warm: '#FFFDF9', // alias
          muted: '#F2EDE2', // alias
        },
        line: {
          DEFAULT: '#E6DFD1', // hairline border on light
          soft: '#EFE9DD',
          strong: '#D7CDB9',
        },

        /* ---- Text ---- */
        ink: {
          DEFAULT: '#16241E', // primary body text (deep green-black)
          soft: '#4A5B53', // secondary
          mute: '#76847D', // captions
        },

        /* ---- Back-compat aliases, so older class names keep resolving ---- */
        maroon: {
          DEFAULT: '#0B3026',
          light: '#1A5A49',
          dark: '#06201A',
          deep: '#051A14',
        },
        charcoal: { DEFAULT: '#16241E', soft: '#4A5B53' },
        slate: {
          DEFAULT: '#6B7B74',
          soft: '#76847D',
          rail: '#9FBBAF', // secondary text on Temple Green surfaces
        },
        sand: '#E6DFD1',
      },

      /**
       * Two families carry the site, and a third is kept for machine strings.
       *
       *   Lora      display — warm, calligraphic, holds up from 14px to 80px
       *   Inter     everything else, including every figure the devotee reads
       *   JetBrains only identifiers: token numbers, receipts, order refs
       *
       * Figures used to be set in the display serif or in the monospace, which
       * is what made amounts sit badly beside their labels. They are Inter now,
       * with tabular lining numerals, so columns of money line up.
       */
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Lora', 'Georgia', 'serif'],
        serif: ['Lora', 'Georgia', 'serif'],
        tamil: ['"Noto Sans Tamil"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        num: ['Inter', 'system-ui', 'sans-serif'],
      },

      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },

      letterSpacing: {
        eyebrow: '0.18em',
      },

      borderRadius: {
        DEFAULT: '10px',
        xl: '14px',
        '2xl': '20px',
        '3xl': '28px',
      },

      boxShadow: {
        // A warm, green-tinted shadow instead of neutral black — reads as daylight.
        xs: '0 1px 2px rgba(11, 48, 38, 0.05)',
        soft: '0 2px 10px rgba(11, 48, 38, 0.06)',
        card: '0 1px 2px rgba(11, 48, 38, 0.04), 0 8px 24px -12px rgba(11, 48, 38, 0.14)',
        lift: '0 12px 32px -10px rgba(11, 48, 38, 0.20)',
        float: '0 24px 56px -20px rgba(11, 48, 38, 0.28)',
        glow: '0 0 32px rgba(217, 150, 40, 0.45)',
        'inner-line': 'inset 0 0 0 1px rgba(230, 223, 209, 0.9)',
      },

      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #EFC06B 0%, #D99628 55%, #B87A1C 100%)',
        'green-gradient': 'linear-gradient(160deg, #12463A 0%, #0B3026 55%, #06201A 100%)',
        'maroon-gradient': 'linear-gradient(160deg, #12463A 0%, #0B3026 55%, #06201A 100%)',
        'hero-gradient': 'linear-gradient(180deg, #FFFDF9 0%, #FAF7F1 55%, #F2EDE2 100%)',
        'saffron-gradient': 'linear-gradient(135deg, #D99628 0%, #B87A1C 100%)',
        'glass-gradient':
          'linear-gradient(135deg, rgba(255,253,249,0.92) 0%, rgba(255,253,249,0.62) 100%)',
      },

      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '70%': { transform: 'scale(1.9)', opacity: '0' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        'om-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
      },

      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pulse-ring': 'pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
        'om-spin': 'om-spin 20s linear infinite',
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
