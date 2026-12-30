// ویرایش موقت فرمول تا زمان تأیید کاربر
/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useContext, useEffect, useRef, useState } from 'react';
import type { MathfieldElement } from 'mathlive';
import { makeField } from '../../field';
import { validFormula } from '../../validate';
import { messagesContext } from '../../../../i18n/messages';
import { SYMBOLS } from './MathDialog.constants';
import type { IMathDialogProps, TMathDialogError } from './MathDialog.types';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function MathDialog({ initial, commit, cancel }: IMathDialogProps) {
  /**
   * States
   * __________________________________________________________________________________________________________________________
   */
  const [error, setError] = useState<TMathDialogError | null>(null);
  /**
   * Custom Hooks
   * __________________________________________________________________________________________________________________________
   */
  const messages = useContext(messagesContext);
  const modal = useRef<HTMLDialogElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const input = useRef<MathfieldElement | null>(null);
  /**
   * Methods
   * __________________________________________________________________________________________________________________________
   */
  function save() {
    const latex = input.current?.value.trim();
    if (!validFormula(latex) || input.current?.errors.length) {
      setError('mathIncomplete');
      return;
    }
    commit(latex);
  }
  /**
   * Effects
   * __________________________________________________________________________________________________________________________
   */
  useEffect(() => {
    let active = true;
    const dialog = modal.current;
    dialog?.showModal();
    void makeField(initial, false)
      .then((el) => {
        if (!active) return;
        input.current = el;
        el.setAttribute('aria-label', host.current?.dataset.label ?? '');
        host.current?.replaceChildren(el);
        el.menuItems = [];
        if (dialog) window.mathVirtualKeyboard.container = dialog;
        el.focus();
      })
      .catch(() => {
        if (active) setError('mathLoadError');
      });
    return () => {
      active = false;
      if (input.current && window.mathVirtualKeyboard.container === dialog) {
        window.mathVirtualKeyboard.hide();
        window.mathVirtualKeyboard.container = document.body;
      }
      dialog?.close();
      input.current = null;
    };
  }, [initial]);
  useEffect(() => {
    input.current?.setAttribute('aria-label', messages.mathInput);
  }, [messages]);
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <dialog
      className="qg-modal"
      aria-label={messages.mathDialog}
      ref={modal}
      onCancel={cancel}
      onKeyDownCapture={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          cancel();
        }
      }}
    >
      <h3>{messages.mathDialog}</h3>
      <div dir="ltr" className="qg-buttons">
        {SYMBOLS.map(([label, tex]) => (
          <button
            type="button"
            key={label}
            onClick={() => {
              input.current?.insert(tex);
              input.current?.focus();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div dir="ltr" ref={host} data-label={messages.mathInput} />
      {error && <p role="alert">{messages[error]}</p>}
      <div className="qg-buttons">
        <button type="button" className="primary" onClick={save}>
          {messages.mathSave}
        </button>
        <button type="button" onClick={cancel}>
          {messages.cancel}
        </button>
      </div>
    </dialog>
  );
}
