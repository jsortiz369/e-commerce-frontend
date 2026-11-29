import {
  LogicFn,
  maxLength,
  minLength,
  PathKind,
  required,
  SchemaPath,
  SchemaPathRules,
  pattern,
  max,
  min,
  maxDate,
  minDate,
  email,
} from '@angular/forms/signals';

type ValueWithLengthOrSize = { length: number } | { size: number };

const DEFAULT_ERROR_MESSAGES: Record<string, (err: any) => string> = {
  required: () => 'Este campo es obligatorio.',
  email: () => 'Ingresa un correo electrónico válido.',
  minLength: (err) => `Debe tener al menos ${err.minLength ?? err.requiredLength} caracteres.`,
  maxLength: (err) => `No puede superar los ${err.maxLength ?? err.requiredLength} caracteres.`,
  min: (err) => `El valor mínimo permitido es ${err.min}.`,
  max: (err) => `El valor máximo permitido es ${err.max}.`,
  pattern: () => 'El formato ingresado no es válido.',
};

export function requiredOnInteraction<TValue, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  message?: string,
) {
  required(path, {
    when: ({ state }) => state.touched() || state.dirty(),
    error: {
      kind: 'required',
      message: message ?? 'Este campo es obligatorio.',
    },
  });
}

export function minLengthOnInteraction<TValue extends ValueWithLengthOrSize, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  _minLength: number | LogicFn<TValue, number | undefined, TPathKind>,
  message?: string,
) {
  minLength(path, _minLength, {
    when: ({ state }) => state.touched() || state.dirty(),
    error: {
      kind: 'minLength',
      message: message ?? `Debe tener al menos ${_minLength} caracteres.`,
    },
  });
}

export function maxLengthOnInteraction<TValue extends ValueWithLengthOrSize, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  _maxLength: number | LogicFn<TValue, number | undefined, TPathKind>,
  message?: string,
) {
  maxLength(path, _maxLength, {
    when: ({ state }) => state.touched() || state.dirty(),
    error: {
      kind: 'maxLength',
      message: message ?? `No puede superar los ${_maxLength} caracteres.`,
    },
  });
}

export function patternOnInteraction<TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<string, SchemaPathRules.Supported, TPathKind>,
  _pattern: RegExp | LogicFn<string | undefined, RegExp | undefined, TPathKind>,
  message?: string,
) {
  pattern(path, _pattern, {
    when: ({ state }) => state.touched() || state.dirty(),
    error: {
      kind: 'pattern',
      message: message ?? 'El formato ingresado no es válido.',
    },
  });
}

export function maxOnInteraction<TValue extends number | null, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  maxValue: number | LogicFn<TValue, number | undefined, TPathKind>,
  message?: string,
) {
  max(path, maxValue, {
    when: ({ state }) => state.touched() || state.dirty(),
    error: {
      kind: 'max',
      message: message ?? `El valor máximo permitido es ${maxValue}.`,
    },
  });
}

export function minOnInteraction<TValue extends number | null, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  minValue: number | LogicFn<TValue, number | undefined, TPathKind>,
  message?: string,
) {
  min(path, minValue, {
    when: ({ state }) => state.touched() || state.dirty(),
    error: {
      kind: 'min',
      message: message ?? `El valor mínimo permitido es ${minValue}.`,
    },
  });
}

export function maxDateOnInteraction<TValue extends Date | null, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  maxDateValue: Date | LogicFn<TValue, Date | undefined, TPathKind>,
  message?: string,
) {
  maxDate(path, maxDateValue, {
    when: ({ state }) => state.touched() || state.dirty(),
    error: {
      kind: 'maxDate',
      message: message ?? `La fecha máxima permitida es ${maxDateValue}.`,
    },
  });
}

export function minDateOnInteraction<TValue extends Date | null, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  minDateValue: Date | LogicFn<TValue, Date | undefined, TPathKind>,
  message?: string,
) {
  minDate(path, minDateValue, {
    when: ({ state }) => state.touched() || state.dirty(),
    error: {
      kind: 'minDate',
      message: message ?? `La fecha miníma permitida es ${minDateValue}.`,
    },
  });
}

export function emailOnInteraction<TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<string, SchemaPathRules.Supported, TPathKind>,
  message?: string,
) {
  email(path, {
    when: ({ state }) => state.touched() || state.dirty(),
    error: {
      kind: 'email',
      message: message ?? 'Ingresa un correo electrónico válido.',
    },
  });
}

export default { DEFAULT_ERROR_MESSAGES, requiredOnInteraction, minLengthOnInteraction, maxLengthOnInteraction, patternOnInteraction };
