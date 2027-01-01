import '@mdi/font/css/materialdesignicons.css'
import '@fontsource/saira/400.css'
import '@fontsource/saira/500.css'
import '@fontsource/saira/600.css'
import '@fontsource/saira/700.css'
import '@fontsource/libre-baskerville/400.css'
import '@fontsource/libre-baskerville/400-italic.css'
import '@fontsource/libre-baskerville/700.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'

// Palette from inversionrpg.com and the Beta 4.2 book: ink and bone, acid blue, rust.
export const BOOK = {
  ink: '#1D1D1B',
  inkSoft: '#252523',
  inkRaised: '#30302D',
  bone: '#FAF5EF',
  boneDeep: '#E9EEEC',
  ancestryTint: '#FDE5D8',
  acid: '#5582A0',
  acidDark: '#476E89',
  rust: '#EE725D',
  sky: '#5E91EF',
  gold: '#D49624',
  blood: '#CE3015',
  script: '#4D0C0C',
}

export default createVuetify({
  theme: {
    defaultTheme: 'inversion',
    themes: {
      inversion: {
        dark: false,
        colors: {
          background: BOOK.bone,
          surface: BOOK.bone,
          'on-surface': BOOK.ink,
          'on-background': BOOK.ink,
          'surface-variant': BOOK.ink,
          'on-surface-variant': BOOK.bone,
          'surface-light': BOOK.boneDeep,
          primary: BOOK.acid,
          'on-primary': BOOK.bone,
          secondary: BOOK.rust,
          'on-secondary': BOOK.ink,
          accent: BOOK.rust,
          error: BOOK.blood,
          warning: '#9A6A0E',
          success: '#3F7A4E',
          info: BOOK.acid,
        },
        variables: {
          'border-color': BOOK.ink,
          'border-opacity': 0.22,
          'high-emphasis-opacity': 0.94,
          'medium-emphasis-opacity': 0.74,
          'disabled-opacity': 0.45,
        },
      },
      // The site's dark sections: used for the navigation and headers.
      ink: {
        dark: true,
        colors: {
          background: BOOK.ink,
          surface: BOOK.ink,
          'on-surface': BOOK.bone,
          'surface-variant': BOOK.inkRaised,
          'on-surface-variant': BOOK.bone,
          'surface-light': BOOK.inkSoft,
          primary: BOOK.rust,
          secondary: BOOK.acid,
          error: BOOK.rust,
        },
        variables: {
          'border-color': BOOK.bone,
          'border-opacity': 0.24,
        },
      },
    },
  },
  defaults: {
    VCard: { rounded: 0, border: true, elevation: 0 },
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
    VBtn: { rounded: 0 },
    VChip: { rounded: 0 },
    VAlert: { rounded: 0 },
    VField: { rounded: 0 },
    VSheet: { rounded: 0 },
    VTooltip: { maxWidth: 360, openDelay: 150 },
  },
})
