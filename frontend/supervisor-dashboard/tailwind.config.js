/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#002F6C',
        turquoise: '#00A3A1',
        ecobg: '#F7F7F7',
        ecored: '#E24B4A',
        ecoredbg: '#FCEBEB',
        ecoorange: '#EF9F27',
        ecoorangebg: '#FAEEDA',
        ecogreen: '#1D9E75',
        ecogreenbg: '#E1F5EE',
        ecopurple: '#534AB7',
        ecopurplebg: '#EEEDFE',
      },
    },
  },
  plugins: [],
}
