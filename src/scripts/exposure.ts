import { onScrollFrame, requestScrollFrame } from "./scroll-frame";

const chapter = document.querySelector<HTMLElement>("[data-chapter-transition]")!;
const stage = chapter.querySelector<HTMLElement>(".chapter-transition-stage")!;
const aperture = stage.querySelector<HTMLElement>(".chapter-exposure");
const image = aperture?.querySelector("img");
const thread = stage.querySelector<SVGElement>(".chapter-thread")!;
const title = stage.querySelector<HTMLElement>(".chapter-title")!;
const camera = document.querySelector<HTMLElement>(".camera-frames")!;
const card = document.getElementById("fotografie")!;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const header = document.querySelector<HTMLElement>("[data-site-header]")!;
const ramp = (a: number, b: number, v: number) => {
  const x = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

if (aperture && image) {
  let outside = false;
  function prepare() {
    outside = false;
    chapter.classList.toggle("with-exposure", !motion.matches);
    if (motion.matches) {
      stage.removeAttribute("style");
      title.removeAttribute("style");
      card.style.removeProperty("opacity");
      card.style.removeProperty("pointer-events");
    }
    requestScrollFrame();
  }
  prepare();
  motion.addEventListener("change", prepare);
  image.addEventListener("load", requestScrollFrame);
  new ResizeObserver(requestScrollFrame).observe(camera);

  onScrollFrame(() => {
    if (motion.matches) return;
    const run = chapter.getBoundingClientRect();
    const p = (header.offsetHeight - run.top) / run.height;
    if (p < -1.3 || p > 1.1) {
      if (outside) return;
      outside = true;
      stage.style.visibility = "hidden";
      card.style.removeProperty("opacity");
      card.style.removeProperty("pointer-events");
      return;
    }
    outside = false;
    const { top, width, height } = stage.getBoundingClientRect();
    const target = camera.getBoundingClientRect();
    // The mirror ball is 26% down the original photograph. Keep this point
    // fixed as the shutter opens, even on a tall, narrow screen.
    const focus = .26;
    const flatten = ramp(-.89, -.585, p);
    const open = ramp(-.59, -.01, p);
    const settle = ramp(.17, .81, p);
    const revealTitle = ramp(-.28, -.02, p) * (1 - ramp(.24, .52, p));
    const aspect = image.naturalWidth / image.naturalHeight || 1.5;
    const frameW = width + (target.width - width) * settle;
    const frameH = height + (target.height - height) * settle;
    const left = target.left * settle;
    // Shrink horizontally before moving down so the photo stays in view.
    const frameTop = (target.top - top) * ramp(.315, .81, p);
    const h = Math.max(2, frameH * open);
    const y = frameTop + (frameH - h) * focus;
    const dx = left + (frameW - width) / 2;
    const dy = frameTop + (frameH - height) * focus;
    const scale = Math.max(frameW, frameH * aspect) / width;

    // Wait until the image edge has cleared the text and all the controls.
    const incoming = ramp(-.59, -.56, p);
    thread.style.opacity = String(1 - incoming);
    thread.style.transform = `translateY(calc(-50% - ${(1 - flatten) * height * .16}px)) scaleY(${Math.max(.01, 1 - flatten)})`;
    aperture.style.opacity = String(incoming);
    const controls = ramp(.765, .9, p);
    card.style.opacity = controls < 1 ? String(controls) : "";
    card.style.pointerEvents = controls === 0 ? "none" : "";
    stage.style.visibility = p < 1 ? "visible" : "hidden";
    stage.style.opacity = String(1 - ramp(.86, .98, p));
    aperture.style.clipPath = `inset(${y}px ${width - left - frameW}px ${height - y - h}px ${left}px)`;
    image.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${scale})`;
    aperture.style.setProperty("--shade", String(.26 * revealTitle));
    title.style.opacity = String(revealTitle);
    title.style.transform = `translateY(${(1 - revealTitle) * (p < 0 ? 24 : -24)}px)`;
  });
}
