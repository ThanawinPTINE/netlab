import { forwardRef, useEffect, useRef } from 'react';
import type { TermLine } from './Terminal';

export interface PcCmdModalProps {
  open: boolean;
  pcId: string | null;
  sub: string;
  screen: TermLine[];
  /** Same reason as PcConfigModal: the hint panel and the chat are both behind
   *  this dialog, so the reveal has to live in here. */
  wrong: number;
  hintText: string;
  canReveal: boolean;
  answer: string | null;
  onReveal: () => void;
  onClose: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

const PcCmdModal = forwardRef<HTMLInputElement, PcCmdModalProps>(function PcCmdModal(
  { open, pcId, sub, screen, wrong, hintText, canReveal, answer, onReveal, onClose, onKeyDown },
  ref,
) {
  const screenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = screenRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [screen]);

  return (
    // No click-to-dismiss — see PcConfigModal. ปิด below is the way out.
    <div className={'pc-modal-backdrop' + (open ? ' show' : '')}>
      <div className="pc-modal pc-cmd-modal" role="dialog" aria-labelledby="pcCmdTitle">
        <div className="pc-modal-title" id="pcCmdTitle">
          {pcId ? `${pcId} — Command Prompt` : 'Command Prompt'}
        </div>
        <div className="pc-modal-sub">{sub}</div>
        <div className="pc-cmd-screen" ref={screenRef}>
          {screen.length === 0 ? (
            'Microsoft Windows [Version 10.0.19045.3803]\n(c) Microsoft Corporation. All rights reserved.\n'
          ) : (
            screen.map((l, i) => (
              <span key={i} className={l.cls}>
                {l.text + '\n'}
              </span>
            ))
          )}
        </div>
        <div className="pc-cmd-inputrow">
          <span className="pc-cmd-prompt">{'C:\\Users\\Student>'}</span>
          <input ref={ref} className="pc-cmd-input" autoComplete="off" spellCheck={false} onKeyDown={onKeyDown} />
        </div>
        {wrong > 0 && (
          <div className="pc-modal-hint">
            <div className="pc-modal-hint-title">Hint (ผิด {wrong} ครั้ง)</div>
            <div className="pc-modal-hint-text">{hintText}</div>
            {answer ? (
              <div className="pc-modal-answer">{answer}</div>
            ) : canReveal ? (
              <button className="pc-modal-answer-btn" type="button" onClick={onReveal}>
                แสดงเฉลย
              </button>
            ) : null}
          </div>
        )}
        <div className="pc-modal-actions">
          <button className="btn-skip2" onClick={onClose}>
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
});

export default PcCmdModal;
