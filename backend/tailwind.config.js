/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./public/**/*.{html,js}"],
    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#f8fafc',
                    100: '#f1f5f9',
                    200: '#e2e8f0',
                    300: '#cbd5e1',
                    400: '#94a3b8',
                    500: '#64748b',
                    600: '#475569',
                    700: '#334155',
                    800: '#1e293b',
                    900: '#0f172a',
                    950: '#020617',
                },
                gold: {
                    50: '#fdfaf1',
                    100: '#f9f1da',
                    200: '#f2e1b1',
                    300: '#e9cb7f',
                    400: '#dfaf4e',
                    500: '#d4912c',
                    600: '#b87222',
                    700: '#99561f',
                    800: '#7d451f',
                    900: '#683a1d',
                    950: '#3a1d0d',
                },
                accent: '#c29b40',
                surface: '#ffffff',
            },
            fontFamily: {
                sans: ['Outfit', 'sans-serif'],
                serif: ['Playfair Display', 'serif'],
            },
            backgroundImage: {
                'luxury-bg': "linear-gradient(rgba(15, 23, 42, 0.85), rgba(15, 23, 42, 0.95)), url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1920&auto=format&fit=crop')",
            },
        },
    },
    plugins: [],
}
