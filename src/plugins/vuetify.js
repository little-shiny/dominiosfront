import { createVuetify } from 'vuetify'
import 'vuetify/styles'

export default createVuetify({
    theme: {
        defaultTheme: 'solunetTheme',

        themes: {
            solunetTheme: {
                dark: false,

                colors: {
                    primary: '#234d70',
                    secondary: '#64748b',

                    background: '#f1f4f8',
                    surface: '#ffffff',

                    success: '#2e7d32',
                    warning: '#ed9b27',
                    error: '#d32f2f',
                    info: '#0288d1'
                }
            }
        }
    }
})