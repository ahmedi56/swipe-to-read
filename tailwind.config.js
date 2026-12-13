/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { kid: ['Baloo 2', 'Nunito', 'system-ui', 'sans-serif'] },
      colors: {
        sun: '#FFC93C', coral: '#FF6B6B', sky: '#4CC9F0', leaf: '#3DDC97', grape: '#7B5CFF', ink: '#1E1B3A', cream: '#FFF8E7',
      },
    },
  },
  plugins: [],
}
