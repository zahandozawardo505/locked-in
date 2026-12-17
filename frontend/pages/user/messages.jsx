import { useEffect, useRef, useState } from 'react';
import '../../css/pages/coaching.css';
import useDemoSession from '../../hooks/useDemoSession.js';
import DemoAccountGate from '../../components/DemoAccountGate.jsx';
import { listThreads, openThread, sendMessage, threadMessages } from '../../js/api/coaching.js';
import { ALLOWED_ATTACHMENTS, attachmentError, formatBytes } from '../../js/pages/coaching-helpers.js';

const POLL_MS = 5000;
const initials = (name = '') => name.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
const timeOf = (iso) => new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

function Inbox({ session }) {
  const [threads, setThreads] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [thread, setThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const feedRef = useRef(null);
  const fileRef = useRef(null);
  const lastIdRef = useRef(0);

  const refreshThreads = () => listThreads().then((data) => { setThreads(data.threads); setContacts(data.contacts); return data; });

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('with');
    refreshThreads().then(async (data) => {
      if (wanted) {
        const existing = data.threads.find((item) => item.with.id === wanted);
        if (existing) setActiveId(existing.id);
        else {
          try {
            const created = await openThread(wanted);
            await refreshThreads();
            setActiveId(created.id);
          } catch (err) { setError(err.detail); }
        }
      } else if (data.threads[0] && window.matchMedia('(min-width: 768px)').matches) setActiveId(data.threads[0].id);
    }).catch((err) => setError(err.detail)).finally(() => setLoaded(true));
    const timer = setInterval(() => { if (!document.hidden) refreshThreads().catch(() => {}); }, POLL_MS * 3);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!activeId) return undefined;
    let stopped = false;
    lastIdRef.current = 0;
    setMessages([]);
    const pull = async () => {
      try {
        const data = await threadMessages(activeId, lastIdRef.current);
        if (stopped) return;
        setThread(data.thread);
        if (data.messages.length) {
          lastIdRef.current = data.messages[data.messages.length - 1].id;
          setMessages((current) => [...current, ...data.messages.filter((m) => !current.some((c) => c.id === m.id))]);
          setThreads((current) => current.map((item) => (item.id === activeId ? { ...item, unread: 0 } : item)));
        }
      } catch (err) { if (!stopped) setError(err.detail); }
    };
    pull();
    const timer = setInterval(() => { if (!document.hidden) pull(); }, POLL_MS);
    return () => { stopped = true; clearInterval(timer); };
  }, [activeId]);

  useEffect(() => { feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight }); }, [messages.length]);

  async function startWith(contact) {
    try {
      const created = await openThread(contact.id);
      await refreshThreads();
      setActiveId(created.id);
    } catch (err) { setError(err.detail); }
  }

  function pickFile(event) {
    const picked = event.target.files?.[0] || null;
    const problem = attachmentError(picked);
    setError(problem);
    setFile(problem ? null : picked);
    if (problem) event.target.value = '';
  }

  async function handleSend(event) {
    event.preventDefault();
    if (sending || (!text.trim() && !file)) return;
    setSending(true);
    setError('');
    try {
      const message = await sendMessage(activeId, text.trim(), file);
      lastIdRef.current = Math.max(lastIdRef.current, message.id);
      setMessages((current) => [...current, message]);
      setText('');
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      refreshThreads().catch(() => {});
    } catch (err) {
      setError(err.errors?.attachment?.[0] || err.errors?.attachment || err.detail);
    } finally {
      setSending(false);
    }
  }

  const newContacts = contacts.filter((contact) => !threads.some((item) => item.with.id === contact.id));
  if (loaded && !threads.length && !newContacts.length) {
    return (
      <div className="coach-panel coach-empty">
        {session.role === 'professional'
          ? <p className="mb-0">Members who request or join one of your plans can message you here. Publish plans in the <a href="/professionals/dashboard">Pro Portal</a>.</p>
          : <><p className="mb-3">You can message a coach or nutritionist after you subscribe to one of their plans.</p><a className="btn-li-primary" href="/coaches">Browse coaches</a></>}
        {error && <p className="text-danger small mt-3 mb-0" role="alert">{error}</p>}
      </div>
    );
  }

  return (
    <div className="msg-shell">
      <aside className="msg-list" aria-label="Conversations">
        <div className="msg-list-heading">Conversations</div>
        {threads.map((item) => (
          <button type="button" key={item.id} className={`msg-thread${item.id === activeId ? ' active' : ''}`} onClick={() => setActiveId(item.id)} aria-current={item.id === activeId ? 'true' : undefined}>
            <span className="coach-avatar sm" aria-hidden="true">{initials(item.with.fullName)}</span>
            <span className="d-grid">
              <span className="msg-thread-name">{item.with.fullName}</span>
              <span className="msg-thread-last">{item.last ? (item.last.attachment && !item.last.text ? `File: ${item.last.attachment.name}` : item.last.text) : 'No messages yet'}</span>
            </span>
            {item.unread > 0 && <span className="msg-unread" aria-label={`${item.unread} unread`}>{item.unread}</span>}
          </button>
        ))}
        {newContacts.length > 0 && <div className="msg-list-heading">Start a conversation</div>}
        {newContacts.map((contact) => (
          <button type="button" key={contact.id} className="msg-thread" onClick={() => startWith(contact)}>
            <span className="coach-avatar sm" aria-hidden="true">{initials(contact.fullName)}</span>
            <span className="msg-thread-name">{contact.fullName}</span>
            <i className="bi bi-plus-lg ms-auto" aria-hidden="true" />
          </button>
        ))}
      </aside>
      <section className="msg-convo" aria-label="Conversation">
        {!activeId || !thread ? <div className="coach-empty my-auto">{error ? <span className="text-danger" role="alert">{error}</span> : 'Choose a conversation'}</div> : <>
          <header className="msg-convo-head">
            <span className="coach-avatar sm" aria-hidden="true">{initials(thread.with.fullName)}</span>
            <div><div className="msg-thread-name">{thread.with.fullName}</div><div className="coach-meta">{thread.with.role === 'professional' ? 'Your professional' : 'Your client'}</div></div>
          </header>
          <div className="msg-feed" ref={feedRef} aria-live="polite">
            {messages.length === 0 && <p className="coach-meta text-center my-auto">Say hello. Messages and files stay between the two of you.</p>}
            {messages.map((message) => (
              <div key={message.id} className={`msg-bubble${message.mine ? ' mine' : ''}`}>
                {message.text}
                {message.attachment && (
                  <a className="msg-file" href={message.attachment.url} download={message.attachment.name}>
                    <i className={`bi ${message.attachment.name.toLowerCase().endsWith('.pdf') ? 'bi-file-earmark-pdf' : 'bi-file-earmark-image'}`} aria-hidden="true" />
                    <span className="text-truncate">{message.attachment.name}</span>
                    <span className="coach-meta ms-auto">{formatBytes(message.attachment.size)}</span>
                  </a>
                )}
                <time dateTime={message.createdAt}>{timeOf(message.createdAt)}{message.mine && message.read ? ' · Seen' : ''}</time>
              </div>
            ))}
          </div>
          {thread.canWrite ? <>
            {file && <div className="msg-picked"><i className="bi bi-paperclip" aria-hidden="true" />{file.name} · {formatBytes(file.size)}<button type="button" className="btn-li-ghost btn-sm" onClick={() => { setFile(null); fileRef.current.value = ''; }}>Remove</button></div>}
            {error && <div className="msg-picked text-danger" role="alert">{error}</div>}
            <form className="msg-compose" onSubmit={handleSend}>
              <input ref={fileRef} type="file" id="msg-file" className="d-none" accept={ALLOWED_ATTACHMENTS.join(',')} onChange={pickFile} />
              <label htmlFor="msg-file" className="btn-li-ghost mb-0" title="Attach a PDF or image (max 5 MB)" aria-label="Attach a file"><i className="bi bi-paperclip" aria-hidden="true" /></label>
              <label htmlFor="msg-text" className="visually-hidden">Message</label>
              <textarea id="msg-text" className="form-control-li" rows={1} maxLength={2000} value={text} placeholder="Write a message" onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) handleSend(e); }} />
              <button type="submit" className="btn-li-primary" disabled={sending || (!text.trim() && !file)} aria-label="Send"><i className="bi bi-send" aria-hidden="true" /></button>
            </form>
          </> : <p className="coach-meta text-center p-3 mb-0 border-top">This coaching relationship has ended, so the chat is read-only.</p>}
        </>}
      </section>
    </div>
  );
}

export default function Messages() {
  const session = useDemoSession();
  return (
    <DemoAccountGate session={session}>
      <main className="container coach-page">
        <h1 className="h3 mb-1">Messages</h1>
        <p className="coach-muted mb-4">Private chat between members and their coach or nutritionist. Send PDFs and images up to 5 MB.</p>
        {session && <Inbox session={session} />}
      </main>
    </DemoAccountGate>
  );
}
