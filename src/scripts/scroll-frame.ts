/** Share one scheduled update across the parts of the page which follow native scrolling. */
const listeners = new Set<() => void>();
let frame = 0;

export function requestScrollFrame() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    for (const update of listeners) update();
  });
}

export function onScrollFrame(update: () => void) {
  listeners.add(update);
  requestScrollFrame();
}

document.addEventListener("scroll", requestScrollFrame, { passive: true });
window.addEventListener("resize", requestScrollFrame);
window.addEventListener("pageshow", requestScrollFrame);
new ResizeObserver(requestScrollFrame).observe(document.body);
