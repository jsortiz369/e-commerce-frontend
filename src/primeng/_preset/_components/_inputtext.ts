import { InputTextDesignTokens } from '@primeuix/themes/types/inputtext';

export const _INPUTTEXT: InputTextDesignTokens = {
  root: {
    paddingX: '{form.field.padding.x}',
    paddingY: '{form.field.padding.y}',
    fontSize: '{form.field.font.size}',
    sm: {
      paddingX: '{form.field.sm.padding.x}',
      paddingY: '{form.field.sm.padding.y}',
      fontSize: '{form.field.sm.font.size}',
    },
    lg: {
      paddingX: '{form.field.lg.padding.x}',
      paddingY: '{form.field.lg.padding.y}',
      fontSize: '{form.field.lg.font.size}',
    },
    borderRadius: '{form.field.border.radius}',
    shadow: '{form.field.shadow}',
    focusRing: {
      width: '{form.field.focus.ring.width}',
      style: '{form.field.focus.ring.style}',
      color: '{form.field.focus.ring.color}',
      offset: '{form.field.focus.ring.offset}',
      shadow: '{form.field.focus.ring.shadow}',
    },
    background: '{form.field.background}',
    disabledBackground: '{form.field.disabled.background}',
    filledBackground: '{form.field.filled.background}',
    filledHoverBackground: '{form.field.filled.hover.background}',
    filledFocusBackground: '{form.field.filled.focus.background}',
    borderColor: '{form.field.border.color}',
    hoverBorderColor: '{form.field.hover.border.color}',
    focusBorderColor: '{form.field.focus.border.color}',
    invalidBorderColor: '{form.field.invalid.border.color}',
    color: '{form.field.color}',
    disabledColor: '{form.field.disabled.color}',
    placeholderColor: '{form.field.placeholder.color}',
    invalidPlaceholderColor: '{form.field.invalid.placeholder.color}',
    transitionDuration: '{form.field.transition.duration}',
    fontWeight: '{form.field.font.weight}',
  },
  css(options) {
    return `
      .ecom-inputtext:disabled {
        cursor: not-allowed;
      };
    `;
  },
};
