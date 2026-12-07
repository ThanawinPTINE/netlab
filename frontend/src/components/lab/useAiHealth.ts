import { useEffect, useState } from 'react';
import { getHealth } from '../../lib/api';

/** Polls /health every 30s (same cadence as the vanilla labs' checkHealth()).
 *
 *  `canUseTutor` is whether *this session* may call /chat at all — the endpoint
 *  requires a token, so a guest is refused with a 401 no matter how healthy the
 *  backend is. Reporting only /health made the pill read "AI พร้อม" in green
 *  while every single request came back 401 and the student saw nothing: the
 *  one indicator they have was telling them the opposite of the truth. */
export function useAiHealth(canUseTutor = true) {
  const [aiOnline, setAiOnline] = useState(false);
  const [aiStatusText, setAiStatusText] = useState('กำลังเชื่อมต่อ...');
  const [modelTag, setModelTag] = useState('Gemini 2.5 Flash');

  useEffect(() => {
    let cancelled = false;
    if (!canUseTutor) {
      // No point polling: the backend being up changes nothing for this user.
      setAiOnline(false);
      setAiStatusText('AI ต้องเข้าสู่ระบบ');
      return;
    }
    async function checkHealth() {
      try {
        const controller = new AbortController();
        const t = window.setTimeout(() => controller.abort(), 5000);
        const d = await getHealth(controller.signal);
        window.clearTimeout(t);
        if (cancelled) return;
        if (!d.model_ready) throw new Error('not ready');
        setAiOnline(true);
        setAiStatusText('AI พร้อม');
        const m = d.model || d.models?.default || '';
        if (m) setModelTag(m.split('/').pop() || '');
      } catch {
        if (!cancelled) {
          setAiOnline(false);
          setAiStatusText('AI ออฟไลน์');
        }
      }
    }
    checkHealth();
    const id = window.setInterval(checkHealth, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [canUseTutor]);

  return { aiOnline, aiStatusText, modelTag };
}
