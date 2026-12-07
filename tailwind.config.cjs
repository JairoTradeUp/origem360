module.exports = {
      content: ['./index.html', './src/**/*.{ts,tsx,html}'],
      theme: {
        extend: {
          boxShadow: { '2xs': '0 1px rgb(0 0 0 / 0.05)' },
          backdropBlur: { xs: '4px' },
          fontFamily: {
            sans: ['Inter', 'sans-serif'],
          },
          colors: {
            brand: {
              50: '#edf3ff',
              100: '#dce8ff',
              200: '#c5d7fd',
              400: '#73a0f6',
              500: '#3f73dd',
              600: '#2559cf',
              700: '#1e49aa',
              900: '#1d3260',
              950: '#1d3260',
            },
            slate: {
              850: '#172033',
              950: '#0b1120',
            }
          }
        }
      }
    };
