export const FONT = '"Roboto","Helvetica","Arial",sans-serif';
export const WEIGHT = 800;

// Height of the row (in em above the baseline) used to find the J's stem; about mid letter height.
const ROW_EM = 0.36;
// Pan finishes here so the J is centred before the screen is fully covered.
export const PAN_END = 0.7;

let stemCache = null;

// Finds where the stem of the letter J sits (in em units) by drawing it and scanning one row of pixels.
function measureStem() {
  if (stemCache) return stemCache;
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  ctx.font = `${WEIGHT} 200px ${FONT}`;
  ctx.fillText("J", 100, 280);
  const row = ctx.getImageData(0, Math.round(280 - ROW_EM * 200), 400, 1).data;
  let best = null;
  let start = -1;
  for (let x = 0; x <= 400; x++) {
    const ink = x < 400 && row[x * 4 + 3] > 128;
    if (ink && start < 0) start = x;
    if (!ink && start >= 0) {
      best = { start, len: x - start };
      start = -1;
    }
  }
  stemCache = best
    ? { center: (best.start + best.len / 2 - 100) / 200, width: best.len / 200 }
    : { center: 0.4, width: 0.28 };
  return stemCache;
}

const textWidth100 = (text) => {
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `${WEIGHT} 100px ${FONT}`;
  return ctx.measureText(text).width;
};

// Lays the name out for this viewport and works out how far to zoom into the J.
export function computeLayout(vw, vh) {
  const stacked = vw / vh < 0.9;
  const lines = stacked ? ["JONEL", "ESCARAN"] : ["JONEL ESCARAN"];
  const widths = lines.map(textWidth100);
  const maxW100 = Math.max(...widths);
  const fs = Math.min((vw * 0.82 * 100) / maxW100, vh * (stacked ? 0.2 : 0.3));
  const capH = 0.716 * fs;
  const lineGap = fs * 0.95;
  const blockH = capH + (lines.length - 1) * lineGap;
  const y0 = vh * 0.46 - blockH / 2 + capH;
  const placed = lines.map((text, i) => ({
    text,
    x: vw / 2 - (widths[i] * fs) / 100 / 2,
    y: y0 + i * lineGap,
  }));

  const stem = measureStem();
  const px = placed[0].x + stem.center * fs;
  const py = y0 - ROW_EM * fs;
  const half = (stem.width * fs) / 2;
  const up = (0.716 - ROW_EM) * fs;
  const down = ROW_EM * fs;
  // Once the J is centred, its stem must reach every screen edge.
  const kEnd = 1.15 * Math.max(vw / 2 / half, vh / 2 / up, vh / 2 / down);

  return {
    placed,
    fs,
    px,
    py,
    kEnd,
    cx: vw / 2,
    cy: vh / 2,
    subY: y0 + (lines.length - 1) * lineGap + fs * 0.4,
    subSize: Math.max(14, Math.min(vw * 0.017, 20)),
    subSpacing: vw < 600 ? 0.1 : 0.22,
  };
}

// Transform for progress v (0 to 1): grow about the J while panning it to the screen centre.
export function zoomAt(layout, v) {
  const { px, py, cx, cy, kEnd } = layout;
  const u = Math.min(1, v / PAN_END);
  const k = Math.pow(kEnd, v);
  const tx = px + u * (cx - px);
  const ty = py + u * (cy - py);
  return { k, tx, ty };
}
