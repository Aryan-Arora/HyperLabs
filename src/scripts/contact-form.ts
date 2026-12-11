/*
  Contact form behaviour: client-side validation with accessible errors, and submission through one adapter.

  ADAPTER: the only place that talks to a form provider. The provider is [Open] (AGENTS.md):
  {{TODO: choose a form provider (e.g. Formspree, Web3Forms or a serverless function) and set PUBLIC_CONTACT_ENDPOINT}}
  - PUBLIC_CONTACT_ENDPOINT set  → POST the form as FormData to it (works with most hosted form services).
  - not set, `npm run dev`        → pretend it worked, so the success state can be designed and tested.
  - not set, production build     → report "not configured", so nobody believes a message was sent.
*/

type Result = { ok: true } | { ok: false; reason: 'not-configured' | 'failed' };

const ENDPOINT: string | undefined = import.meta.env.PUBLIC_CONTACT_ENDPOINT;

export async function submitEnquiry(data: FormData): Promise<Result> {
  if (!ENDPOINT) {
    if (import.meta.env.DEV) {
      await new Promise((r) => setTimeout(r, 700));
      return { ok: true };
    }
    return { ok: false, reason: 'not-configured' };
  }
  try {
    const res = await fetch(ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    return res.ok ? { ok: true } : { ok: false, reason: 'failed' };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setError(field: HTMLInputElement | HTMLTextAreaElement, message: string | null): void {
  const error = document.getElementById(`${field.id}-error`);
  if (!error) return;
  error.textContent = message ?? '';
  error.hidden = !message;
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

export function setupContactForm(form: HTMLFormElement): void {
  // Arriving from the Brief Builder: put the sketch in the message so the visitor only adds their details.
  const sketch = new URLSearchParams(window.location.search).get('sketch');
  const message = form.elements.namedItem('message') as HTMLTextAreaElement | null;
  if (sketch && message && !message.value) message.value = sketch.slice(0, 2000);

  const msgs = JSON.parse(form.dataset['messages'] ?? '{}') as Record<string, string>;
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const submit = form.querySelector<HTMLButtonElement>('[type="submit"]');
  const success = document.querySelector<HTMLElement>('[data-form-success]');
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;

  const checks: [string, (v: string) => boolean][] = [
    ['name', (v) => v.trim().length > 0],
    ['email', (v) => EMAIL.test(v.trim())],
    ['message', (v) => v.trim().length > 0],
  ];

  const validate = (): HTMLElement | null => {
    let first: HTMLElement | null = null;
    for (const [name, ok] of checks) {
      const el = field(name);
      const valid = ok(el.value);
      setError(el, valid ? null : (msgs[name] ?? ''));
      if (!valid && !first) first = el;
    }
    return first;
  };

  // Re-check a field as soon as it is corrected.
  checks.forEach(([name, ok]) => {
    const el = field(name);
    el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true' && ok(el.value)) setError(el, null);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!status || !submit) return;
    status.textContent = '';
    status.dataset['tone'] = '';

    const firstInvalid = validate();
    if (firstInvalid) {
      status.textContent = msgs['summary'] ?? '';
      status.dataset['tone'] = 'error';
      firstInvalid.focus();
      return;
    }

    // Honeypot: real people never fill the hidden "website" field.
    if ((field('website') as HTMLInputElement).value) return;

    const label = submit.textContent;
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    submit.textContent = msgs['sending'] ?? label;

    const result = await submitEnquiry(new FormData(form));

    submit.disabled = false;
    submit.removeAttribute('aria-busy');
    submit.textContent = label;

    if (result.ok && success) {
      form.hidden = true;
      success.hidden = false;
      success.querySelector<HTMLElement>('[tabindex="-1"]')?.focus();
      return;
    }
    status.dataset['tone'] = 'error';
    status.textContent = result.ok ? '' : result.reason === 'not-configured' ? (msgs['notConfigured'] ?? '') : (msgs['failed'] ?? '');
  });
}
