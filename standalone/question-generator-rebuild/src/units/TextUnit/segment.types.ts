// بازهٔ منطقی یک قطعهٔ متن

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { TDirection, ITextValue } from '../../models/document.types';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface ITextPiece {
  text: string;
  from: number;
  to: number;
  dir: TDirection;
  lang: ITextValue['language'];
  pending: boolean;
}
