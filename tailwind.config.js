module.exports = {
  theme: {
    extend: {
      colors: {
        bg: '#0A0C10',
        surface: '#1A1D24',
        border: '#2A2E38',
        text: '#F5F5F7',
        'text-dim': '#8B92A3',
        accent: '#C6F466',
        danger: '#F46666',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '12px',
        sm: '6px',
      },
      spacing: {
        '1': '4px', '2': '8px', '3': '12px', '4': '16px',
        '6': '24px', '8': '32px', '12': '48px',
      }
    }
  }
}
