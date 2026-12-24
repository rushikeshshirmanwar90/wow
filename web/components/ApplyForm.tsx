'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { ApiError, api } from '@/lib/api';
import { domainName, domains, planOf, plans, rupees } from '@/lib/content';

type ApplyFormProps = {
  initialDomain?: string;
  initialPlan?: string;
};

type FieldErrors = Record<string, string>;

const fieldOrder = ['name', 'email', 'phone', 'college', 'domain', 'plan', 'feeUnderstood', 'privacy'];

function firstError(errors: FieldErrors) {
  return fieldOrder.find((key) => Boolean(errors[key])) ?? Object.keys(errors)[0];
}

function focusField(key: string) {
  const element =
    key === 'plan'
      ? document.querySelector<HTMLInputElement>('input[name="plan"]')
      : document.getElementById(key);
  element?.focus();
}

function validate(values: {
  name: string;
  email: string;
  phone: string;
  college: string;
  domain: string;
  plan: string;
  feeUnderstood: boolean;
  privacy: boolean;
}): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (!values.email.trim()) {
    errors.email = 'Enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.phone) {
    errors.phone = 'Enter your phone number.';
  } else if (!/^[6-9]\d{9}$/.test(values.phone)) {
    errors.phone = 'Enter a 10 digit mobile number starting with 6, 7, 8 or 9.';
  }

  if (!values.college.trim()) errors.college = 'Enter your college.';
  if (!values.domain) errors.domain = 'Choose a domain.';
  if (!values.plan) errors.plan = 'Choose a plan.';
  if (!values.feeUnderstood) {
    errors.feeUnderstood = 'Tick this box to confirm you understand.';
  }
  if (!values.privacy) errors.privacy = 'Tick this box to agree to the privacy policy.';

  return errors;
}

export default function ApplyForm({ initialDomain = '', initialPlan = 'builder' }: ApplyFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [domain, setDomain] = useState(() =>
    domains.some((item) => item.slug === initialDomain) ? initialDomain : '',
  );
  const [planId, setPlanId] = useState(() =>
    planOf(initialPlan) ? initialPlan : planOf('builder')?.id ?? plans[0]?.id ?? '',
  );
  const [why, setWhy] = useState('');
  const [feeUnderstood, setFeeUnderstood] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ reference: string } | null>(null);
  const [copyMessage, setCopyMessage] = useState('');
  const successRef = useRef<HTMLHeadingElement>(null);

  const plan = planOf(planId) ?? plans[0];

  useEffect(() => {
    if (result) successRef.current?.focus();
  }, [result]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const cleanPhone = phone.replace(/[\s-]/g, '');
    const nextErrors = validate({
      name,
      email,
      phone: cleanPhone,
      college,
      domain,
      plan: plan?.id ?? '',
      feeUnderstood,
      privacy,
    });

    setErrors(nextErrors);
    setServerError('');
    setCopyMessage('');

    const first = firstError(nextErrors);
    if (first) {
      requestAnimationFrame(() => focusField(first));
      return;
    }

    setSending(true);

    try {
      const data = await api<{ reference: string }>('/applications', {
        method: 'POST',
        body: {
          name,
          email,
          phone: cleanPhone,
          college,
          domain,
          plan: plan?.id ?? '',
          why,
          feeUnderstood,
          privacy,
        },
      });

      setResult(data);
      setErrors({});
      setServerError('');
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message);
        setErrors((current) => ({ ...current, ...error.fields }));
        const first = firstError(error.fields);
        if (first) requestAnimationFrame(() => focusField(first));
      } else {
        setServerError('Something went wrong. Please try again.');
      }
    } finally {
      setSending(false);
    }
  }

  async function copyReference() {
    if (!result) return;

    try {
      if (!navigator.clipboard) throw new Error('Clipboard is unavailable.');
      await navigator.clipboard.writeText(result.reference);
      setCopyMessage('Reference copied.');
    } catch {
      setCopyMessage('We could not copy the reference. Please copy it manually.');
    }
  }

  if (result) {
    return (
      <div className="received">
        <h2 className="heading" ref={successRef} tabIndex={-1}>
          Application received
        </h2>
        <p className="title">{result.reference}</p>
        <p>Save this reference. You need it and your email to check your status. There is nothing to pay unless we offer you a place.</p>
        <div className="actions">
          <button className="btn" type="button" onClick={copyReference}>
            Copy reference
          </button>
          <Link className="btn btn-quiet" href="/status">
            Check your status
          </Link>
        </div>
        {copyMessage ? <p className="small" role="status">{copyMessage}</p> : null}
      </div>
    );
  }

  return (
    <div className="split apply-grid">
      <div>
        {serverError ? (
          <p className="notice notice-error" role="alert">
            {serverError}
          </p>
        ) : null}
        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input
              className="input"
              id="name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name ? <p className="field-error" id="name-error">{errors.name}</p> : null}
          </div>

          <div className="field-pair">
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                className="input"
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email ? <p className="field-error" id="email-error">{errors.email}</p> : null}
            </div>

            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input
                className="input"
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'phone-error' : undefined}
              />
              {errors.phone ? <p className="field-error" id="phone-error">{errors.phone}</p> : null}
            </div>
          </div>

          <div className="field">
            <label htmlFor="college">College</label>
            <input
              className="input"
              id="college"
              name="college"
              autoComplete="organization"
              value={college}
              onChange={(event) => setCollege(event.target.value)}
              aria-invalid={Boolean(errors.college)}
              aria-describedby={errors.college ? 'college-error' : undefined}
            />
            {errors.college ? <p className="field-error" id="college-error">{errors.college}</p> : null}
          </div>

          <div className="field">
            <label htmlFor="domain">Domain</label>
            <select
              className="input"
              id="domain"
              name="domain"
              value={domain}
              onChange={(event) => setDomain(event.target.value)}
              aria-invalid={Boolean(errors.domain)}
              aria-describedby={errors.domain ? 'domain-error' : undefined}
            >
              <option value="">Choose a domain</option>
              {domains.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
            {errors.domain ? <p className="field-error" id="domain-error">{errors.domain}</p> : null}
          </div>

          <fieldset
            className="field"
            aria-invalid={Boolean(errors.plan)}
            aria-describedby={errors.plan ? 'plan-error' : undefined}
          >
            <legend className="legend">Plan</legend>
            <div className="choice-row">
              {plans.map((item) => (
                <label className="choice" key={item.id}>
                  <input
                    type="radio"
                    name="plan"
                    value={item.id}
                    checked={planId === item.id}
                    onChange={() => setPlanId(item.id)}
                  />
                  <span>{item.months} months</span>
                  <span>{rupees(item.price)}</span>
                  <span>{item.projects} projects</span>
                </label>
              ))}
            </div>
            {errors.plan ? <p className="field-error" id="plan-error">{errors.plan}</p> : null}
          </fieldset>

          <div className="field">
            <label htmlFor="why">Why do you want to do this? (optional)</label>
            <textarea
              className="input"
              id="why"
              name="why"
              maxLength={500}
              value={why}
              onChange={(event) => setWhy(event.target.value)}
            />
            <p className="hint">Characters left: {500 - why.length}</p>
          </div>

          <div className="field">
            <label className="check" htmlFor="feeUnderstood">
              <input
                id="feeUnderstood"
                name="feeUnderstood"
                type="checkbox"
                checked={feeUnderstood}
                onChange={(event) => setFeeUnderstood(event.target.checked)}
                aria-invalid={Boolean(errors.feeUnderstood)}
                aria-describedby={errors.feeUnderstood ? 'feeUnderstood-error' : undefined}
              />
              <span>I understand this is a paid programme and WOW does not promise a job.</span>
            </label>
            {errors.feeUnderstood ? (
              <p className="field-error" id="feeUnderstood-error">
                {errors.feeUnderstood}
              </p>
            ) : null}
          </div>

          <div className="field">
            <label className="check" htmlFor="privacy">
              <input
                id="privacy"
                name="privacy"
                type="checkbox"
                checked={privacy}
                onChange={(event) => setPrivacy(event.target.checked)}
                aria-invalid={Boolean(errors.privacy)}
                aria-describedby={errors.privacy ? 'privacy-error' : undefined}
              />
              <span>
                I agree to the <Link className="link" href="/privacy">privacy policy</Link>.
              </span>
            </label>
            {errors.privacy ? <p className="field-error" id="privacy-error">{errors.privacy}</p> : null}
          </div>

          <div className="actions">
            <button className="btn" type="submit" disabled={sending}>
              {sending ? 'Sending…' : 'Send application'}
            </button>
          </div>
        </form>
      </div>

      <aside className="card" aria-label="Application summary" style={{ position: 'sticky', top: '100px' }}>
        <h2 className="heading">Your application</h2>
        <dl className="facts">
          <div>
            <dt>Domain</dt>
            <dd>{domain ? domainName(domain) : 'Not chosen yet'}</dd>
          </div>
          <div>
            <dt>Plan</dt>
            <dd>{plan?.name ?? ''}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{plan?.months ?? 0} months</dd>
          </div>
          <div>
            <dt>One-time fee</dt>
            <dd>{rupees(plan?.price ?? 0)}</dd>
          </div>
        </dl>
        <ul className="ticks">
          {(plan?.includes ?? []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="subhead">Nothing to pay now.</p>
      </aside>
    </div>
  );
}
