module.exports = {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      screens: {
        'xs': '480px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
        '3xl': '1700px'
      },
      colors:{
        "custom-green": "#17D647",
        "custom-red": "#DE4242",
        "custom-teal": "#3CB3B0",
        "custom-orange": "#DF8415",
        "custom-blue": "#007bff",
        "custom-black": "#0e1111",
        "custom-white": "#f1f1f1",
        "custom-indigo": "#4f46e5",
      }
    },
  },
  plugins: []
};
