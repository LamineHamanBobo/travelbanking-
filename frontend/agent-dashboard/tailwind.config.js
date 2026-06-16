/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#002F6C',
        turquoise: '#00A3A1',
        bg: '#F7F7F7',
        ecoRed: '#E24B4A',
        ecoRedBg: '#FCEBEB',
        ecoOrange: '#EF9F27',
        ecoOrangeBg: '#FAEEDA',
        ecoGreen: '#1D9E75',
        ecoGreenBg: '#E1F5EE',
        ecoPurple: '#534AB7',
        ecoPurpleBg: '#EEEDFE',
      },
    },
  },
  plugins: [],
}
