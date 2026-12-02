import { DataTableDesignTokens } from '@primeuix/themes/types/datatable';

export const _DATATABLE: DataTableDesignTokens = {
  root: {
    borderColor: '{content.border.color}',
    transitionDuration: '{transition.duration}',
  },
  header: {
    borderWidth: '1px',
  },
  headerCell: {
    padding: '0.375rem 0.75rem',
    sm: {
      padding: '0.25rem 0.5rem',
    },
    lg: {
      padding: '0.625rem 1rem',
    },
    gap: '0.5rem',
    focusRing: {
      width: '{focus.ring.width}',
      style: '{focus.ring.style}',
      color: '{focus.ring.color}',
      offset: '-1px',
      shadow: '{focus.ring.shadow}',
    },
  },
  footer: {
    sm: {
      padding: '5px',
    },
  },
  paginatorBottom: {
    borderColor: '{content.border.color} ',
  },
  filter: {
    constraint: {
      focusBackground: '{list.option.focus.background}',
      selectedBackground: '{list.option.selected.background}',
      selectedFocusBackground: '{list.option.selected.focus.background}',
      color: '{list.option.color}',
      focusColor: '{list.option.focus.color}',
      selectedColor: '{list.option.selected.color}',
      selectedFocusColor: '{list.option.selected.focus.color}',
      separator: {
        borderColor: '{content.border.color}',
      },
      padding: '{list.option.padding}',
      borderRadius: '{list.option.border.radius}',
    },
  },
  colorScheme: {
    light: {
      header: {
        background: '{content.background}',
        borderColor: '{datatable.border.color}',
        color: '{content.color}',
      },
      headerCell: {
        background: '{primary.100}',
        hoverBackground: '{primary.200}',
        selectedBackground: '{primary.500}',
        borderColor: '{datatable.border.color}',
        color: '{primary.800}',
        hoverColor: '{primary.800}',
        selectedColor: '{primary.contrast.color}',
      },
    },
    dark: {
      headerCell: {
        background: '{primary.950}',
        color: '{primary.100}',
        hoverBackground: '{primary.900}',
        hoverColor: '{primary.100}',
      },
    },
  },
  css(options) {
    return `
      .ecom-datatable table {
        table-layout: fixed;
      }

      .ecom-datatable table thead tr>th {
        text-transform: uppercase;
        font-size: ${options.dt('form.field.sm.font.size')}
      }

      .ecom-datatable .ecom-paginator .ecom-paginator-current {
        font-size: ${options.dt('form.field.sm.font.size')}
      }

      .ecom-datatable .ecom-paginator .ecom-select .ecom-select-label {
        padding: ${options.dt('select.sm.padding.y')}  ${options.dt('select.sm.padding.x')};
      }

      .ecom-datatable.ecom-datatable-gridlines .ecom-datatable-paginator-bottom {
        border-radius: 0
      }

      .ecom-datatable[paginatorposition="bottom"]:not(:has(> .ecom-datatable-header)) .ecom-datatable-table-container,
      .ecom-datatable:not(:has(> .ecom-datatable-header)) .ecom-datatable-table-container,
      .ecom-datatable .ecom-datatable-header {
        border-top-left-radius: ${options.dt('content.border.radius')};
        border-top-right-radius: ${options.dt('content.border.radius')};
      }

      .ecom-datatable[paginatorposition="bottom"] .ecom-paginator {
        border-bottom-left-radius: ${options.dt('content.border.radius')};
        border-bottom-right-radius: ${options.dt('content.border.radius')};
      }

      .ecom-datatable[paginatorposition="top"] .ecom-paginator {
        border-bottom-left-radius: 0;
        border-bottom-right-radius: 0;    
      }

      .ecom-datatable-filter-constraint {
        font-size: ${options.dt('form.field.sm.font.size')}
      }
    `;
  },
};
