// نوع‌های سند تألیف مستقل از موتور ویرایش و فرمول.

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export type TDirection = 'ltr' | 'rtl';
export type TSetting = TDirection | 'inherit' | 'auto';
export type TAlign = 'left' | 'right' | 'center' | 'justify' | 'inherit';
export interface ILayout {
  direction: TSetting;
  alignment: TAlign;
}
export interface IFormat {
  font?: string;
  size?: number;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  script?: 'sub' | 'super';
}
export interface ITextValue {
  language: 'fa' | 'ar' | 'en' | 'und';
  direction: TSetting;
  runs: readonly { text: string; format: IFormat }[];
}
export interface IUnitValues {
  TextUnit: ITextValue;
  MathUnit: { latex: string };
}
export type TUnit = { [K in keyof IUnitValues]: { type: K; value: IUnitValues[K] } }[keyof IUnitValues];
export interface IParagraph extends ILayout {
  style: 'paragraph' | 'heading' | 'subtitle' | 'bullet' | 'ordered';
  units: readonly (TUnit | { type: 'softBreak' })[];
}
export type TQuestionType = 'descriptive' | 'multipleChoice';
export type TChoiceLayout = 'vertical' | 'horizontal';
export type TChoiceLabeling = 'persianDigits' | 'abjad' | 'latinLower' | 'latinUpper' | 'digits';
export interface IChoiceContent extends ILayout {
  paragraphs: readonly IParagraph[];
}
export interface IChoice {
  id: string;
  content: IChoiceContent;
}
export interface IChoiceGroup {
  layout: TChoiceLayout;
  labeling: TChoiceLabeling;
  items: readonly IChoice[];
}
export interface IAuthoringDocument {
  page: ILayout;
  content: ILayout & { paragraphs: readonly IParagraph[] };
  questionType?: TQuestionType;
  choices?: IChoiceGroup;
}
