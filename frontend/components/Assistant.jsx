import { useEffect, useRef, useState } from 'react';

export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const inputRef = useRef(null);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('locked-in:open-assistant', show);
    return () => window.removeEventListener('locked-in:open-assistant', show);
  }, []);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  function send(event) {
    event.preventDefault();
    if (!input.trim()) return;
    setMessages([...messages, { type: 'user', text: input.trim() }, { type: 'assistant', text: 'This is a frontend demo. AI assistance is not connected yet.' }]);
    setInput('');
  }
  return (
    <>
      <button className="assistant-launch btn btn-success" type="button" aria-label="Open AI Assistant" aria-expanded={open} aria-controls="site-assistant" onClick={() => setOpen(!open)}><i className="bi bi-robot" aria-hidden="true" /></button>
      {open && <section className="assistant-panel card" id="site-assistant" aria-label="AI Assistant">
        <div className="card-header d-flex align-items-center justify-content-between"><strong>AI Assistant · Demo</strong><button className="btn-close" type="button" aria-label="Close assistant" onClick={() => setOpen(false)} /></div>
        <div className="assistant-messages card-body" role="log" aria-live="polite"><p className="text-body-secondary small">Ask a question to preview the chat. No AI service is connected.</p>{messages.map((message, index) => <p className={`assistant-message ${message.type}`} key={index}><strong>{message.type === 'user' ? 'You' : 'Assistant'}: </strong>{message.text}</p>)}</div>
        <form className="card-footer d-flex gap-2" onSubmit={send}><input className="form-control" ref={inputRef} aria-label="Chat message" value={input} maxLength={500} onChange={(event) => setInput(event.target.value)} /><button className="btn btn-success" type="submit">Send</button></form>
      </section>}
    </>
  );
}
