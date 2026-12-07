/* Config do Tailwind da Central de Links Ed.9 (mesmos tokens que existiam no CDN). */
module.exports = {
  content: [require('path').join(__dirname, '../../central-links.html')],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        ed: ['"DM Serif Display"', 'serif']
      },
      colors: {
        background: '#FFFFFF',
        foreground: '#1E1E1E',
        card: '#FFFFFF',
        'card-foreground': '#1E1E1E',
        secondary: '#F5F4F0',
        muted: '#F5F4F0',
        'muted-foreground': '#5F5E5A',
        accent: '#0F766E',
        'accent-h': '#0D6B63',
        'accent-foreground': '#FFFFFF',
        border: '#E8E6DD'
      },
      borderRadius: { '2xl': '16px' }
    }
  }
};
