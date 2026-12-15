import { createFold } from "./dragPaper";

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = t => t * t * (3 - 2 * t);

// On phones the whole sheet pivots around the top rings. The browser can
// composite one surface instead of rebuilding a mesh of duplicate page content.
function phoneTurn(leaf, selected, target) {
  const forward = target > selected;
  const frames = [
    { transform: "perspective(1100px) rotateX(0deg)", opacity: 1 },
    { transform: "perspective(1100px) rotateX(62deg)", opacity: 1, offset: 0.74 },
    { transform: "perspective(1100px) rotateX(90deg)", opacity: 0 },
  ];
  const duration = 380;
  const flip = leaf.animate(frames, {
    duration, fill: "both", direction: forward ? "normal" : "reverse",
  });
  flip.pause();
  flip.currentTime = 0;
  return {
    currentPage: () => flip.currentTime >= duration / 2 ? target : selected,
    seek(g) {
      const up = g.corner ? g.verticalProgress : 0;
      flip.currentTime = clamp(Math.max(g.progress, up)) * duration;
    },
    play(commit, finish) {
      const remaining = commit ? duration - flip.currentTime : flip.currentTime;
      if (remaining < 1) {
        finish();
        return;
      }
      flip.onfinish = finish;
      flip.playbackRate = commit ? 1 : -1.5;
      flip.play();
    },
    destroy() {
      flip.onfinish = null;
      flip.cancel();
    },
  };
}

export function turnPaper(container, selected, target, gesture) {
  const [leaf, indexWrapper] = container.children;
  if (window.matchMedia("(max-width: 739px)").matches) {
    return phoneTurn(leaf, selected, target);
  }
  const forward = target > selected;
  const compact = window.matchMedia("(max-width: 1099px)").matches;
  const width = container.offsetWidth;
  const height = gesture?.corner ? gesture.height * width / gesture.width : container.offsetHeight;
  const sign = forward ? 1 : -1;
  const sheet = createFold(leaf, width, height, forward, indexWrapper.firstElementChild, compact ? 6 : 10);
  let frame;
  let passed = false;
  let pull = [0, 0];

  function path(p) {
    return [-sign * 2 * width * p, -height * 0.46 * Math.sin(Math.PI * p)];
  }

  function seek(g) {
    const [startX, startY] = g.grab ?? path(0);
    pull = g.corner ? [
      -sign * Math.min(width * 2, Math.max(0, Math.abs(startX) + g.dx * sign * width / g.width)),
      -Math.min(height * 2, Math.max(0, -startY + g.dy * height / g.height)),
    ] : path(g.progress);
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      passed = sheet.draw(...pull) > 0.5;
    });
  }

  // The hover preview and the pointer both drive the same sheet. Preserve
  // the unprojected tip so the spine constraint is applied exactly once.
  function peek(open, finish) {
    cancelAnimationFrame(frame);
    const from = pull;
    const rest = path(0);
    const to = open ? [rest[0] - sign * 70, -56] : rest;
    const start = performance.now();
    function tick(now) {
      const t = clamp((now - start) / (open ? 230 : 165));
      pull = from.map((value, axis) => value + (to[axis] - value) * smooth(t));
      sheet.draw(...pull);
      if (t < 1) frame = requestAnimationFrame(tick);
      else finish?.();
    }
    tick(start);
  }

  function play(commit, finish) {
    cancelAnimationFrame(frame);
    const duration = gesture ? (commit ? 420 : 220) : compact ? 480 : 640;
    const start = performance.now();
    const destination = path(commit ? 1 : 0);
    function tick(now) {
      const time = clamp((now - start) / duration);
      const t = smooth(time);
      const tip = gesture
        ? pull.map((v, axis) => v + (destination[axis] - v) * t)
        : path(t);
      passed = sheet.draw(...tip) >= 0.5;
      if (time < 1) frame = requestAnimationFrame(tick);
      else finish();
    }
    tick(start);
  }

  return {
    seek,
    peek,
    grab() {
      cancelAnimationFrame(frame);
      return pull;
    },
    play,
    currentPage: () => passed ? target : selected,
    destroy() {
      cancelAnimationFrame(frame);
      sheet.destroy();
    },
  };
}
