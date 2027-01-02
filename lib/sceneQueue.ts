// Starting a 3D scene is heavy work: it builds the models, the lights and the textures.
// The page has several of them, and when they all started at once as the page opened they fought
// the hero for the phone's attention, so the hero took a long time to appear.
//
// Now each scene below the hero waits its turn:
//  - it starts straight away if the visitor scrolls to within a screen of it
//  - otherwise it is prepared quietly, one at a time, while the page is sitting still
// Nothing about how a scene looks or behaves changes. It is only a matter of when it is built.

type Job = { start: () => void; done: boolean };

const jobs: Job[] = [];
let holds = 0;
let timer = 0;
let lastScroll = 0;
let listening = false;

const idle = (fn: () => void) => {
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) ric(fn, { timeout: 1500 });
  else setTimeout(fn, 200);
};

function pump() {
  if (timer || !jobs.some((j) => !j.done)) return;
  timer = window.setTimeout(() => {
    timer = 0;
    const next = jobs.find((j) => !j.done);
    if (!next) return;
    // not while the hero is still getting ready, while the page is moving, or in a background tab
    if (holds > 0 || document.hidden || performance.now() - lastScroll < 700) return pump();
    idle(() => {
      if (holds === 0 && performance.now() - lastScroll >= 700) next.start();
      pump();
    });
  }, 1200);
}

/** The hero calls this while it is loading, and calls the function it gets back once it is on screen. */
export function holdScenes() {
  holds++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds--;
  };
}

/** Run `start` once: as soon as `el` is within a screen of the viewport, or earlier when the page is idle. Returns a cancel function. */
export function startScene(el: Element, start: () => void) {
  if (!listening) {
    listening = true;
    window.addEventListener("scroll", () => (lastScroll = performance.now()), { passive: true });
  }
  const job: Job = {
    done: false,
    start: () => {
      if (job.done) return;
      job.done = true;
      near.disconnect();
      start();
    },
  };
  const near = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && job.start(), { rootMargin: "100% 0px" });
  near.observe(el);
  jobs.push(job);
  pump();
  return () => {
    job.done = true;
    near.disconnect();
    const i = jobs.indexOf(job);
    if (i >= 0) jobs.splice(i, 1);
  };
}
