import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      keyframes: {
        'flash-green': {
          '0%': { backgroundColor: 'rgba(74, 222, 128, 0.5)' },
          '100%': { backgroundColor: 'transparent' },
        },
        'flash-red': {
          '0%': { backgroundColor: 'rgba(248, 113, 113, 0.5)' },
          '100%': { backgroundColor: 'transparent' },
        },
      },
      animation: {
        'flash-green': 'flash-green 0.7s ease-out',
        'flash-red': 'flash-red 0.7s ease-out',
      },
    },
  },
  plugins: [],
}
export default config