// ورودی و خروجی پنجرهٔ فرمول

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IMathDialogProps {
  initial: string;
  commit: (value: string) => void;
  cancel: () => void;
}
export type TMathDialogError = 'mathLoadError' | 'mathIncomplete';
