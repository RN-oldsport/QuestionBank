// نوع‌های متن و فرمول را به ابزار و پیش‌نمایش وصل می‌کند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { ReactNode } from 'react';
import { registry } from '../editor/units/registry';
import type { ITextValue, IUnitValues } from '../models/document.types';
import { TextUnit } from './TextUnit/TextUnit';
import { MathDialog } from './MathUnit/components/MathDialog/MathDialog';
import { MathUnit } from './MathUnit/MathUnit';
import { validFormula } from './MathUnit/validate';
export const units = registry<ReactNode>();
export const math = units.register<IUnitValues['MathUnit']>({
  type: 'MathUnit',
  creation: 'toolbar',
  commands: ['formula'],
  validate: (v): v is IUnitValues['MathUnit'] =>
    !!v && typeof v === 'object' && 'latex' in v && validFormula(v.latex),
  edit: (value, commit, cancel) => (
    <MathDialog initial={value.latex} commit={(latex) => commit({ latex })} cancel={cancel} />
  ),
  preview: (v) => <MathUnit latex={v.latex} />,
});
units.register<ITextValue>({
  type: 'TextUnit',
  creation: 'typing',
  commands: ['format', 'direction'],
  validate: (v): v is ITextValue => !!v && typeof v === 'object' && 'runs' in v && Array.isArray(v.runs),
  edit: () => null,
  preview: (v) => <TextUnit value={v} />,
});
