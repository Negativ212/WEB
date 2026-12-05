const presentation = document.querySelector(".presentation");
const stage = presentation.querySelector(".stage");
const chapters = Array.from(presentation.querySelectorAll(".chapter"));
const nodes = presentation.querySelector(".nodes");
const points = {
  engine: { dot: [.30, .434], focus: [.302, .525], zoom: 2.02 },
  brakes: { dot: [.463, .625], focus: [.446, .621], zoom: 2.25 },
  interior: { dot: [.665, .389], focus: [.66, .425], zoom: 2.04 },
  aero: { dot: [.888, .345], focus: [.87, .351], zoom: 2.25 },
  suspension: { dot: [.834, .535], focus: [.824, .518], zoom: 2.19 },
};
const nodeLinks = Array.from(nodes.querySelectorAll(".node"));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const defaultLens = [.294, .495];
let lens = defaultLens;
let lensPinned = false;
let frame = 0;
let layout;
let camera;

const clamp = (number, min = 0, max = 1) => Math.min(max, Math.max(min, number));
const lerp = (a, b, t) => a + (b - a) * t;

function measure() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const compact = width <= 768;
  const introWidth = compact ? Math.min(width * 1.10, height * 1.62) : Math.min(width * .74, height * 1.75);
  const overviewWidth = compact ? Math.min(width * 1.08, height * 1.85) : Math.min(width * 1.055, height * 2.07);
  const stops = [
    { width: introWidth, focus: [.5, .505], target: [compact ? .5 : .651, compact ? .626 : .53], scan: 0, shade: .24 },
    { width: overviewWidth, focus: [.5, .51], target: [.50, compact ? .606 : .59], scan: 1, shade: 0 },
    ...Object.values(points).map(part => ({
      width: compact ? Math.min(width * (part.zoom + .83), height * 2.65) : Math.min(width * part.zoom, height * 3.2),
      focus: part.focus,
      target: compact ? [.525, .605] : [.667, .53],
      scan: 1,
      shade: 1,
    })),
  ];

  layout = {
    width,
    height,
    offsets: chapters.map(chapter => chapter.offsetTop),
    poses: stops.map(stop => ({
      ...stop,
      x: width * stop.target[0] - stop.width * stop.focus[0],
      y: height * stop.target[1] - stop.width * (2 / 3) * stop.focus[1],
    })),
  };
}

function render() {
  frame = 0;
  const { width, height, offsets, poses } = layout;
  const scroll = Math.max(0, -presentation.getBoundingClientRect().top);
  const last = poses.length - 1;
  let step = offsets.findLastIndex(offset => offset <= scroll);
  const next = Math.min(step + 1, last);
  const fraction = next === step ? 0 : (scroll - offsets[step]) / (offsets[next] - offsets[step]);
  const progression = clamp((fraction - .13) / .77);
  let t = progression * progression * (3 - 2 * progression);
  if (reducedMotion.matches) {
    if (t >= .5) step = next;
    t = 0;
  }
  const current = poses[step];
  const upcoming = poses[next];
  const artWidth = lerp(current.width, upcoming.width, t);
  const x = lerp(current.x, upcoming.x, t);
  const y = lerp(current.y, upcoming.y, t);
  const scan = lerp(current.scan, upcoming.scan, t);
  const radius = Math.max(50, Math.min(115, width * .097));
  const lensRadius = lensPinned ? radius * 1.15 : radius;
  const [u, v] = lens;
  const ringX = x + artWidth * u;
  const ringY = y + artWidth * (2 / 3) * v;

  camera = { x, y, width: artWidth, scan };
  stage.style.cssText = `
    --art-x: ${x}px; --art-y: ${y}px; --art-scale: ${artWidth / 1000};
    --scan-alpha: ${scan}; --detail-shade: ${lerp(current.shade, upcoming.shade, t)};
    --lens-u: ${100 * u}%; --lens-v: ${100 * v}%; --art-radius: ${1000 * lensRadius / artWidth}px;
    --lens-x: ${ringX}px; --lens-y: ${ringY}px; --lens-radius: ${lensRadius}px;
    --lens-alpha: ${scan < .999 ? 1 : 0}; --ring-alpha: ${1 - scan};
    --progress: ${100 * clamp(scroll / (offsets[last] + height * .38))}%;
  `;
  stage.dataset.chapter = chapters[step].id;

  nodes.hidden = scan < .4 || (step === 1 && t > .36) || step >= 2;
  if (!nodes.hidden) {
    for (const link of nodeLinks) {
      const [nodeX, nodeY] = points[link.dataset.part].dot;
      link.style.setProperty("--node-x", `${x + artWidth * nodeX}px`);
      link.style.setProperty("--node-y", `${y + artWidth * (2 / 3) * nodeY}px`);
    }
  }
}

function scheduleRender() {
  if (!frame) frame = requestAnimationFrame(render);
}

function refreshLayout() {
  measure();
  scheduleRender();
}

function placeLens(event, fix) {
  if (!camera || camera.scan > .6 || event.target.closest("a")) return;
  const bounds = stage.getBoundingClientRect();
  const u = (event.clientX - bounds.left - camera.x) / camera.width;
  const v = (event.clientY - bounds.top - camera.y) / (camera.width * (2 / 3));
  if (u < .025 || u > .97 || v < .24 || v > .78) return;
  lens = [u, v];
  if (fix) lensPinned = true;
  scheduleRender();
}

stage.addEventListener("pointermove", event => {
  const touch = event.pointerType === "touch";
  if ((touch && event.buttons) || (!touch && !lensPinned)) placeLens(event, false);
});
stage.addEventListener("pointerdown", event => {
  if (event.pointerType === "touch") placeLens(event, true);
});
stage.addEventListener("click", event => {
  if (event.pointerType !== "touch") placeLens(event, true);
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  lensPinned = false;
  lens = defaultLens;
  scheduleRender();
});
window.addEventListener("scroll", scheduleRender, { passive: true });
window.addEventListener("resize", refreshLayout, { passive: true });
reducedMotion.addEventListener("change", scheduleRender);

measure();
render();
