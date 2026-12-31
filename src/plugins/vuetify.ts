import '@mdi/font/css/materialdesignicons.css'
import '@fontsource/crimson-pro/400.css'
import '@fontsource/crimson-pro/400-italic.css'
import '@fontsource/crimson-pro/600.css'
import '@fontsource/crimson-pro/700.css'
import '@fontsource/girassol/400.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'

// Palette sampled from the Inversion rulebook: pale paper, deep teal headings, teal accents.
export const BOOK = {
  paper: '#F8FBFB',
  ink: '#2C292A',
  inkSoft: '#4A4647',
  teal: '#145D6E',
  tealBright: '#0B778E',
  tealMid: '#569AA8',
  tealPale: '#A7CCD4',
  tealWash: '#E7F1F3',
}

export default createVuetify({
  theme: {
    defaultTheme: 'inversion',
    themes: {
      inversion: {
        dark: false,
        colors: {
          background: BOOK.paper,
          surface: '#FFFFFF',
          'on-surface': BOOK.ink,
          'on-background': BOOK.ink,
          'surface-variant': BOOK.teal,
          'on-surface-variant': '#FFFFFF',
          'surface-light': BOOK.tealWash,
          primary: BOOK.teal,
          secondary: BOOK.tealBright,
          accent: BOOK.tealMid,
          error: '#A8261B',
          warning: '#8A5A00',
          success: '#2D6E43',
          info: BOOK.tealBright,
        },
        variables: {
          'border-color': BOOK.teal,
          'border-opacity': 0.22,
          'high-emphasis-opacity': 0.94,
          'medium-emphasis-opacity': 0.78,
          'disabled-opacity': 0.5,
        },
      },
    },
  },
  defaults: {
    VCard: { rounded: 'lg', border: true, elevation: 0 },
    VExpansionPanels: { variant: 'accordion' },
    VExpansionPanel: { elevation: 0 },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable',
      hideDetails: 'auto',
      color: 'primary',
    },
    VTextarea: { variant: 'outlined', hideDetails: 'auto', color: 'primary' },
    VSelect: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto', color: 'primary' },
    VAutocomplete: {
      variant: 'outlined',
      density: 'comfortable',
      hideDetails: 'auto',
      color: 'primary',
    },
    VCheckbox: { color: 'primary', hideDetails: true, density: 'compact' },
    VBtn: { rounded: 'lg' },
    VTooltip: { maxWidth: 360, openDelay: 150 },
  },
})
