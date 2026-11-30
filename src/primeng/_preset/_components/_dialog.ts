import { DialogDesignTokens } from '@primeuix/themes/types/dialog';

export const _DIALOG: DialogDesignTokens = {
  root: {
    borderRadius: '{overlay.modal.border.radius}',
    shadow: '{overlay.modal.shadow}',
  },
  header: {
    padding: '{overlay.modal.padding}',
    gap: '{overlay.modal.gap}',
  },
  content: {
    padding: '{overlay.modal.padding}',
  },
  footer: {
    padding: '{overlay.modal.padding}',
    gap: '{overlay.modal.gap}',
  },
  title: {
    fontSize: '1.075rem',
    fontWeight: '600',
  },
  /*  extend: {
    closedButton: {
      color: '{surface.500}',
      hoverBackground: '{surface.50}',
      activeBackground: '{surface.100}',
    },
  }, */
  colorScheme: {
    light: {
      root: {
        borderColor: '{overlay.modal.border.color}',
      },
    },
  },
  /*  css(options) {
    return `
      .ecom-dialog-mask .ecom-dialog-header .ecom-dialog-header-actions button.ecom-button {
        color: ${options.dt('dialog.closed.button.color')};
        Background: transparent;   
      }

      .ecom-dialog-mask .ecom-dialog-header .ecom-dialog-header-actions button.ecom-button:not(:disabled):hover {
        color: ${options.dt('dialog.closed.button.hover.color')};
        Background: ${options.dt('dialog.closed.button.hover.background')}   
      }
    `;
  }, */
};
