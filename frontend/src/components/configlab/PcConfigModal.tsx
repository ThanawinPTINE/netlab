export interface PcConfigModalProps {
  open: boolean;
  pcId: string | null;
  sub: string;
  ip: string;
  mask: string;
  gateway: string;
  err: string;
  fieldErr: { ip: boolean; mask: boolean; gateway: boolean };
  /** The hint panel and the chat both sit under this dialog, so a student who
   *  earned the reveal had to close the dialog to find it — and the answer they
   *  came back with was no longer on screen beside the fields they were typing
   *  into. Everything the terminal shows below itself, this dialog has to show
   *  inside itself. */
  wrong: number;
  hintText: string;
  canReveal: boolean;
  answer: string | null;
  onReveal: () => void;
  onChangeIp: (v: string) => void;
  onChangeMask: (v: string) => void;
  onChangeGateway: (v: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export default function PcConfigModal({
  open,
  pcId,
  sub,
  ip,
  mask,
  gateway,
  err,
  fieldErr,
  wrong,
  hintText,
  canReveal,
  answer,
  onReveal,
  onChangeIp,
  onChangeMask,
  onChangeGateway,
  onCancel,
  onSubmit,
}: PcConfigModalProps) {
  return (
    // No click-to-dismiss: the backdrop is pointer-events:none so the page
    // behind stays usable, and ยกเลิก below is the way out.
    <div className={'pc-modal-backdrop' + (open ? ' show' : '')}>
      <div className="pc-modal" role="dialog" aria-labelledby="pcModalTitle">
        <div className="pc-modal-title" id="pcModalTitle">
          {pcId ? `${pcId} — IP Configuration` : 'IP Configuration'}
        </div>
        <div className="pc-modal-sub">{sub}</div>
        <div className="pc-modal-note">
          กรอกตามค่าที่โจทย์กำหนดไว้ในกล่อง “สิ่งที่ต้องทำตอนนี้”
        </div>
        <label className="pc-field-label" htmlFor="pcIpInput">
          IP Address
        </label>
        <input
          className={'pc-field-input' + (fieldErr.ip ? ' err' : '')}
          id="pcIpInput"
          autoComplete="off"
          spellCheck={false}
          placeholder="xxx.xxx.xxx.xxx"
          value={ip}
          onChange={(e) => onChangeIp(e.target.value)}
        />
        <label className="pc-field-label" htmlFor="pcMaskInput">
          Subnet Mask
        </label>
        <input
          className={'pc-field-input' + (fieldErr.mask ? ' err' : '')}
          id="pcMaskInput"
          autoComplete="off"
          spellCheck={false}
          placeholder="xxx.xxx.xxx.xxx"
          value={mask}
          onChange={(e) => onChangeMask(e.target.value)}
        />
        <label className="pc-field-label" htmlFor="pcGwInput">
          Default Gateway
        </label>
        <input
          className={'pc-field-input' + (fieldErr.gateway ? ' err' : '')}
          id="pcGwInput"
          autoComplete="off"
          spellCheck={false}
          placeholder="xxx.xxx.xxx.xxx"
          value={gateway}
          onChange={(e) => onChangeGateway(e.target.value)}
        />
        <div className="pc-modal-err">{err}</div>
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
          <button className="btn-skip2" onClick={onCancel}>
            ยกเลิก
          </button>
          <button className="btn-check" onClick={onSubmit}>
            บันทึก
          </button>
        </div>
      </div>
    </div>
  );
}
