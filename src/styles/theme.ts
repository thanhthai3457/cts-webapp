import { grey } from '@mui/material/colors'
import { createTheme } from '@mui/material/styles'

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    iconButton: true
  }
}

declare module '@mui/material/styles' {
  interface Theme {
    sidebarWidth: number
    sidebarMobileHeight: number
    brand: string
    footerHeight: number
    mobileTopBarHeight: number
    mobileFooterHeight: number
    sidebarMobilePadding: number
    participantBorderWidth: number
    rightDrawerWidth: number
    tealColor?: string
    darkTealColor?: string
    blurBackground: string
    grayPurple: string
    pendingColor: string
    colors: {
      lightGray: string
      butterCup: string
      cornflowerBlue: string
      cornflowerPurple: string
      lima: string
      malibu: string
      lynch: string

      blueSapphire: string
      crayola: string
      cyanCornflowerBlue: string
      kellyGreen: string
      metallic: string
      mercury: string
      princeton: string
      raisinBlack: string
      royalPink: string

      white: string
      black: string
      twilightBlue: string
      shark: string
      concrete: string
      primary20Percent: string
      lavender: string
      calamansi: string
      grey: {
        grey3: string
        grey4: string
        grey5: string
        grey6: string
        grey7: string
        grey8: string
        grey9: string
      }
      red: {
        red0: string
      }
      silver: {
        silver0: string
      }
    }
    warningColors: {
      level1: string
      level2: string
      level3: string
    }
  }

  interface ThemeOptions {
    sidebarWidth?: number
    sidebarMobileHeight?: number
    brand: string
    footerHeight: number
    mobileTopBarHeight: number
    mobileFooterHeight: number
    sidebarMobilePadding: number
    participantBorderWidth: number
    rightDrawerWidth?: number
    tealColor?: string
    darkTealColor?: string
    blurBackground: string
    grayPurple: string
    pendingColor: string
    colors: {
      lightGray: string
      butterCup: string
      cornflowerBlue: string
      cornflowerPurple: string
      lima: string
      malibu: string
      lynch: string

      blueSapphire: string
      crayola: string
      cyanCornflowerBlue: string
      kellyGreen: string
      metallic: string
      mercury: string
      princeton: string
      raisinBlack: string
      royalPink: string

      white: string
      black: string
      twilightBlue: string
      shark: string
      concrete: string
      primary20Percent: string
      lavender: string
      calamansi: string
      grey: {
        grey3: string
        grey4: string
        grey5: string
        grey6: string
        grey7: string
        grey8: string
        grey9: string
      }
      red: {
        red0: string
      }
      silver: {
        silver0: string
      }
    }
    warningColors: {
      level1: string
      level2: string
      level3: string
    }
  }
}

const theme = createTheme({
  palette: {
    primary: {
      // main: '#00979D',
      main: '#2563EB',
    },
    secondary: {
      main: '#4a90e2',
    },
    error: {
      main: '#F5222D',
    },
    info: {
      main: '#1890FF',
    },
    success: {
      main: '#52C41A',
    },
    background: {
      default: '#F8F8F8',
    },
    text: {
      primary: '#000000',
      secondary: '#595959',
    },
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
    fontSize: 14,
    h6: {
      fontWeight: 400,
    },
    body1: {
      color: '#262626',
    },
  },
  components: {
    MuiTypography: {
      defaultProps: {
        variant: 'body1',
      },
    },
    MuiDialog: {
      styleOverrides: {
        root: {
          '& .MuiPaper-root': {
            borderRadius: '8px',
            border: '1px solid #BFBFBF',
            padding: '16px 8px',
          },
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          justifyContent: 'center',
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          textAlign: 'center',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'standard',
      },
      styleOverrides: {
        root: {
          marginBottom: '10px',
        },
      },
    },
    MuiSelect: {
      defaultProps: {
        variant: 'standard',
      },
    },
    MuiFormControl: {
      defaultProps: {
        variant: 'standard',
      },
    },
    MuiButton: {
      variants: [
        {
          props: { variant: 'iconButton' },
          style: {
            textTransform: 'none',
            borderRadius: '8px',
            background: '#FFFFFF',
            color: '#00979D',
            boxShadow: '0 0 1px rgba(48, 49, 51, 0.05), 0 4px 8px rgba(48, 49, 51, 0.1)',
            '& .MuiSvgIcon-root': {
              marginRight: '8px',
            },
          },
        },
      ],
      styleOverrides: {
        root: {
          minWidth: '164px',
          fontWeight: 'normal',
          borderRadius: '30px',
          textTransform: 'initial',
          height: '48px',
        },
        outlined: {
          borderColor: '#595959',
          color: '#595959',
          '&:hover': {
            borderColor: '#00979D',
          },
        },
        contained: {
          color: 'white',
          fontWeight: 'normal',
        },
        text: {
          color: '#595959',
        },
        sizeLarge: {
          minWidth: '188px',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          minWidth: 50,
          fontSize: 16,
          color: grey['700'],
          backgroundColor: '#F8F8F8',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '16px',
        },
        head: {
          fontSize: 14,
          fontWeight: 400,
          color: '#595959',
          backgroundColor: '#ffffff',
        },
        body: {
          fontSize: 14,
          fontWeight: 600,
          color: '#262626',
          backgroundColor: '#ffffff',
        },
      },
    },
  },
  brand: '#E22525',
  tealColor: '#00979D',
  darkTealColor: '#016c70',
  footerHeight: 72,
  mobileFooterHeight: 56,
  sidebarWidth: 300,
  sidebarMobileHeight: 90,
  sidebarMobilePadding: 8,
  participantBorderWidth: 2,
  mobileTopBarHeight: 52,
  rightDrawerWidth: 320,
  grayPurple: '#aec1e5',
  blurBackground: '#0606068c',
  colors: {
    lightGray: '#8C8C8C',
    butterCup: '#F6BD16',
    cornflowerBlue: '#5B8FF9',
    cornflowerPurple: '#7262FD',
    lima: '#52C41A',
    malibu: '#78D3F8',
    lynch: '#65789B',

    blueSapphire: '#056378',
    crayola: '#6AC8DC',
    cyanCornflowerBlue: '#2994AC',
    kellyGreen: '#52C41A',
    metallic: '#FADB14',
    mercury: '#E2E2E2',
    princeton: '#F08229',
    raisinBlack: '#262626',
    royalPink: '#EB2F96',

    white: '#FFFFFF',
    black: '#000000',
    shark: '#303133',
    twilightBlue: '#eaf4f5',
    concrete: '#F3F1F1',
    primary20Percent: '#01bdc52e',
    lavender: '#DDE7FF',
    calamansi: '#FFF2C5',
    grey: {
      grey3: '#F5F5F5',
      grey4: '#E8E8E8',
      grey5: '#D9D9D9',
      grey6: '#BFBFBF',
      grey7: '#8C8C8C',
      grey8: '#595959',
      grey9: '#262626',
    },
    red: {
      red0: '#E60000',
    },
    silver: {
      silver0: '#CCCCCC',
    },
  },
  pendingColor: '#FADB14',
  warningColors: {
    level3: '#F5222D',
    level2: '#FADB14',
    level1: '#E8E8E8',
  },
})

export default theme
