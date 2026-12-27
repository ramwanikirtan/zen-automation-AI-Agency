/** Desktop: hover, focus or click picks a service. Phones: an accordion. */
import { calm, wide } from './motion';

const section = document.querySelector<HTMLElement>('[data-services]');
if (section) mount(section);

/** Points a shape is sampled at while the line moves from one graphic to the next. */
const POINTS = 420;

function mount(section: HTMLElement) {
  const items = [...section.querySelectorAll<HTMLElement>('[data-service]')];
  const buttons = items.map((item) => item.querySelector('button')!);
  const lines = items.map((item) => item.querySelector<SVGPathElement>('.line')!);
  const live = section.querySelector<SVGPathElement>('[data-morph]')!;
  const shapes = lines.map((l) => l.getAttribute('d')!);
  let active = 0;
  section.dataset.live = '';

  const samples: Float32Array[] = [];
  function sample(index: number) {
    if (!samples[index]) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', shapes[index]);
      const total = path.getTotalLength();
      const out = new Float32Array(POINTS * 2);
      for (let i = 0; i < POINTS; i++) {
        const p = path.getPointAtLength((total * i) / (POINTS - 1));
        out.set([p.x, p.y], i * 2);
      }
      samples[index] = out;
    }
    return samples[index];
  }

  let frame = 0;
  /** Where the line is right now, so a new choice can take over halfway. */
  let now: Float32Array | undefined;
  function morph(index: number) {
    cancelAnimationFrame(frame);
    if (calm) {
      live.setAttribute('d', shapes[index]);
      return;
    }
    const from = now!.slice();
    const to = sample(index);
    const begin = performance.now();
    const step = (time: number) => {
      const t = Math.max(0, Math.min(1, (time - begin) / 700));
      const e = 1 - (1 - t) ** 4;
      let d = '';
      for (let i = 0; i < POINTS * 2; i += 2) {
        now![i] = from[i] + (to[i] - from[i]) * e;
        now![i + 1] = from[i + 1] + (to[i + 1] - from[i + 1]) * e;
        d += `${i ? 'L' : 'M'}${now![i].toFixed(1)} ${now![i + 1].toFixed(1)}`;
      }
      // Ends on the exact drawing, with its true corners and curves.
      live.setAttribute('d', t < 1 ? d : shapes[index]);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  /** Phones: the line of the opened graphic draws itself in. */
  function drawIn(line: SVGPathElement) {
    const scale = line.ownerSVGElement!.getBoundingClientRect().width / 600;
    const total = line.getTotalLength() * scale + 2;
    line.animate(
      [{ strokeDasharray: `0 ${total}` }, { strokeDasharray: `${total} ${total}` }],
      { duration: 900, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
    );
  }

  function show(index: number) {
    if (index === active) return;
    if (wide.matches && !calm && !now) now = sample(Math.max(0, active)).slice();
    active = index;
    items.forEach((item, i) => {
      item.classList.toggle('open', i === index);
      buttons[i].setAttribute('aria-expanded', String(i === index));
    });
    if (index < 0) return;
    if (wide.matches) morph(index);
    else if (!calm) drawIn(lines[index]);
  }

  buttons.forEach((button, i) => {
    button.addEventListener('click', () => show(!wide.matches && i === active ? -1 : i));
    button.addEventListener('focus', () => wide.matches && show(i));
    items[i].querySelector('h3')!.addEventListener('pointerenter', (event) => {
      if (wide.matches && event.pointerType === 'mouse') show(i);
    });
  });

  wide.addEventListener('change', () => {
    const index = Math.max(0, active);
    cancelAnimationFrame(frame);
    now = undefined;
    live.setAttribute('d', shapes[index]);
    active = index;
    items[index].classList.add('open');
    buttons[index].setAttribute('aria-expanded', 'true');
  });
}

// The sections above only get their final height from the scripts, so a link that
// points straight at a section has to be followed once more.
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
