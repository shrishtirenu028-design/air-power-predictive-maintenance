/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        alabaster: {
          50: '#FCFBF8',
          100: '#F5F2EC',
          200: '#ECE7DC',
          300: '#DFD8C8',
        },
        obsidian: {
          950: '#111110',
          900: '#181715',
          800: '#262522',
          700: '#3B3934',
        },
        champagne: {
          300: '#D9BE89',
          400: '#C6A467',
          500: '#9E7B42',
          600: '#7D6031',
        },
        garnet: {
          50: '#FBEEED',
          200: '#E8C5C3',
          600: '#962D28',
        },
        sage: {
          50: '#EDF5F1',
          200: '#CBE2D7',
          600: '#235D4B',
        },
        ochre: {
          50: '#FBF4E8',
          200: '#EAD6B5',
          600: '#9A631A',
        },
      },
    },
  },
  plugins: [],
};
