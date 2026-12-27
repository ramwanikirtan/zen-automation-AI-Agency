/** Plays the scripted demo: one step after the other, or one at a time by hand. */
import { calm } from './motion';

const section = document.querySelector<HTMLElement>('[data-try]');
if (section) mount(section);

/** Four steps in about six seconds. */
const PACE = 1500;

function mount(section: HTMLElement) {
  const choices = [...section.querySelectorAll<HTMLButtonElement>('.choices button')];
  const panels = [...section.querySelectorAll<HTMLElement>('[data-panel]')];
  const replay = section.querySelector<HTMLButtonElement>('[data-replay]')!;
  const back = section.querySelector<HTMLButtonElement>('[data-back]')!;
  const next = section.querySelector<HTMLButtonElement>('[data-next]')!;
  const live = section.querySelector<HTMLElement>('[data-live-text]')!;
  const names: string[] = JSON.parse(section.dataset.steps!);
  let current = 0;
  let step = 4;
  let timer = 0;
  section.dataset.live = '';
  // Nothing plays by itself for visitors who ask for less motion.
  replay.hidden = calm;

  function show(count: number, speak = false) {
    step = count;
    panels.forEach((panel, i) => {
      panel.classList.toggle('on', i === current);
      panel.querySelectorAll('ol > li').forEach((li, k) => li.classList.toggle('done', k < count));
    });
    // aria-disabled keeps the keyboard focus where it is at either end.
    back.setAttribute('aria-disabled', String(count === 1));
    next.setAttribute('aria-disabled', String(count === 4));
    if (speak) live.textContent = section.dataset.status!.replace('{n}', String(count)).replace('{name}', names[count - 1]);
  }

  function play() {
    clearTimeout(timer);
    if (calm) return show(4);
    section.classList.remove('playing');
    show(0);
    // Lets the empty state appear before the first step moves in.
    void section.offsetWidth;
    section.classList.add('playing');
    const tick = () => {
      show(step + 1);
      if (step < 4) timer = window.setTimeout(tick, PACE);
    };
    timer = window.setTimeout(tick, 250);
  }

  function walk(by: number) {
    clearTimeout(timer);
    section.classList.add('playing');
    const to = Math.max(1, Math.min(4, step + by));
    if (to !== step) show(to, true);
  }

  choices.forEach((button, i) =>
    button.addEventListener('click', () => {
      current = i;
      choices.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      play();
    }),
  );
  replay.addEventListener('click', play);
  back.addEventListener('click', () => walk(-1));
  next.addEventListener('click', () => walk(1));
  show(4);

  // Plays once when it first comes into view, unless the visitor was faster.
  if (!calm) {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!section.classList.contains('playing')) play();
      },
      { threshold: 0.4 },
    );
    seen.observe(section.querySelector('.panels')!);
  }
}
