'use client';
import { CtaButton } from '@/components/cta';
import { organization } from '@/lib/organization';
import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createContactDraft } from '@/lib/contact-draft.mjs';
import { initializeContactProtection } from '@/lib/contact-bot-client';
export function ContactForm({
  recipient,
  preview,
}: {
  recipient: string;
  preview: boolean;
}) {
  const [status, setStatus] = useState('');
  const [draft, setDraft] = useState('');
  const [connected, setConnected] = useState(false);
  const [checking, setChecking] = useState(true);
  const [pending, setPending] = useState(false);
  const locked = useRef(false);
  const retry = useRef({ snapshot: '', id: '' });
  useEffect(() => {
    initializeContactProtection();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    fetch('/api/contact', { cache: 'no-store', signal: controller.signal })
      .then(async (r) =>
        r.ok
          ? ((await r.json()) as { enabled?: boolean; test?: boolean })
          : null,
      )
      .then((data) =>
        setConnected(data?.enabled === true && data.test === preview),
      )
      .catch(() => setConnected(false))
      .finally(() => {
        clearTimeout(timeout);
        setChecking(false);
      });
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [preview]);
  async function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current || !event.currentTarget.reportValidity()) return;
    const data = new FormData(event.currentTarget);
    const value = (key: string) => {
      const entry = data.get(key);
      return typeof entry === 'string' ? entry : '';
    };
    if (connected) {
      locked.current = true;
      setPending(true);
      setStatus('Saving your message…');
      setDraft('');
      const form = event.currentTarget;
      const contact = {
        firstName: value('firstName'),
        lastName: value('lastName'),
        email: value('email'),
        phone: value('phone'),
        message: value('message'),
        website: value('website'),
      };
      const snapshot = JSON.stringify(contact);
      if (retry.current.snapshot !== snapshot || !retry.current.id)
        retry.current = { snapshot, id: crypto.randomUUID() };
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        let response;
        try {
          response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...contact, requestId: retry.current.id }),
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timeout);
        }
        const result = (await response.json()) as {
          received?: boolean;
          test?: boolean;
          error?: string;
        };
        if (!response.ok || result.received !== true || result.test !== preview)
          throw Error(
            result.error ||
              'Your message could not be saved. Please try again.',
          );
        setStatus(
          preview
            ? 'Test message saved in the Starburst Admin workspace. No email was sent to the office.'
            : 'Your message was saved and an email notification was queued for Project Starburst.',
        );
        form.reset();
        retry.current = { snapshot: '', id: '' };
      } catch (error) {
        setStatus(
          error instanceof Error && error.name !== 'AbortError'
            ? error.message
            : 'We could not confirm your message. Please try again; retries will not create duplicates.',
        );
      } finally {
        locked.current = false;
        setPending(false);
      }
      return;
    }
    const result = createContactDraft(
      {
        firstName: value('firstName'),
        lastName: value('lastName'),
        email: value('email'),
        phone: value('phone'),
        message: value('message'),
      },
      recipient,
      preview,
    );
    setDraft(result.mailto ? '' : result.body);
    if (result.mailto) window.location.href = result.mailto;
    setStatus(
      result.mailto
        ? preview
          ? 'Your email app should open a draft addressed to the test inbox. Nothing has been sent automatically.'
          : 'Your email app should open with your message. Please review it and send it there. If it does not open, email ' +
            organization.email +
            ' or call ' +
            organization.phone.display +
            '.'
        : 'Preview draft prepared below. No email was sent.',
    );
  }
  return (
    <section className="contact-form-wrap">
      <form className="site-form" onSubmit={submit}>
        <h2>Contact us</h2>
        <fieldset
          disabled={pending || checking}
          style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
        >
          <div className="contact-form-fields">
            {' '}
            <div className="contact-field contact-field--firstName">
              <label htmlFor="firstName">First name</label>
              <Input
                id="firstName"
                name="firstName"
                autoComplete="given-name"
                placeholder="First name"
                maxLength={100}
              />
            </div>
            <div className="contact-field contact-field--lastName">
              <label htmlFor="lastName">Last name</label>
              <Input
                id="lastName"
                name="lastName"
                autoComplete="family-name"
                placeholder="Last name"
                maxLength={100}
              />
            </div>
            <div className="contact-field contact-field--email">
              <label htmlFor="email">Email*</label>
              <Input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                placeholder="Email"
                required
                maxLength={254}
              />
            </div>
            <div className="contact-field contact-field--phone">
              <label htmlFor="phone">Phone</label>
              <Input
                type="tel"
                id="phone"
                name="phone"
                autoComplete="tel"
                placeholder="Phone"
                maxLength={40}
              />
            </div>
            <div className="contact-field contact-field--message">
              <label htmlFor="message">Message*</label>
              <Textarea
                id="message"
                name="message"
                placeholder="Message"
                required
                rows={5}
                maxLength={2000}
              />
            </div>
          </div>
          <div hidden aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <p className="form-note" id="email-help">
            {connected
              ? preview
                ? 'Sandbox: messages are saved in Admin; office email is disabled.'
                : 'Your message is saved in Admin and emailed to Project Starburst.'
              : preview
                ? recipient
                  ? 'Preview: this opens an email draft to the test inbox.'
                  : 'Preview: prepare a draft here without sending email.'
                : 'This opens your email app so you can review and send your message.'}
          </p>
          <div className="form-actions">
            <CtaButton type="submit" aria-describedby="email-help">
              {checking
                ? 'Checking message service…'
                : pending
                  ? 'Saving message…'
                  : connected
                    ? preview
                      ? 'Send test message'
                      : 'Send message'
                    : preview && !recipient
                      ? 'Preview message'
                      : 'Continue in email'}
            </CtaButton>
          </div>
        </fieldset>
        <output className="form-status" style={{ display: 'block' }}>
          {status}
        </output>
        {draft && (
          <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {draft}
          </pre>
        )}
      </form>
    </section>
  );
}
