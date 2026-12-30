// قرارداد ثبت نوع و نمایش آن

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IUnitDefinition<TValue, TView> {
  type: string;
  creation: 'typing' | 'toolbar';
  commands: readonly string[];
  validate: (input: unknown) => input is TValue;
  edit: (value: TValue, commit: (next: TValue) => void, cancel: () => void) => TView;
  preview: (value: TValue) => TView;
}
