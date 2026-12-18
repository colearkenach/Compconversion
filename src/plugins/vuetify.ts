import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'

export default createVuetify({
  theme: {
    defaultTheme: 'inversion',
    themes: {
      inversion: {
        dark: true,
        colors: {
          background: '#120f22',
          surface: '#1b1530',
          'surface-variant': '#2a2347',
          primary: '#e0b04a',
          secondary: '#5fd4e0',
          accent: '#b48cff',
          error: '#ff6b6b',
          warning: '#ffb74d',
          success: '#7bd88f',
          info: '#5fd4e0',
        },
      },
    },
  },
  defaults: {
    VCard: { rounded: 'lg' },
    VTextField: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto' },
    VTextarea: { variant: 'outlined', hideDetails: 'auto' },
    VSelect: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto' },
    VAutocomplete: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto' },
    VBtn: { rounded: 'lg' },
  },
})
