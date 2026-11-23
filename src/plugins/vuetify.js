import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

import { createVuetify } from 'vuetify'

const solunetTheme = {
  dark: false,
  colors: {
    background: '#F4F6F9',
    surface: '#FFFFFF',
    primary: '#12365A',
    secondary: '#64748B',
    success: '#16A34A',
    warning: '#EA580C',
    error: '#DC2626',
    info: '#2563EB'
  }
}

const vuetify = createVuetify({
  theme: {
    defaultTheme: 'solunetTheme',
    themes: {
      solunetTheme: {
        ...solunetTheme
      }
    }
  },
  components,

  directives,

  defaults: {
    VBtn: {
      rounded: 'lg',
      elevation: 0
    },

    VCard: {
      rounded: 'lg',
      elevation: 0
    },

    VTextField: {
      variant: 'outlined',
      density: 'comfortable'
    },

    VSelect: {
      variant: 'outlined',
      density: 'comfortable'
    }
  },

  icons: {
    defaultSet: 'mdi'
  }
})

export default vuetify
