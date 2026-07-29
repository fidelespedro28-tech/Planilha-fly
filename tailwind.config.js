/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        notion: {
          bg: '#ffffff',
          darkBg: '#191919',
          sidebar: '#fbfbfa',
          sidebarDark: '#202020',
          border: '#e9e9e7',
          borderDark: '#2f2f2f',
          hover: '#efefed',
          hoverDark: '#2a2a2a',
          text: '#37352f',
          textDark: '#d4d4d4',
          muted: '#787774',
          accent: '#2eaadc',
          accentHover: '#0081b5',
          gold: '#dfab01',
        }
      },
      borderRadius: {
        lg: '12px',
        md: '8px',
        sm: '4px',
      },
      boxShadow: {
        notion: '0px 1px 2px rgba(15, 15, 15, 0.05), 0px 0px 0px 1px rgba(15, 15, 15, 0.05)',
        modal: '0px 8px 30px rgba(0, 0, 0, 0.12)',
        popover: '0 4px 20px -2px rgba(0, 0, 0, 0.1)',
      }
    },
  },
  plugins: [],
};
