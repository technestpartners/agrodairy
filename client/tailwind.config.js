/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Agro Forest Green & Harvest Gold theme palette
        brand: {
          primary: '#1E6B2B',   // Agro Forest Green
          'primary-dark': '#165320',
          leaf: '#4FA82A',      // Vibrant Agro Leaf Green
          deep: '#143A1C',      // Deep Forest Pine
          'deep-dark': '#0D2812',
          secondary: '#2E7D32', // Botanical Green
          accent: '#EAF4DF',    // Soft Fresh Leaf Tint for pills & badges
          'accent-hover': '#DCECCB',
          cream: '#F4F8EC',     // Warm Harvest Cream-Pistachio tint
          ivory: '#FAFBF6',     // Warm Harvest Ivory
          text: '#122414',      // High-contrast deep botanical olive-black text
          muted: '#4B614D',     // Muted botanical slate text
          gold: '#E8A300',      // Warm Harvest Golden Amber
          border: '#D4E4C5',    // Subtle botanical green border
        },
        // Legacy elysium tokens mapped to Agro Forest Green & Gold palette
        elysium: {
          dark: '#0D2812',
          green: '#143A1C',
          lightgreen: '#2E7D32',
          lime: '#4FA82A',
          yellow: '#E8A300',
          yellowhover: '#D19100',
          orange: '#E07F0B',
          cream: '#F4F8EC',
          tint: '#EAF4DF',
          tintborder: '#D4E4C5',
        },
        // Agro color system remapped to Forest Green & Harvest Leaf Green
        agro: {
          50: '#F4F8EC',
          100: '#EAF4DF',
          200: '#D4E4C5',
          300: '#A5CD8A',
          400: '#4FA82A',       // Vibrant Leaf Green
          500: '#1E6B2B',       // Primary Agro Forest Green
          600: '#165320',
          700: '#14481D',
          800: '#143A1C',       // Deep Forest Pine
          900: '#0D2812',
          950: '#081C0B',
        },
        gold: {
          50: '#fffdf0',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#ffc928',
          500: '#f5b800',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        }
      },
      fontFamily: {
        sans: ['"Gabarito"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Gabarito"', '"Outfit"', 'system-ui', 'sans-serif'],
        ui: ['"Gabarito"', '"Outfit"', '"Plus Jakarta Sans"', 'sans-serif'],
        serif: ['"Gabarito"', 'Georgia', 'serif'],
        gabarito: ['"Gabarito"', 'sans-serif'],
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        countUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(30px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'float': 'float 4s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s infinite linear',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'marquee': 'marquee 25s linear infinite',
        'count-up': 'countUp 0.8s ease-out forwards',
        'slide-in-right': 'slideInRight 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      boxShadow: {
        'glow-teal': '0 0 25px -5px rgba(79, 168, 42, 0.40)',
        'glow-deep': '0 0 30px -8px rgba(20, 58, 28, 0.35)',
        'glow-yellow': '0 0 25px -5px rgba(232, 163, 0, 0.45)',
        'glow-lime': '0 0 25px -5px rgba(79, 168, 42, 0.35)',
        'glow-green': '0 0 30px -8px rgba(20, 58, 28, 0.25)',
        'soft-xl': '0 20px 40px -15px rgba(20, 58, 28, 0.08)',
        'card-hover': '0 22px 35px -10px rgba(20, 58, 28, 0.15)',
        'card-premium': '0 4px 24px 0 rgba(20, 58, 28, 0.08)',
        'nav': '0 2px 24px 0 rgba(20, 58, 28, 0.06)',
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #0D2812 0%, #143A1C 50%, #4FA82A 100%)',
        'section-gradient': 'linear-gradient(180deg, #F4F8EC 0%, #FFFFFF 100%)',
        'green-pattern': 'radial-gradient(at 0% 0%, rgba(79, 168, 42, 0.28) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(232, 163, 0, 0.18) 0px, transparent 50%)',
      }
    },
  },
  plugins: [],
}
