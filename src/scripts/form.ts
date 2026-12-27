/**
 * Checks and sends the contact form. It only reports success when Web3Forms has
 * answered that the message was accepted.
 * https://docs.web3forms.com/getting-started/api-reference
 */
interface Captcha {
  render(box: HTMLElement, options: Record<string, string | (() => void)>): string;
  getResponse(id: string): string;
  reset(id: string): void;
}

const form = document.querySelector<HTMLFormElement>('[data-form]');
if (form) mount(form);

function mount(form: HTMLFormElement) {
  const words: Record<string, string> = JSON.parse(form.dataset.words!);
  const { key, sitekey, email: inbox } = form.dataset;
  const live = form.dataset.form === 'live';
  const part = <T extends HTMLElement>(name: string) => form.querySelector<T>(`[data-${name}]`)!;
  const [open, result, button, box] = [part('open'), part('result'), part<HTMLButtonElement>('submit'), part('captcha')];
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const isProject = () => field('kind').value === 'project';
  part('busy').textContent = words.sending;

  /* hCaptcha comes from another server, so it is only fetched once the form is used. */
  let captcha: Captcha | undefined;
  let widget = '';
  let blocked = false;
  let asked = false;
  function loadCaptcha() {
    if (asked || !live) return;
    asked = true;
    blocked = false;
    const ready = () => {
      captcha = (window as unknown as { hcaptcha: Captcha }).hcaptcha;
      const fail = () => void (blocked = true);
      try {
        const size = box.clientWidth < 304 ? 'compact' : 'normal';
        widget = captcha.render(box, { sitekey: sitekey!, theme: 'dark', size, 'error-callback': fail, callback: () => {
          blocked = false;
          mark('captcha', false);
        } });
      } catch {
        fail();
      }
      // A wrong key does not throw, it only leaves the check without an id.
      if (!widget) fail();
    };
    (window as unknown as { zenCaptcha: () => void }).zenCaptcha = ready;
    const script = document.createElement('script');
    script.src = `https://js.hcaptcha.com/1/api.js?render=explicit&onload=zenCaptcha&recaptchacompat=off&hl=${document.documentElement.lang}`;
    script.async = true;
    script.onerror = () => {
      blocked = true;
      asked = false;
    };
    document.head.append(script);
  }
  form.addEventListener('change', (event) => {
    if ((event.target as HTMLInputElement).name === 'kind') loadCaptcha();
  });

  /* Links from the Services page arrive with a service already chosen. */
  const wanted = new URLSearchParams(location.search).get('service');
  const service = [...form.querySelectorAll<HTMLInputElement>('[data-service]')].find((el) => el.dataset.service === wanted);
  if (service) {
    service.checked = true;
    form.querySelector<HTMLInputElement>('[value="project"]')!.checked = true;
    loadCaptcha();
  }

  /** Shows or clears the message under one field. */
  function mark(name: string, wrong: boolean) {
    const error = form.querySelector<HTMLElement>(`#e-${name}`)!;
    error.textContent = wrong ? error.dataset.text! : '';
    const control = form.querySelector(`#f-${name}`)!;
    if (control.matches('input, textarea')) control.setAttribute('aria-invalid', String(wrong));
    return wrong;
  }
  const wrong: Record<string, () => boolean> = {
    name: () => !field('name').value.trim(),
    email: () => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(field('email').value.trim()),
    company: () => isProject() && !field('company').value.trim(),
    services: () => isProject() && !form.querySelector('[name="services"]:checked'),
    message: () => !field('message').value.trim(),
    captcha: () => live && !blocked && !captcha?.getResponse(widget),
  };
  // A message disappears as soon as its field is right.
  const recheck = (event: Event) => {
    const { name } = event.target as HTMLInputElement;
    if (name in wrong && form.querySelector(`#e-${name}`)!.textContent) mark(name, wrong[name]());
  };
  form.addEventListener('input', recheck);
  form.addEventListener('change', recheck);

  function values() {
    const get = (name: string) => field(name).value.trim();
    const chosen = [...form.querySelectorAll<HTMLInputElement>('[name="services"]:checked')].map((el) => el.value);
    return {
      name: get('name'),
      email: get('email'),
      ...(isProject() && { company: get('company'), phone: get('phone'), services: chosen.join(', ') }),
      message: get('message'),
    };
  }

  function say(text: string, sent: boolean) {
    result.hidden = false;
    result.querySelector('[data-result-text]')!.textContent = text;
    const fallback = result.querySelector<HTMLAnchorElement>('[data-result-email]')!;
    fallback.hidden = sent;
    result.querySelector<HTMLElement>('[data-result-next]')!.hidden = !sent;
    if (!sent) {
      const body = Object.entries(values()).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
      const subject = new URL(fallback.href).searchParams.get('subject') ?? '';
      fallback.href = `mailto:${inbox}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
    result.focus();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.getAttribute('aria-busy') === 'true') return;
    result.hidden = true;
    const failed = Object.keys(wrong).filter((name) => mark(name, wrong[name]()));
    if (failed.length) {
      const first = form.querySelector<HTMLElement>(`#f-${failed[0]}`)!;
      (first.matches('fieldset') ? first.querySelector('input')! : first).focus();
      return;
    }
    if (!live) return say(words.failure, false);
    if (blocked || !captcha) {
      loadCaptcha();
      return say(words.captchaBlocked, false);
    }

    const data = values();
    button.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key,
          subject: `${isProject() ? 'Project request' : 'Question'}: ${data.name}`,
          from_name: 'Zen Automation website',
          language: document.documentElement.lang,
          ...data,
          botcheck: field('botcheck').checked,
          'h-captcha-response': captcha.getResponse(widget),
        }),
        signal: AbortSignal.timeout(20000),
      });
      const answer = await response.json().catch(() => null);
      if (response.ok && answer?.success === true) {
        open.hidden = true;
        form.dataset.sent = '';
        form.querySelector<HTMLElement>('[data-ring]')!.dataset.closed = '';
        say(words.success.replace('{email}', data.email), true);
      } else {
        captcha.reset(widget);
        say(words.failure, false);
      }
    } catch {
      // No answer: the message may or may not have arrived.
      captcha.reset(widget);
      say(words.unconfirmed, false);
    } finally {
      button.removeAttribute('aria-busy');
    }
  });
}

export {};
