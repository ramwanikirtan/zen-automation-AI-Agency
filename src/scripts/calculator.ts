/** people x hours x 48 weeks x hourly cost. Nothing is stored or sent. */
const form = document.querySelector<HTMLFormElement>('[data-calc]');
if (form) mount(form);

function mount(form: HTMLFormElement) {
  const inputs = [...form.querySelectorAll('input')];
  const out = form.querySelector<HTMLOutputElement>('[data-out]')!;
  const money = new Intl.NumberFormat(form.dataset.currency === 'HUF' ? 'hu-HU' : 'en-IE', {
    style: 'currency', currency: form.dataset.currency!, maximumFractionDigits: 0,
  });
  /** Accepts "12,5" and "12.5", and spaces between thousands. NaN when it is not a number. */
  const read = (input: HTMLInputElement) => {
    const text = input.value.replace(/\s/g, '').replace(',', '.');
    return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
  };
  const problem = (input: HTMLInputElement) => {
    if (!input.value.trim()) return '';
    const value = read(input);
    if (!(value > 0)) return form.querySelector<HTMLElement>(`#ce-${input.name}`)!.dataset.text!;
    return input.name === 'hours' && value > 168 ? form.dataset.hours! : '';
  };

  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', () => {
    let ready = true;
    for (const input of inputs) {
      const text = problem(input);
      form.querySelector(`#ce-${input.name}`)!.textContent = text;
      input.setAttribute('aria-invalid', String(Boolean(text)));
      if (text || !input.value.trim()) ready = false;
    }
    out.toggleAttribute('data-value', ready);
    out.textContent = ready ? money.format(inputs.reduce((sum, input) => sum * read(input), 48)) : form.dataset.empty!;
  });
}

export {};
