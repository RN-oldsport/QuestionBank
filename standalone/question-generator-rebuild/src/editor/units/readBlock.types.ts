// دادهٔ استخراج‌شده از هر واحد بند

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { TDirection, ITextValue } from '../../models/document.types';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IRow {
  from: number;
  to: number;
  dir: TDirection;
  lang: ITextValue['language'] | null;
  source: 'manual' | 'auto' | 'type' | 'inherited';
  type: 'TextUnit' | 'MathUnit' | 'softBreak';
  text: string;
  key: string;
  pending: boolean;
}
