// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // Asegúrate que esto cubre todos tus archivos
  ],
  darkMode: "class", // Para soportar tema oscuro si lo necesitas
  theme: {
    extend: {
      colors: {
        'background': 'hsl(var(--background))',
        'background-light': 'hsl(var(--background-light))',
        'text-primary': 'hsl(var(--text-primary))',
        'text-secondary': 'hsl(var(--text-secondary))',
        'primary': 'hsl(var(--primary))',
        'primary-dark': 'hsl(var(--primary-dark))',
        'secondary': 'hsl(var(--secondary))',
        'border-light': 'hsl(var(--border-light))',
        // Puedes añadir más colores aquí si los necesitas, ej:
        // 'accent': 'hsl(var(--accent))',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'float-delayed': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-25px)' },
        },
        'pulse-slow': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.03)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-delayed': 'float-delayed 8s ease-in-out infinite',
        'float-slow': 'float-slow 10s ease-in-out infinite',
        'pulse-slow': 'pulse-slow 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin-slow 3s linear infinite',
      },
    },
  },
  plugins: [
    // require('tailwindcss-animate'), // Descomenta si instalas y usas tailwindcss-animate
  ],
};