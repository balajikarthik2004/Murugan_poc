/** @type {import('tailwindcss').Config} */

/**
 * Azhagan Murugan Temple — admin command centre palette.
 *
 * Follows the client's five-colour spec literally:
 *   Temple Green  #0B3026  sidebar + selected navigation
 *   Warm Ivory    #FAF7F1  dashboard background
 *   Saffron Gold  #D99628  primary highlights, devotional accents
 *   Critical Red  #E22E26  security warnings and alerts
 *   Success Green #16834A  live camera status, healthy occupancy
 *
 * So the shell is a light workspace with a deep-green rail. Video surfaces
 * (CCTV tiles, the zone map) stay dark — footage is unreadable on ivory — and
 * use the same green ramp, so they read as part of the system, not an exception.
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        /* ---- Workspace surfaces (light) ----
         * The `admin-*` names are kept from the previous dark build so every
         * existing class keeps resolving; only their values moved to light.
         */
        admin: {
          navy: '#FAF7F1', // page background — Warm Ivory
          surface: '#fffcf7', // cards and panels
          accent: '#F2EDE2', // subtle fills, hover wells
          hover: '#EAE3D6',
          border: '#E6DFD1', // hairline
          'border-strong': '#D7CDB9',

          // Dark rail + media surfaces
          rail: '#0B3026', // sidebar — Temple Green
          'rail-hi': '#12463A', // hovered row in the rail
          'rail-line': '#1A5A49',
          media: '#06201A', // CCTV tile / map backdrop
          'media-hi': '#0B3026',
        },

        /* ---- Brand anchors ----
         *   temple-deep    = Temple Green  #0B3026
         *   temple-gold    = Saffron Gold  #D99628
         *   temple-crimson = Critical Red  #E22E26
         *   temple-green   = Success Green #16834A
         *   temple-saffron = derived ember #DB6A1E (tier between gold and red)
         */
        temple: {
          deep: '#0B3026',
          gold: '#D99628',
          crimson: '#E22E26',
          green: '#16834A',
          saffron: '#DB6A1E',
          ember: '#DB6A1E',

          'deep-900': '#06201A',
          'deep-800': '#0B3026',
          'deep-700': '#12463A',
          'deep-600': '#1A5A49',
          'deep-500': '#27745F',

          'gold-700': '#9C6413',
          'gold-600': '#B87A1C',
          'gold-400': '#E5AE4E',
          'gold-300': '#EFC06B',
          'gold-100': '#FBEED6',

          'crimson-700': '#B51F19',
          'crimson-100': '#FDECEA',
          'green-700': '#0F6338',
          'green-100': '#E9F4EE',
          'saffron-100': '#FAE3CE',
        },

        /* ---- Text ---- */
        ink: {
          DEFAULT: '#16241E', // headings and primary values
          soft: '#3F4F48', // body
          mute: '#6B7B74', // captions, table headers
        },
        /* Back-compat: `text-slate` was the secondary tone in the dark build. */
        slate: {
          DEFAULT: '#6B7B74',
          soft: '#3F4F48',
          rail: '#9FBBAF', // secondary text inside the dark rail
        },
      },

      fontFamily: {
        display: ['Montserrat', 'system-ui', 'sans-serif'],
        sans: ['Montserrat', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        tamil: ['"Noto Sans Tamil"', 'sans-serif'],
      },

      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },

      borderRadius: {
        DEFAULT: '8px',
        xl: '12px',
        '2xl': '16px',
      },

      boxShadow: {
        // Green-tinted, low-spread — a light workspace, not a floating-card UI.
        panel: '0 1px 2px rgba(11, 48, 38, 0.05), 0 1px 3px rgba(11, 48, 38, 0.04)',
        raised: '0 1px 2px rgba(11, 48, 38, 0.06), 0 8px 20px -12px rgba(11, 48, 38, 0.18)',
        lift: '0 16px 40px -16px rgba(11, 48, 38, 0.28)',
        rail: '1px 0 0 rgba(26, 90, 73, 0.6)',
        'glow-green': '0 0 0 3px rgba(22, 131, 74, 0.18)',
        'glow-amber': '0 0 0 3px rgba(217, 150, 40, 0.20)',
        'glow-red': '0 0 0 3px rgba(226, 46, 38, 0.20)',
      },

      backgroundImage: {
        'rail-gradient': 'linear-gradient(180deg, #0B3026 0%, #06201A 100%)',
        'gold-gradient': 'linear-gradient(135deg, #E5AE4E 0%, #D99628 55%, #B87A1C 100%)',
      },

      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '70%': { transform: 'scale(1.8)', opacity: '0' },
          '100%': { transform: 'scale(1.8)', opacity: '0' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
      },

      animation: {
        'pulse-ring': 'pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fade-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 1.5s infinite',
        scan: 'scan 7s linear infinite',
      },
    },
  },
  plugins: [],
};
