type FlipCardElements = {
  card: HTMLElement;
  inner: HTMLElement | null;
  front: HTMLElement | null;
  back: HTMLElement | null;
  openButton: HTMLButtonElement | null;
  closeButton: HTMLButtonElement | null;
};

/** Rotate each face only during the turn. Resting text never stays on a 3D layer. */
export function initializeFlipCard({ card, inner, front, back, openButton, closeButton }: FlipCardElements) {
  if (!inner || !front || !back) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visibleFace = front;
  let motion: Animation | undefined;
  let heightMotion: Animation | undefined;
  let flipRun = 0;

  const showFace = (flipped: boolean, animate = false) => {
    const startHeight = inner.getBoundingClientRect().height;
    heightMotion?.cancel();
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
    front.toggleAttribute("inert", flipped);
    back.toggleAttribute("inert", !flipped);
    visibleFace = flipped ? back : front;
    const endHeight = inner.getBoundingClientRect().height;
    // Leave the active face in normal flow. Font and viewport changes then need
    // no scripted sizing and cannot trigger recursive resize notifications.
    if (animate && Math.abs(startHeight - endHeight) > 1) {
      heightMotion = inner.animate(
        [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
        { duration: 230, easing: "cubic-bezier(.25,.8,.2,1)" },
      );
    }
  };

  const setFlipped = async (flipped: boolean, moveFocus = false, keyboard = false) => {
    const run = ++flipRun;
    const outgoing = visibleFace;
    const incoming = flipped ? back : front;
    const instant = reduceMotion.matches || keyboard;
    const startingTransform = getComputedStyle(outgoing).transform;
    motion?.cancel();
    card.classList.toggle("is-flipped", flipped);
    openButton?.setAttribute("aria-expanded", String(flipped));

    const finish = () => {
      if (run !== flipRun) return;
      motion?.cancel();
      motion = undefined;
      card.classList.remove("is-flipping");
      const control = flipped ? closeButton : openButton;
      const top = card.getBoundingClientRect().top;
      const header = document.querySelector("header.site-header")?.clientHeight ?? 0;
      const behavior = instant ? "instant" : "smooth";
      // On a short screen the return button can be a whole viewport below
      // the title. Start reading at the heading instead of jumping to the end.
      const heading = flipped && back.querySelector<HTMLElement>("h3, h4");
      if (heading && card.offsetHeight > innerHeight - header - 24) {
        if (moveFocus) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
        if (moveFocus || top < header) card.scrollIntoView({ block: "start", behavior });
        return;
      }
      if (moveFocus && control) {
        control.focus({ preventScroll: true });
        const bounds = control.getBoundingClientRect();
        if (top < header && card.offsetHeight <= innerHeight - header - 24) {
          card.scrollIntoView({ block: "start", behavior });
        } else if (bounds.bottom > innerHeight || bounds.top < header) {
          control.scrollIntoView({ block: "nearest", behavior });
        }
      }
    };

    if (instant || outgoing === incoming) {
      showFace(flipped);
      finish();
      return;
    }

    card.classList.add("is-flipping");
    const direction = flipped ? 1 : -1;
    // Accelerate into the edge, then carry that velocity into the return arc.
    motion = outgoing.animate(
      [{ transform: startingTransform }, { transform: `rotateY(${-90 * direction}deg)` }],
      { duration: 165, easing: "cubic-bezier(.42,0,.72,.48)", fill: "forwards" },
    );
    await motion.finished.catch(() => undefined);
    if (run !== flipRun) return;
    motion.cancel();
    showFace(flipped, true);
    motion = incoming.animate(
      [{ transform: `rotateY(${90 * direction}deg)` }, { transform: "rotateY(0deg)" }],
      { duration: 255, easing: "cubic-bezier(.2,.58,.24,1)", fill: "forwards" },
    );
    await motion.finished.catch(() => undefined);
    finish();
  };

  showFace(false);
  openButton?.addEventListener("click", (event) => {
    event.stopPropagation();
    void setFlipped(true, true, event.detail === 0);
  });
  closeButton?.addEventListener("click", (event) => {
    event.stopPropagation();
    void setFlipped(false, true, event.detail === 0);
  });
  card.addEventListener("keydown", event => {
    if (event.key === "Escape" && card.classList.contains("is-flipped")) void setFlipped(false, true, true);
  });
  card.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const selection = window.getSelection();
    const selectedInsideCard = selection && !selection.isCollapsed && selection.anchorNode && card.contains(selection.anchorNode);
    if (target.closest("a, button") || selectedInsideCard) return;
    void setFlipped(!card.classList.contains("is-flipped"));
  });
  reduceMotion.addEventListener("change", () => void setFlipped(card.classList.contains("is-flipped")));
}
