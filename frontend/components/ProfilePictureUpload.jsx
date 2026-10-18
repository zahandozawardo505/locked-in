import { useState } from 'react';
import { defaultProfilePicture, prepareProfilePicture } from '../js/pages/profile-picture.js';

export default function ProfilePictureUpload({ value, onChange, onBusyChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function select(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true); onBusyChange(true); setError('');
    try { onChange(await prepareProfilePicture(file)); }
    catch (problem) { setError(problem.message); }
    finally { setBusy(false); onBusyChange(false); }
  }
  return (
    <div className="border rounded p-3 mb-4">
      <label className="form-label" htmlFor="professional-picture">Profile picture</label>
      <div className="d-flex align-items-center flex-wrap gap-3 mb-3">
        <img src={value || defaultProfilePicture} alt="Profile picture preview" width={80} height={80} className="rounded-circle object-fit-cover" />
        <button type="button" className="btn btn-outline-secondary btn-sm" disabled={busy} onClick={() => { onChange(defaultProfilePicture); setError(''); }}>Remove picture</button>
      </div>
      <input id="professional-picture" type="file" className="form-control" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={select} aria-describedby="professional-picture-help" />
      <p className="form-text mb-0" id="professional-picture-help">JPEG, PNG, or WebP · up to 2 MB. Select a photo to preview it, then use Save Profile Changes. Images are resized and saved only in this browser tab.</p>
      {busy && <p className="small mt-2" role="status">Preparing image…</p>}
      {error && <p className="text-danger small mt-2 mb-0" role="alert">{error}</p>}
    </div>
  );
}
