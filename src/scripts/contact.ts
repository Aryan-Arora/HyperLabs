/*
  The enquiry form. Two honest modes:
  - an endpoint is configured: POST the fields as JSON, and say "sent" only after the server answers with a 2xx status;
  - no endpoint: copy the brief to the visitor's clipboard and show it as selectable text. Nothing leaves the device.
  Whatever goes wrong, what the visitor typed stays in the form.
*/

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
if (form) setup(form);

function setup(form: HTMLFormElement): void {
  const endpoint = form.dataset['endpoint'] ?? '';
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const button = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const copybox = form.querySelector<HTMLElement>('[data-copybox]')!;
  const copy = copybox.querySelector('textarea')!;
  const field = (name: string) => form.elements.namedItem(name) as Field;

  const rules: Record<string, (value: string) => string> = {
    name: (v) => (v ? '' : 'Enter your name.'),
    email: (v) => (!v ? 'Enter your email address.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Check the email address. It should look like name@example.com.'),
    service: (v) => (v ? '' : 'Choose a service. “Not sure yet” is fine.'),
    brief: (v) => (v ? '' : 'Tell us a little about what you need.'),
  };

  const check = (name: string): boolean => {
    const input = field(name);
    const message = rules[name]!(input.value.trim());
    const error = document.getElementById(`${input.id}-error`)!;
    error.textContent = message;
    error.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !message;
  };

  const say = (message: string, tone: 'ok' | 'error' = 'ok') => {
    status.dataset['tone'] = tone;
    status.textContent = message;
  };

  const brief = () =>
    [
      'Project brief for HyprLabs',
      '',
      `Name: ${field('name').value.trim()}`,
      `Email: ${field('email').value.trim()}`,
      `Service: ${field('service').value}`,
      '',
      field('brief').value.trim(),
    ].join('\n');

  const showCopy = () => {
    copy.value = brief();
    copybox.hidden = false;
  };

  for (const name of Object.keys(rules)) {
    field(name).addEventListener('input', () => {
      if (field(name).hasAttribute('aria-invalid')) check(name);
      if (!copybox.hidden) copy.value = brief();
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.getAttribute('aria-busy') === 'true') return;
    say('');
    const wrong = Object.keys(rules).filter((name) => !check(name));
    if (wrong[0]) {
      say(wrong.length === 1 ? 'One field needs your attention.' : `${wrong.length} fields need your attention.`, 'error');
      field(wrong[0]).focus();
      return;
    }
    if (field('website').value) return;

    if (!endpoint) {
      showCopy();
      try {
        await navigator.clipboard.writeText(copy.value);
        say('Copied. Nothing has been sent; paste it wherever you message us.');
      } catch {
        copy.focus();
        copy.select();
        say('Your browser blocked copying. The brief is selected below, so you can copy it yourself.', 'error');
      }
      return;
    }

    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Sending…';
    try {
      const { website: _trap, ...data } = Object.fromEntries(new FormData(form));
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      copybox.hidden = true;
      say('Sent. We have your brief and will reply by email.');
    } catch {
      showCopy();
      say('That didn’t send. Your brief is still here: try again, or copy it below.', 'error');
    } finally {
      button.removeAttribute('aria-busy');
      button.textContent = button.dataset['label']!;
    }
  });
}
