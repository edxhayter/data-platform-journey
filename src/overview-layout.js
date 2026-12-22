// Stage overview placement: where each stage box goes when every stage is folded.
// Pure, so it can be unit tested.

/**
 * Choose how many boxes go in each row, and return each box's centre. Boxes read
 * left to right, then down. Keeps the most boxes per row (one row if possible) that
 * still fit at `comfortable` zoom or more; if no layout does, uses the one that
 * fits largest.
 *
 * @param {number} count  number of stage boxes
 * @param {{w:number,h:number}} box  size of one box
 * @param {{w:number,h:number}} canvas  size of the area to fit, padding already removed
 * @param {{x:number,y:number}} gap  space between boxes in a row (x) and between rows (y)
 * @param {number} [comfortable]  zoom at which the box text reads comfortably
 * @returns {{cols:number, rows:number, zoom:number, positions:{x:number,y:number}[]}}
 */
export function overviewGrid(count, box, canvas, gap, comfortable = 0.75) {
  if (count <= 0) return { cols: 0, rows: 0, zoom: 1, positions: [] };
  let best = null;
  let chosen = null;
  for (let cols = count; cols >= 1; cols -= 1) {
    const rows = Math.ceil(count / cols);
    // Rows of a wrapped grid should be full except the last: skip a column count that
    // gives the same number of rows as one more column (it only adds empty space).
    if (cols < count && Math.ceil(count / (cols + 1)) === rows) continue;
    const width = cols * box.w + (cols - 1) * gap.x;
    const height = rows * box.h + (rows - 1) * gap.y;
    const zoom = Math.min(canvas.w / width, canvas.h / height);
    if (!chosen && zoom >= comfortable) chosen = { cols, rows, zoom };
    if (!best || zoom > best.zoom + 1e-9) best = { cols, rows, zoom };
  }
  best = chosen ?? best;
  const positions = [];
  for (let i = 0; i < count; i += 1) {
    const col = i % best.cols;
    const row = Math.floor(i / best.cols);
    positions.push({ x: col * (box.w + gap.x) + box.w / 2, y: row * (box.h + gap.y) + box.h / 2 });
  }
  return { ...best, positions };
}
