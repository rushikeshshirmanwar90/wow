'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';

export default function VerifyForm() {
  const [id, setId] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = id.trim().toUpperCase();
    if (!trimmed) { setError('Enter the certificate ID.'); return; }
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="certificateId">Certificate ID</label>
        <input
          className="input"
          id="certificateId"
          value={id}
          placeholder="CERT-"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'certificate-error' : undefined}
          onChange={(e) => setId(e.target.value)}
        />
        {error && <p className="field-error" id="certificate-error" role="alert">{error}</p>}
      </div>
      <div><button type="submit" className="btn">Check certificate</button></div>
    </form>
  );
}
