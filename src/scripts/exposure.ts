import { onScrollFrame, requestScrollFrame } from "./scroll-frame";

const chapter = document.querySelector<HTMLElement>("[data-chapter-transition]")!;
const stage = chapter.querySelector<HTMLElement>(".chapter-transition-stage")!;
const aperture = stage.querySelector<HTMLElement>(".chapter-exposure");
const image = aperture?.querySelector("img");
const shade = stage.querySelector<HTMLElement>(".chapter-shade")!;
const thread = stage.querySelector<SVGElement>(".chapter-thread")!;
const curve = thread.querySelector("path")!;
const title = stage.querySelector<HTMLElement>(".chapter-title")!;
const lines = title.querySelectorAll<HTMLElement>("span > span");
const camera = document.querySelector<HTMLElement>(".camera-frames")!;
const card = document.getElementById("fotografie")!;
const readout = card.querySelector<HTMLElement>(".camera-screen-top")!;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const header = document.querySelector<HTMLElement>("[data-site-header]")!;
const ramp = (a: number, b: number, v: number) => {
  const x = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

if (aperture && image) {
  function releaseCamera() {
    card.style.removeProperty("opacity");
    card.style.removeProperty("pointer-events");
    card.style.removeProperty("transform");
    readout.style.removeProperty("opacity");
  }
  const measure = () => {
    const { width, height } = stage.getBoundingClientRect();
    const target = camera.getBoundingClientRect();
    return {
      width, height, target,
      headerHeight: header.offsetHeight,
      // Both boxes move together. This offset is independent of the scroll
      // position, including while the viewfinder is being handed back.
      inset: target.top - card.getBoundingClientRect().top,
      aspect: image.naturalWidth / image.naturalHeight || 1.5,
    };
  };
  let layout: ReturnType<typeof measure> | undefined;
  let outside = false;
  let lastBend = -1;
  function invalidate() {
    layout = undefined;
    outside = false;
    requestScrollFrame();
  }
  function prepare() {
    chapter.classList.toggle("with-exposure", !motion.matches);
    if (motion.matches) {
      stage.removeAttribute("style");
      title.removeAttribute("style");
      lines.forEach(line => line.removeAttribute("style"));
      releaseCamera();
    }
    invalidate();
  }
  prepare();
  motion.addEventListener("change", prepare);
  image.addEventListener("load", invalidate);
  const sizes = new ResizeObserver(invalidate);
  for (const element of [stage, camera, card, header]) sizes.observe(element);

  // Decode the full-resolution photo before the first slit opens, without
  // competing with the fonts and the opening on initial page load.
  const approach = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || motion.matches) return;
    approach.disconnect();
    image.loading = "eager";
    void image.decode().catch(() => {});
  }, { rootMargin: "150% 0px" });
  approach.observe(chapter);

  onScrollFrame(() => {
    if (motion.matches) return;
    const run = chapter.getBoundingClientRect();
    const { width, height, target, headerHeight, inset, aspect } = layout ??= measure();
    const p = (headerHeight - run.top) / run.height;
    if (p < -1.3 || p >= 1) {
      if (outside) return;
      outside = true;
      stage.style.visibility = "hidden";
      releaseCamera();
      return;
    }
    outside = false;

    const flatten = ramp(-.89, -.585, p);
    const open = ramp(-.59, -.01, p);
    const incoming = ramp(-.59, -.55, p);
    const settle = ramp(.16, .84, p);
    const exit = ramp(.21, .43, p);
    const revealTitle = ramp(-.28, -.02, p) * (1 - exit);

    // The mirror ball is 26% down the original. Aim at a fixed point in
    // the viewport, never at the moving card. Over the final 16% a quadratic
    // joins the speed of native scrolling exactly, in either direction.
    const focus = .26;
    const join = .16;
    const remaining = run.height * (1 - p);
    const travel = run.height * join;
    const lead = travel / 2;
    const drop = Math.max(0, travel - remaining) ** 2 / (2 * travel);
    const frameW = width + (target.width - width) * settle;
    const frameH = height + (target.height - height) * settle;
    const left = target.left * settle;
    const frameTop = (inset + lead) * settle - drop;
    const h = Math.max(2, frameH * open);
    const y = frameTop + (frameH - h) * focus;
    const dx = left + (frameW - width) / 2;
    const dy = frameTop + (frameH - height) * focus;
    const scale = Math.max(frameW, frameH * aspect) / width;

    stage.style.visibility = "visible";
    thread.style.opacity = String(1 - incoming);
    thread.style.transform = `translateY(calc(-50% - ${(1 - flatten) * height * .16}px))`;
    // Scale inside the SVG so its non-scaling stroke stays visible right
    // down to the hairline that opens into the photograph.
    const bend = Math.max(.001, 1 - flatten);
    if (bend !== lastBend) {
      curve.setAttribute("transform", `translate(0 ${50 * (1 - bend)}) scale(1 ${bend})`);
      lastBend = bend;
    }
    aperture.style.opacity = String(incoming);
    aperture.style.clipPath = `inset(${y}px ${width - left - frameW}px ${height - y - h}px ${left}px)`;
    image.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${scale})`;
    shade.style.opacity = String(.26 * revealTitle);
    title.style.opacity = String(revealTitle);
    title.style.transform = `translate3d(0,${-exit * 24}px,0)`;
    lines.forEach((line, i) => {
      const enter = ramp(-.28 + i * .04, -.04 + i * .04, p);
      line.style.transform = `translate3d(0,${(1 - enter) * 130}%,0)`;
    });

    // Let the controls emerge under the lower edge. Only crossfade once
    // both photos coincide, including on a reversal.
    const controls = ramp(.71, .86, p);
    const offset = frameTop + Math.max(0, frameH - target.height) - inset - remaining;
    card.style.opacity = controls < 1 ? String(controls) : "";
    card.style.pointerEvents = p < .9 ? "none" : "";
    card.style.transform = controls ? `translate3d(0,${offset}px,0)` : "";
    readout.style.opacity = p < .88 ? String(ramp(.795, .88, p)) : "";
    stage.style.opacity = String(1 - ramp(.86, .9, p));
  });
}
