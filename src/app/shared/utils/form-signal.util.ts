import {
  email,
  LogicFn,
  max,
  maxDate,
  maxLength,
  min,
  minDate,
  minLength,
  PathKind,
  pattern,
  required,
  SchemaPath,
  SchemaPathRules,
} from '@angular/forms/signals';

type ValueWithLengthOrSize = { length: number } | { size: number };

const DEFAULT_ERROR_MESSAGES: Record<string, (err: any) => string> = {
  required: () => 'form.error.required'.translate('Este campo es obligatorio.'),
  email: () => 'form.error.email'.translate('Ingresa un correo electrónico válido.'),
  minLength: (err) => {
    const min = err.minLength ?? err.requiredLength ?? '';
    return 'form.error.minLength'.translate({ min }, `Debe tener al menos ${min} caracteres.`);
  },
  maxLength: (err) => {
    const max = err.maxLength ?? err.requiredLength ?? '';
    return 'form.error.maxLength'.translate({ max }, `No puede superar los ${max} caracteres.`);
  },
  min: (err) => {
    const min = err.min ?? '';
    return 'form.error.min'.translate({ min }, `El valor mínimo permitido es ${min}.`);
  },
  max: (err) => {
    const max = err.max ?? '';
    return 'form.error.max'.translate({ max }, `El valor máximo permitido es ${max}.`);
  },
  minDate: (err) => {
    const minDate = err.minDate ?? '';
    return 'form.error.minDate'.translate({ minDate }, `La fecha mínima permitida es ${minDate}.`);
  },
  maxDate: (err) => {
    const maxDate = err.maxDate ?? '';
    return 'form.error.maxDate'.translate({ maxDate }, `La fecha máxima permitida es ${maxDate}.`);
  },
  pattern: () => 'form.error.pattern'.translate('El formato ingresado no es válido.'),
};

export function requiredOnInteraction<TValue, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  messageKeyOrText?: string | LogicFn<TValue, string, TPathKind>,
) {
  required(path, {
    when: ({ state }) => state.touched() || state.dirty(),
    message: (ctx) => {
      if (typeof messageKeyOrText === 'function') return messageKeyOrText(ctx).translate();
      if (typeof messageKeyOrText === 'string') return messageKeyOrText.translate();
      return 'form.error.required'.translate('Este campo es obligatorio.');
    },
  });
}

export function minLengthOnInteraction<TValue extends ValueWithLengthOrSize, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  _minLength: number | LogicFn<TValue, number | undefined, TPathKind>,
  messageKeyOrText?: string | LogicFn<TValue, string, TPathKind>,
) {
  minLength(path, _minLength, {
    when: ({ state }) => state.touched() || state.dirty(),
    message: (ctx) => {
      const minVal = typeof _minLength === 'function' ? (_minLength(ctx) ?? 0) : _minLength;
      if (typeof messageKeyOrText === 'function') return messageKeyOrText(ctx).translate({ min: minVal });
      if (typeof messageKeyOrText === 'string') return messageKeyOrText.translate({ min: minVal });
      return 'form.error.minLength'.translate({ min: minVal }, `Debe tener al menos ${minVal} caracteres.`);
    },
  });
}

export function maxLengthOnInteraction<TValue extends ValueWithLengthOrSize, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  _maxLength: number | LogicFn<TValue, number | undefined, TPathKind>,
  messageKeyOrText?: string | LogicFn<TValue, string, TPathKind>,
) {
  maxLength(path, _maxLength, {
    when: ({ state }) => state.touched() || state.dirty(),
    message: (ctx) => {
      const maxVal = typeof _maxLength === 'function' ? (_maxLength(ctx) ?? 0) : _maxLength;
      if (typeof messageKeyOrText === 'function') return messageKeyOrText(ctx).translate({ max: maxVal });
      if (typeof messageKeyOrText === 'string') return messageKeyOrText.translate({ max: maxVal });
      return 'form.error.maxLength'.translate({ max: maxVal }, `No puede superar los ${maxVal} caracteres.`);
    },
  });
}

export function patternOnInteraction<TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<string, SchemaPathRules.Supported, TPathKind>,
  _pattern: RegExp | LogicFn<string | undefined, RegExp | undefined, TPathKind>,
  messageKeyOrText?: string | LogicFn<string, string, TPathKind>,
) {
  pattern(path, _pattern, {
    when: ({ state }) => state.touched() || state.dirty(),
    message: (ctx) => {
      if (typeof messageKeyOrText === 'function') return messageKeyOrText(ctx).translate();
      if (typeof messageKeyOrText === 'string') return messageKeyOrText.translate();
      return 'form.error.pattern'.translate('El formato ingresado no es válido.');
    },
  });
}

export function maxOnInteraction<TValue extends number | null, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  maxValue: number | LogicFn<TValue, number | undefined, TPathKind>,
  messageKeyOrText?: string | LogicFn<TValue, string, TPathKind>,
) {
  max(path, maxValue, {
    when: ({ state }) => state.touched() || state.dirty(),
    message: (ctx) => {
      const maxVal = typeof maxValue === 'function' ? (maxValue(ctx) ?? 0) : maxValue;
      if (typeof messageKeyOrText === 'function') return messageKeyOrText(ctx).translate({ max: maxVal });
      if (typeof messageKeyOrText === 'string') return messageKeyOrText.translate({ max: maxVal });
      return 'form.error.max'.translate({ max: maxVal }, `El valor máximo permitido es ${maxVal}.`);
    },
  });
}

export function minOnInteraction<TValue extends number | null, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  minValue: number | LogicFn<TValue, number | undefined, TPathKind>,
  messageKeyOrText?: string | LogicFn<TValue, string, TPathKind>,
) {
  min(path, minValue, {
    when: ({ state }) => state.touched() || state.dirty(),
    message: (ctx) => {
      const minVal = typeof minValue === 'function' ? (minValue(ctx) ?? 0) : minValue;
      if (typeof messageKeyOrText === 'function') return messageKeyOrText(ctx).translate({ min: minVal });
      if (typeof messageKeyOrText === 'string') return messageKeyOrText.translate({ min: minVal });
      return 'form.error.min'.translate({ min: minVal }, `El valor mínimo permitido es ${minVal}.`);
    },
  });
}

export function maxDateOnInteraction<TValue extends Date | null, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  maxDateValue: Date | LogicFn<TValue, Date | undefined, TPathKind>,
  messageKeyOrText?: string | LogicFn<TValue, string, TPathKind>,
) {
  maxDate(path, maxDateValue, {
    when: ({ state }) => state.touched() || state.dirty(),
    message: (ctx) => {
      const maxVal = typeof maxDateValue === 'function' ? String(maxDateValue(ctx) ?? '') : String(maxDateValue);
      if (typeof messageKeyOrText === 'function') return messageKeyOrText(ctx).translate({ maxDate: maxVal });
      if (typeof messageKeyOrText === 'string') return messageKeyOrText.translate({ maxDate: maxVal });
      return 'form.error.maxDate'.translate({ maxDate: maxVal }, `La fecha máxima permitida es ${maxVal}.`);
    },
  });
}

export function minDateOnInteraction<TValue extends Date | null, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  minDateValue: Date | LogicFn<TValue, Date | undefined, TPathKind>,
  messageKeyOrText?: string | LogicFn<TValue, string, TPathKind>,
) {
  minDate(path, minDateValue, {
    when: ({ state }) => state.touched() || state.dirty(),
    message: (ctx) => {
      const minVal = typeof minDateValue === 'function' ? String(minDateValue(ctx) ?? '') : String(minDateValue);
      if (typeof messageKeyOrText === 'function') return messageKeyOrText(ctx).translate({ minDate: minVal });
      if (typeof messageKeyOrText === 'string') return messageKeyOrText.translate({ minDate: minVal });
      return 'form.error.minDate'.translate({ minDate: minVal }, `La fecha mínima permitida es ${minVal}.`);
    },
  });
}

export function emailOnInteraction<TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<string, SchemaPathRules.Supported, TPathKind>,
  messageKeyOrText?: string | LogicFn<string, string, TPathKind>,
) {
  email(path, {
    when: ({ state }) => state.touched() || state.dirty(),
    message: (ctx) => {
      if (typeof messageKeyOrText === 'function') return messageKeyOrText(ctx).translate();
      if (typeof messageKeyOrText === 'string') return messageKeyOrText.translate();
      return 'form.error.email'.translate('Ingresa un correo electrónico válido.');
    },
  });
}

export default {
  DEFAULT_ERROR_MESSAGES,
  requiredOnInteraction,
  minLengthOnInteraction,
  maxLengthOnInteraction,
  patternOnInteraction,
  maxOnInteraction,
  minOnInteraction,
  maxDateOnInteraction,
  minDateOnInteraction,
  emailOnInteraction,
};
