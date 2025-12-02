/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,ts,tsx}',
    './screens/**/*.{js,ts,tsx}',
    './components/**/*.{js,ts,tsx}'
  ],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors:{
        theme_color: '#F5F1DC',
        highlight_color: '#112cb7',
        button_color: '#FF8040',
      },
      fontFamily:{
        poppinsLight :['PoppinsLight'],
        poppinsLightItalic:['PoppinsLightItalic'],
        poppinsRegular:['PoppinsRegular'],
        poppinsMedium:['PoppinsMedium'],
        poppinsSemiBold:['PoppinsSemiBold'],
        poppinsExtraBold:['PoppinsExtraBold'],
        poppinsBold:['PoppinsBold'],
      }
    },
  },
  plugins: [],
};
