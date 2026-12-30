// Loads MathLive locally and renders a formula without remote fonts or sounds.
// Temporary host text guards against replacing a later formula with a stale field.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import 'mathlive/fonts.css';
import type { MathfieldElement } from 'mathlive';
export async function makeField(value: string, readOnly: boolean): Promise<MathfieldElement> {
  const { MathfieldElement } = await import('mathlive');
  MathfieldElement.fontsDirectory = null;
  MathfieldElement.soundsDirectory = null;
  const el = new MathfieldElement();
  el.mathVirtualKeyboardPolicy = 'manual';
  el.readOnly = readOnly;
  el.inert = readOnly;
  el.tabIndex = readOnly ? -1 : 0;
  el.dir = 'ltr';
  el.value = value;
  return el;
}
export function renderFormula(host: HTMLElement, value: string) {
  host.dir = 'ltr';
  host.textContent = value;
  void makeField(value, true)
    .then((el) => {
      if (host.textContent === value) host.replaceChildren(el);
    })
    .catch(() => {
      host.textContent = value;
    });
}
