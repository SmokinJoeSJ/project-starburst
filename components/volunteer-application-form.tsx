'use client';
import { useEffect, useState } from 'react';

const fields = [
  ['full_name', 'Full name', 'text', 'name'],
  ['address', 'Address', 'text', 'street-address'],
  ['phone', 'Phone number', 'tel', 'tel'],
  ['email', 'Email address', 'email', 'email'],
  ['major', 'Intern / student major (if applicable)', 'text', 'off'],
] as const;

export function VolunteerApplicationForm() {
  const [pdfUrl, setPdfUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => () => { if (pdfUrl) URL.revokeObjectURL(pdfUrl); }, [pdfUrl]);
  async function generate(event: { preventDefault(): void; currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setBusy(true); setError(''); setPdfUrl('');
    try {
      const { PDFDocument } = await import('pdf-lib');
      const response = await fetch('/documents/volunteer-application-2027-fillable.pdf');
      if (!response.ok) throw new Error('Unable to load the application. Please try again.');
      const pdf = await PDFDocument.load(await response.arrayBuffer());
      const form = pdf.getForm();
      for (const [name] of fields) { const value = values.get(name); form.getTextField(name).setText(typeof value === 'string' ? value.trim() : ''); }
      form.flatten();
      const bytes = await pdf.save();
      setPdfUrl(URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })));
    } catch {
      setError('We could not prepare your PDF. Please check your details and try again, or download the blank application below.');
    } finally { setBusy(false); }
  }
  return (
    <div className="volunteer-fill-form">
      <h3>Fill out your application</h3>
      <p>Type your details below, then open your PDF to print and sign. Your details stay on this device and are not submitted.</p>
      <form onSubmit={generate} onChange={() => setPdfUrl('')}>
        <div className="volunteer-fill-fields">
          {fields.map(([name, label, type, autoComplete]) => (
            <label key={name} htmlFor={`application-${name}`}>
              {label}
              <input id={`application-${name}`} name={name} type={type} autoComplete={autoComplete} maxLength={name === 'major' ? 70 : 120} />
            </label>
          ))}
        </div>
        <button className="cta cta--primary" type="submit" disabled={busy}>{busy ? 'Preparing PDF…' : 'Prepare my PDF'}</button>
      </form>
      <div aria-live="polite">
        {error && <p role="alert">{error}</p>}
        {pdfUrl && <p><a className="cta cta--primary" href={pdfUrl} target="_blank" rel="noopener noreferrer">Open completed PDF</a><span className="action-caption" style={{display:'block',marginTop:12}}>Use your phone’s Share menu to print or save the PDF. Sign and date it by hand.</span></p>}
      </div>
    </div>
  );
}
