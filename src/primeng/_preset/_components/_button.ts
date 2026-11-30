import { ButtonDesignTokens } from '@primeuix/themes/types/button';

export const _BUTTON: ButtonDesignTokens = {
  root: {
    borderRadius: '{form.field.border.radius}',
    roundedBorderRadius: '2rem',
    gap: '0.5rem',
    paddingX: '{form.field.padding.x}',
    paddingY: '{form.field.padding.y}',
    fontSize: '{form.field.font.size}',
    iconOnlyWidth: '{form.field.icon.only.width}',
    sm: {
      fontSize: '{form.field.sm.font.size}',
      paddingX: '{form.field.sm.padding.x}',
      paddingY: '{form.field.sm.padding.y}',
      iconOnlyWidth: '{form.field.sm.icon.only.width}',
    },
    lg: {
      fontSize: '{form.field.lg.font.size}',
      paddingX: '{form.field.lg.padding.x}',
      paddingY: '{form.field.lg.padding.y}',
      iconOnlyWidth: '{form.field.lg.icon.only.width}',
    },
    label: {
      fontWeight: '{form.field.font.weight}',
    },
    raisedShadow: '0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)',
    focusRing: {
      width: '{focus.ring.width}',
      style: '{focus.ring.style}',
      offset: '{focus.ring.offset}',
    },
    badgeSize: '1rem',
    transitionDuration: '{form.field.transition.duration}',
  },
  colorScheme: {
    light: {
      root: {
        primary: {
          background: '{primary.color}',
          hoverBackground: '{primary.hover.color}',
          activeBackground: '{primary.active.color}',
          borderColor: '{primary.color}',
          hoverBorderColor: '{primary.hover.color}',
          activeBorderColor: '{primary.active.color}',
          color: '{primary.contrast.color}',
          hoverColor: '{primary.contrast.color}',
          activeColor: '{primary.contrast.color}',
          focusRing: {
            color: '{primary.color}',
            shadow: 'none',
          },
        },
        secondary: {
          background: '{secondary.100}',
          hoverBackground: '{secondary.200}',
          activeBackground: '{secondary.300}',
          borderColor: '{secondary.100}',
          hoverBorderColor: '{secondary.200}',
          activeBorderColor: '{secondary.300}',
          color: '{secondary.600}',
          hoverColor: '{secondary.700}',
          activeColor: '{secondary.800}',
          focusRing: {
            color: '{secondary.600}',
            shadow: 'none',
          },
        },
        info: {
          background: '{info.500}',
          hoverBackground: '{info.600}',
          activeBackground: '{info.700}',
          borderColor: '{info.500}',
          hoverBorderColor: '{info.600}',
          activeBorderColor: '{info.700}',
          color: '#ffffff',
          hoverColor: '#ffffff',
          activeColor: '#ffffff',
          focusRing: {
            color: '{info.500}',
            shadow: 'none',
          },
        },
        success: {
          background: '{success.500}',
          hoverBackground: '{success.600}',
          activeBackground: '{success.700}',
          borderColor: '{success.500}',
          hoverBorderColor: '{success.600}',
          activeBorderColor: '{success.700}',
          color: '#ffffff',
          hoverColor: '#ffffff',
          activeColor: '#ffffff',
          focusRing: {
            color: '{success.500}',
            shadow: 'none',
          },
        },
        warn: {
          background: '{warn.500}',
          hoverBackground: '{warn.600}',
          activeBackground: '{warn.700}',
          borderColor: '{warn.500}',
          hoverBorderColor: '{warn.600}',
          activeBorderColor: '{warn.700}',
          color: '#ffffff',
          hoverColor: '#ffffff',
          activeColor: '#ffffff',
          focusRing: {
            color: '{warn.500}',
            shadow: 'none',
          },
        },
        help: {
          background: '{help.500}',
          hoverBackground: '{help.600}',
          activeBackground: '{help.700}',
          borderColor: '{help.500}',
          hoverBorderColor: '{help.600}',
          activeBorderColor: '{help.700}',
          color: '#ffffff',
          hoverColor: '#ffffff',
          activeColor: '#ffffff',
          focusRing: {
            color: '{help.500}',
            shadow: 'none',
          },
        },
        danger: {
          background: '{danger.500}',
          hoverBackground: '{danger.600}',
          activeBackground: '{danger.700}',
          borderColor: '{danger.500}',
          hoverBorderColor: '{danger.600}',
          activeBorderColor: '{danger.700}',
          color: '#ffffff',
          hoverColor: '#ffffff',
          activeColor: '#ffffff',
          focusRing: {
            color: '{danger.500}',
            shadow: 'none',
          },
        },
        contrast: {
          background: '{surface.950}',
          hoverBackground: '{surface.900}',
          activeBackground: '{surface.800}',
          borderColor: '{surface.950}',
          hoverBorderColor: '{surface.900}',
          activeBorderColor: '{surface.800}',
          color: '{surface.0}',
          hoverColor: '{surface.0}',
          activeColor: '{surface.0}',
          focusRing: {
            color: '{surface.950}',
            shadow: 'none',
          },
        },
      },
      outlined: {
        primary: {
          hoverBackground: '{primary.50}',
          activeBackground: '{primary.100}',
          borderColor: '{primary.200}',
          color: '{primary.color}',
        },
        secondary: {
          hoverBackground: '{secondary.50}',
          activeBackground: '{secondary.100}',
          borderColor: '{secondary.200}',
          color: '{secondary.500}',
        },
        success: {
          hoverBackground: '{success.50}',
          activeBackground: '{success.100}',
          borderColor: '{success.200}',
          color: '{success.500}',
        },
        info: {
          hoverBackground: '{info.50}',
          activeBackground: '{info.100}',
          borderColor: '{info.200}',
          color: '{info.500}',
        },
        warn: {
          hoverBackground: '{warn.50}',
          activeBackground: '{warn.100}',
          borderColor: '{warn.200}',
          color: '{warn.500}',
        },
        help: {
          hoverBackground: '{help.50}',
          activeBackground: '{help.100}',
          borderColor: '{help.200}',
          color: '{help.500}',
        },
        danger: {
          hoverBackground: '{danger.50}',
          activeBackground: '{danger.100}',
          borderColor: '{danger.200}',
          color: '{danger.500}',
        },
        contrast: {
          hoverBackground: '{surface.50}',
          activeBackground: '{surface.100}',
          borderColor: '{surface.700}',
          color: '{surface.950}',
        },
        plain: {
          hoverBackground: '{surface.50}',
          activeBackground: '{surface.100}',
          borderColor: '{surface.200}',
          color: '{surface.700}',
        },
      },
      text: {
        primary: {
          hoverBackground: '{primary.50}',
          activeBackground: '{primary.100}',
          color: '{primary.color}',
        },
        secondary: {
          hoverBackground: '{secondary.50}',
          activeBackground: '{secondary.100}',
          color: '{secondary.500}',
        },
        success: {
          hoverBackground: '{success.50}',
          activeBackground: '{success.100}',
          color: '{success.500}',
        },
        info: {
          hoverBackground: '{info.50}',
          activeBackground: '{info.100}',
          color: '{info.500}',
        },
        warn: {
          hoverBackground: '{warn.50}',
          activeBackground: '{warn.100}',
          color: '{warn.500}',
        },
        help: {
          hoverBackground: '{help.50}',
          activeBackground: '{help.100}',
          color: '{help.500}',
        },
        danger: {
          hoverBackground: '{danger.50}',
          activeBackground: '{danger.100}',
          color: '{danger.500}',
        },
        contrast: {
          hoverBackground: '{surface.50}',
          activeBackground: '{surface.100}',
          color: '{surface.950}',
        },
        plain: {
          hoverBackground: '{surface.50}',
          activeBackground: '{surface.100}',
          color: '{surface.700}',
        },
      },
      link: {
        color: '{primary.color}',
        hoverColor: '{primary.color}',
        activeColor: '{primary.color}',
      },
    },
  },
  css(options) {
    return ` 
      .ecom-button[size="small"] span {
        font-weight: ${options?.dt?.('form.field.sm.font.weight')};
      }

      .ecom-button[size="large"] span {
        font-weight: ${options?.dt?.('form.field.lg.font.weight')};
      }

      .ecom-button:disabled {
        cursor: not-allowed;
      }
    `;
  },
};
