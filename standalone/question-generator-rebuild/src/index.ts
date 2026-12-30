// ورودی عمومی بسته برای فرم میزبان و قراردادهای قابل استفادهٔ آن.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import './App/App.styles.css';

/**
 * Exports
 * __________________________________________________________________________________________________________________________
 */
export { QuestionGenerator } from './components/QuestionGenerator/QuestionGenerator';
export { QuestionPreviewer } from './components/QuestionPreviewer/QuestionPreviewer';
export type { TLocale } from './i18n/i18n.types';
export type * from './models/document.types';
// نام‌های قبلی ورودی عمومی برای سازگاری میزبان حفظ می‌شوند.
export type {
  TDirection as Direction,
  TSetting as Setting,
  TAlign as Align,
  ILayout as Layout,
  IFormat as Format,
  ITextValue as TextValue,
  IUnitValues as UnitValues,
  TUnit as Unit,
  IParagraph as Paragraph,
  IAuthoringDocument as AuthoringDocument,
} from './models/document.types';
export type {
  IQuestionGeneratorProps,
  IQuestionGeneratorProps as GeneratorProps,
} from './components/QuestionGenerator/QuestionGenerator.types';
export type {
  IQuestionPreviewerProps,
  IQuestionPreviewerProps as PreviewProps,
} from './components/QuestionPreviewer/QuestionPreviewer.types';
