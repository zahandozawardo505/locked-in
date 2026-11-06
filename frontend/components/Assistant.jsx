import { useEffect, useRef, useState } from 'react';
import useDemoSession from '../hooks/useDemoSession.js';
import { api } from '../js/api/client.js';
import { readSession, refreshFromServer, updateCachedAssistant } from '../js/api/sync.js';

// Chat panel for the AI companion. The server decides what the companion says
// and does (backend/apps/ai_assistant). This panel only:
//   • sends messages to POST /api/assistant/chat/,
//   • shows proposed data changes with Confirm / Cancel,
//   • reloads cached data and opens pages when the server asks it to.
// The animated bot can listen for `locked-in:assistant-reply` (detail: {text, emotion})
// and `locked-in:assistant-thinking` (detail: boolean) instead of changing this file.

const CHAT_KEY = 'locked-in:assistant-chat';
const emit = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));

function loadChat() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CHAT_KEY) || 'null');
    return saved && Array.isArray(saved.messages) ? saved : { conversationId: null, messages: [], open: false };
  } catch {
    return { conversationId: null, messages: [], open: false };
  }
}

function saveChat(chat) {
  try { sessionStorage.setItem(CHAT_KEY, JSON.stringify({ ...chat, messages: chat.messages.slice(-40) })); } catch { /* not kept */ }
}

const statusText = {
  done: 'Done',
  needs_confirmation: 'Waiting for your OK',
  needs_permission: 'Needs permission',
  rejected: 'Cancelled',
  failed: 'Could not do this',
};

export default function Assistant() {
  const session = useDemoSession();
  const [chat, setChat] = useState(loadChat);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState(() => readSession()?.assistant || null);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const open = chat.open;

  const update = (next) => setChat((current) => {
    const value = typeof next === 'function' ? next(current) : { ...current, ...next };
    saveChat(value);
    return value;
  });

  useEffect(() => {
    const show = () => update({ open: true });
    window.addEventListener('locked-in:open-assistant', show);
    return () => window.removeEventListener('locked-in:open-assistant', show);
  }, []);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => { logRef.current?.scrollTo(0, logRef.current.scrollHeight); }, [chat.messages, open]);
  useEffect(() => { setSettings(readSession()?.assistant || null); }, [session?.profileId]);
  useEffect(() => { if (!session) update({ conversationId: null, messages: [] }); }, [session?.profileId]);

  const addMessage = (message) => update((current) => ({ ...current, messages: [...current.messages, message] }));
  const replaceAction = (action) => update((current) => ({
    ...current,
    messages: current.messages.map((message) => ({
      ...message, actions: message.actions?.map((item) => (item.id === action.id ? action : item)),
    })),
  }));

  async function afterServerChanges(refresh, navigate) {
    if (refresh?.length) {
      try { await refreshFromServer(); } catch { /* the next page load refreshes */ }
    }
    if (navigate) {
      const target = new URL(navigate, window.location.origin);
      if (target.pathname !== window.location.pathname) {
        window.location.assign(navigate);
      } else {
        // Same page: switch section, then reload so the page reads the fresh data.
        if (target.hash !== window.location.hash) window.location.hash = target.hash;
        if (refresh?.length) window.location.reload();
      }
    } else if (refresh?.length && ['/profile', '/tracker', '/exercises'].some((path) => window.location.pathname.startsWith(path))) {
      // These pages read the cache once when they load.
      window.location.reload();
    }
  }

  async function send(event) {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    addMessage({ role: 'user', text });
    setBusy(true);
    emit('locked-in:assistant-thinking', true);
    try {
      const result = await api('/assistant/chat/', {
        method: 'POST',
        body: { message: text, conversationId: chat.conversationId, page: window.location.pathname + window.location.hash },
      });
      update((current) => ({
        ...current,
        conversationId: result.conversationId,
        messages: [...current.messages, { role: 'assistant', text: result.reply.text, actions: result.actions }],
      }));
      emit('locked-in:assistant-reply', { text: result.reply.text, emotion: result.reply.emotion });
      await afterServerChanges(result.refresh, result.navigate);
    } catch (error) {
      addMessage({ role: 'error', text: error.detail });
    } finally {
      setBusy(false);
      emit('locked-in:assistant-thinking', false);
    }
  }

  async function resolve(action, confirm) {
    setBusy(true);
    try {
      if (confirm && action.status === 'needs_permission') await saveSettings({ canEditData: true });
      const result = await api(`/assistant/actions/${action.id}/${confirm ? 'confirm' : 'reject'}/`, { method: 'POST' });
      replaceAction(result.action);
      await afterServerChanges(result.refresh, null);
    } catch (error) {
      addMessage({ role: 'error', text: error.detail });
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings(changes) {
    const next = await api('/assistant/settings/', { method: 'PATCH', body: changes });
    setSettings(next);
    updateCachedAssistant(next);
    return next;
  }

  const toggle = (key) => saveSettings({ [key]: !settings?.[key] }).catch((error) => addMessage({ role: 'error', text: error.detail }));

  return (
    <>
      <button className="assistant-launch btn btn-success" type="button" aria-label="Open AI Assistant" aria-expanded={open} aria-controls="site-assistant" onClick={() => update({ open: !open })}><i className="bi bi-robot" aria-hidden="true" /></button>
      {open && <section className="assistant-panel card" id="site-assistant" aria-label="AI Assistant">
        <div className="card-header d-flex align-items-center justify-content-between gap-2">
          <strong>Locked-In Companion</strong>
          <span className="d-flex gap-1">
            {session && <button className="btn btn-sm btn-link text-body-secondary" type="button" aria-label="Assistant permissions" aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}><i className="bi bi-sliders" aria-hidden="true" /></button>}
            <button className="btn-close" type="button" aria-label="Close assistant" onClick={() => update({ open: false })} />
          </span>
        </div>
        {showSettings && settings && <div className="card-body border-bottom small">
          <p className="fw-semibold mb-2">What may the companion do?</p>
          {[
            ['canReadData', 'Use my goals, weight, meals and workouts to answer'],
            ['canEditData', 'Log weight, meals and goal progress for me'],
            ['confirmChanges', 'Ask me before saving any change'],
            ['allowTrainingUse', 'Let my anonymised chats help improve the model'],
          ].map(([key, label]) => <div className="form-check form-switch" key={key}>
            <input className="form-check-input" type="checkbox" role="switch" id={`assistant-${key}`} checked={Boolean(settings[key])} onChange={() => toggle(key)} />
            <label className="form-check-label" htmlFor={`assistant-${key}`}>{label}</label>
          </div>)}
        </div>}
        <div className="assistant-messages card-body" role="log" aria-live="polite" ref={logRef}>
          {!session ? <p className="small mb-0"><a href="/login">Log in</a> to chat with your companion. It can read and update your tracker when you allow it.</p>
            : !chat.messages.length && <p className="text-body-secondary small">Try “I lost 2 kg”, “I weigh 78 kg”, “show my progress” or “take me to the tracker”. The real AI model is still being built.</p>}
          {session && chat.messages.map((message, index) => <div className={`assistant-message ${message.role}`} key={index}>
            <p className={`mb-1${message.role === 'error' ? ' text-danger' : ''}`}><strong>{message.role === 'user' ? 'You' : message.role === 'error' ? 'Problem' : 'Companion'}: </strong>{message.text}</p>
            {message.actions?.map((action) => <div className="assistant-action border rounded p-2 mb-2 small" key={action.id}>
              <div className="d-flex justify-content-between gap-2"><span>{action.summary}</span><span className="text-body-secondary text-nowrap">{statusText[action.status] || action.status}</span></div>
              {action.error && <div className="text-danger">{action.error}</div>}
              {['needs_confirmation', 'needs_permission'].includes(action.status) && <div className="d-flex gap-2 mt-2">
                <button className="btn btn-sm btn-primary" type="button" disabled={busy} onClick={() => resolve(action, true)}>{action.status === 'needs_permission' ? 'Allow and save' : 'Confirm'}</button>
                <button className="btn btn-sm btn-outline-secondary" type="button" disabled={busy} onClick={() => resolve(action, false)}>Cancel</button>
              </div>}
            </div>)}
          </div>)}
          {busy && <p className="small text-body-secondary mb-0" role="status">Companion is thinking…</p>}
        </div>
        {session && <form className="card-footer d-flex gap-2" onSubmit={send}><input className="form-control" ref={inputRef} aria-label="Chat message" value={input} maxLength={1000} onChange={(event) => setInput(event.target.value)} disabled={busy} /><button className="btn btn-success" type="submit" disabled={busy || !input.trim()}>Send</button></form>}
      </section>}
    </>
  );
}
