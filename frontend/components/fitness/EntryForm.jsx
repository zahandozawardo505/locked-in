import { useRef, useState } from 'react';

export default function EntryForm({ title, fields, initialValues, validate, onSave, onCancel, submitLabel = 'Save entry' }) {
  const [values, setValues] = useState({ ...initialValues });
  const [errors, setErrors] = useState({});
  const inputRefs = useRef({});
  const prefix = useRef(`form-${globalThis.crypto.randomUUID()}`).current;

  function submit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    const first = fields.find(({ name }) => nextErrors[name]);
    if (first) {
      inputRefs.current[first.name]?.focus();
      return;
    }
    if (onSave(values)) {
      setValues({ ...initialValues });
      setErrors({});
    }
  }

  return (
    <form className="fitness-entry-form" noValidate onSubmit={submit}>
      <h3 className="h6 mb-3">{title}</h3>
      {Object.keys(errors).length > 0 && <p className="small text-danger" role="alert">Please correct the highlighted fields.</p>}
      <div className="row g-3">
        {fields.map(({ name, label, type = 'text', options, help, ...attributes }) => {
          const id = `${prefix}-${name}`;
          const props = {
            ...attributes, id, name,
            ref: (element) => { inputRefs.current[name] = element; },
            className: `${options ? 'form-select' : 'form-control'}${errors[name] ? ' is-invalid' : ''}`,
            value: values[name] ?? '',
            onChange: (event) => {
              setValues({ ...values, [name]: event.target.value });
              if (errors[name]) {
                const next = { ...errors };
                delete next[name];
                setErrors(next);
              }
            },
            'aria-invalid': Boolean(errors[name]),
            'aria-describedby': [errors[name] ? `${id}-error` : '', help ? `${id}-help` : ''].filter(Boolean).join(' ') || undefined,
          };
          return (
            <div className={type === 'textarea' || name === 'title' ? 'col-12' : 'col-12 col-sm-6'} key={name}>
              <label className="form-label small fw-semibold" htmlFor={id}>{label}{attributes.required ? ' *' : ''}</label>
              {options ? <select {...props}>{options.map(({ value, label: text }) => <option key={value} value={value}>{text}</option>)}</select>
                : type === 'textarea' ? <textarea {...props} rows={2} /> : <input {...props} type={type} />}
              {errors[name] && <div className="invalid-feedback" id={`${id}-error`}>{errors[name]}</div>}
              {help && <div className="form-text" id={`${id}-help`}>{help}</div>}
            </div>
          );
        })}
      </div>
      <div className="d-flex gap-2 mt-3">
        <button className="btn btn-primary btn-sm" type="submit">{submitLabel}</button>
        {onCancel && <button className="btn btn-outline-secondary btn-sm" type="button" onClick={onCancel}>Cancel editing</button>}
      </div>
    </form>
  );
}
