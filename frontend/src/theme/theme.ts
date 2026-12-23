
import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    mode: 'dark',

    primary: {
      main: '#C9A45C',
    },

    secondary: {
      main: '#8A9BA8',
    },

    background: {
      default: '#101820',
      paper: '#1B2733',
    },

    text: {
      primary: '#FFFFFF',
      secondary: '#B0BEC5',
    },
  },

  typography: {
    fontFamily: '"Inter", "Roboto", "Arial", sans-serif',

    h1: {
      fontWeight: 700,
    },

    h2: {
      fontWeight: 700,
    },

    h3: {
      fontWeight: 600,
    },

    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },

  shape: {
    borderRadius: 10,
  },
})

export default theme
