// درخواست ویرایش فرمول و دادهٔ نمایش آن

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { IUnitValues } from '../../models/document.types';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IFormulaRequest {
  from: number;
  to: number;
  latex: string;
}

export type TMathUnitProps = IUnitValues['MathUnit'];
