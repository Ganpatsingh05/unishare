import styles from "./CampusGuide.module.css";

const clamp = value => Math.max(0, Math.min(1, value));

// Project the paper onto the desk along the pull vector. The two flat parts
// meet over a half-cylinder. Its axis bisects the corner and the pointer.
export function createFold(leaf, width, height, forward, index, bands) {
  const reach = Math.hypot(width, height) * 2;
  const corner = forward ? width : 0;
  const service = leaf.firstElementChild;
  const front = forward ? service : index;
  const back = forward ? index : service;
  service.hidden = true;
  leaf.hidden = false;
  const surface = document.createElement("div");
  surface.className = forward ? styles.fold : styles.fold + " " + styles.returning;
  surface.style.height = height + "px";
  const flap = document.createElement("div");
  flap.className = styles.flap;
  const pieces = [];
  // Paint from the stationary part towards the lifted tip, in depth order.
  for (let i = bands; i >= -1; i--) {
    const piece = document.createElement("div");
    piece.className = styles.band;
    const underside = i < bands / 2;
    if (!underside) {
      const print = front.cloneNode(true);
      print.hidden = false;
      piece.append(print);
    } else {
      piece.classList.add(styles.lining);
      // At a full turn reflection across the spine puts this print upright.
      const reverse = back.cloneNode(true);
      reverse.hidden = false;
      piece.append(reverse);
    }
    const shade = document.createElement("div");
    shade.className = styles.tint;
    const angle = Math.PI * (i + 0.5) / bands;
    shade.style.opacity = i === bands ? 0 : i < 0 ? 0.025 : 0.04 + 0.26 * Math.sin(angle) ** 2;
    piece.append(shade);
    (underside ? flap : surface).append(piece);
    pieces.push({ piece, i });
  }
  surface.append(flap);
  leaf.append(surface);

  function draw(x, y) {
    // Constrain the tip to the reach of the sheet around the nearest bound
    // corner. Leave a little slack for the rounded crease on steep pulls.
    const across = Math.abs(x);
    const scale = Math.min(1, width / Math.hypot(width - across, y * 1.12));
    const inward = width + (across - width) * scale;
    x = (forward ? -1 : 1) * inward;
    y *= scale;
    if (Math.hypot(x, y) < 0.1) x = forward ? -0.1 : 0.1;
    const distance = Math.hypot(x, y);
    const nx = x / distance;
    const ny = y / distance;
    const mid = distance / 2;
    // The stationary side of the cylinder must end before the spine.
    const spine = width * inward / distance;
    const radius = Math.max(0.01, Math.min(distance * 0.21, width * 0.085,
      (spine - mid) * 2 / Math.PI));
    const halfArc = radius * Math.PI / 2;
    const start = mid - halfArc;
    const end = mid + halfArc;
    const step = 2 * halfArc / bands;
    const origin = corner * nx + height * ny;
    const point = (s, t) =>
      (corner + nx * s - ny * t) + "px " + (height + ny * s + nx * t) + "px";
    const project = s => end - radius * Math.cos((s - mid) / radius);

    for (const { piece, i } of pieces) {
      const lo = i < 0 ? -reach : start + i * step;
      const hi = i === bands ? reach : start + (i + 1) * step;
      const slope = i < 0 ? -1 : i === bands ? 1 : (project(hi) - project(lo)) / step;
      const intercept = i < 0 ? distance : i === bands ? 0 : project(lo) - slope * lo;
      // Only the normal component bends. The coordinate along the crease is unchanged.
      const k = slope - 1;
      const offset = intercept - k * origin;
      const cross = k * nx * ny;
      piece.style.transform = `matrix(${1 + k * nx * nx},${cross},${cross},${1 + k * ny * ny},${offset * nx},${offset * ny})`;
      const a = lo - 0.8;
      const b = hi + 0.8;
      piece.style.clipPath = `polygon(${point(a, reach)},${point(a, -reach)},${point(b, -reach)},${point(b, reach)})`;
    }

    return clamp(Math.max(Math.abs(x) / width, Math.abs(y) / height) / 2);
  }

  return {
    draw,
    destroy() {
      surface.remove();
      service.hidden = false;
    },
  };
}
