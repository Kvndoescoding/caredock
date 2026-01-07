/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        // Custom colors for Apple Health aesthetic (kept for potential use, but new theme is primary)
        'apple-blue': 'hsl(210 70% 50%)', // A vibrant blue
        'apple-green': 'hsl(160 60% 45%)', // A fresh green
        'apple-light-gray': 'hsl(0 0% 95%)', // Light background gray
        'apple-dark-gray': 'hsl(0 0% 20%)', // Dark text gray
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
        // New keyframe for subtle background shift - now emphasizing blue and purple
        backgroundShift: {
          '0%': { background: 'linear-gradient(135deg, hsl(var(--color-blob-5)) 0%, hsl(var(--color-blob-1)) 100%)' }, // Blue-Purple, Deep Purple
          '25%': { background: 'linear-gradient(135deg, hsl(var(--color-blob-1)) 0%, hsl(var(--color-blob-3)) 100%)' }, // Deep Purple, Standard Blue
          '50%': { background: 'linear-gradient(135deg, hsl(var(--color-blob-3)) 0%, hsl(var(--color-blob-5)) 100%)' }, // Standard Blue, Blue-Purple
          '75%': { background: 'linear-gradient(135deg, hsl(var(--color-blob-5)) 0%, hsl(var(--color-blob-1)) 100%)' }, // Blue-Purple, Deep Purple
          '100%': { background: 'linear-gradient(135deg, hsl(var(--color-blob-1)) 0%, hsl(var(--color-blob-3)) 100%)' }, // Deep Purple, Standard Blue
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        backgroundShift: 'backgroundShift 60s infinite alternate ease-in-out', // Apply new animation
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
