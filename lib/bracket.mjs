// Draws one of the logo's two brackets as flat silver facets, for pages without 3D and for pictures.
// Measured from the corner it cuts off: 73 across, 62 down, then 93 of straight bar. "r" is half the bar's thickness.

const A = [73, 0], B = [0, 62], C = [0, 155];
// Bright on the upper left, darker on the lower right, on both brackets.
const SILVER = {
  first: { slantOut: "#e6e8eb", barOut: "#b9bcc1", slantIn: "#7b7e82", barIn: "#a0a3a7", tipOut: "#d3d6da", tipIn: "#a9acb0", endOut: "#9a9da1", endIn: "#7a7d81" },
  second: { slantOut: "#7f8286", barOut: "#9c9fa3", slantIn: "#dddfe3", barIn: "#c3c6ca", tipOut: "#75787c", tipIn: "#bdc0c4", endOut: "#b4b7ba", endIn: "#d9dbdf" },
};

export function facets(which, r) {
  const unit = ([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; };
  const at = ([x, y], [dx, dy], far = r) => `${+(x + dx * far).toFixed(2)} ${+(y + dy * far).toFixed(2)}`;
  const back = ([x, y]) => [-x, -y], p = ([x, y]) => `${x} ${y}`;
  const along = unit([B[0] - A[0], B[1] - A[1]]), out = [-along[1], along[0]].map((n, i, all) => (all[0] < 0 ? n : -n)), side = [-1, 0];
  const middle = unit([out[0] + side[0], out[1] + side[1]]), k = 1 + out[0] * side[0] + out[1] * side[1], inner = at(B, [out[0] + side[0], out[1] + side[1]], -r / k);
  const round = (sweep, to) => `A${r} ${r} 0 0 ${sweep} ${to}`, tip = back(along), color = SILVER[which];
  const shapes = {
    slantOut: `M${p(A)}L${at(A, out)}L${at(B, out)}${round(0, at(B, middle))}L${p(B)}Z`,
    barOut: `M${p(B)}L${at(B, middle)}${round(0, at(B, side))}L${at(C, side)}L${p(C)}Z`,
    slantIn: `M${p(A)}L${at(A, back(out))}L${inner}L${p(B)}Z`,
    barIn: `M${p(B)}L${inner}L${at(C, [1, 0])}L${p(C)}Z`,
    tipOut: `M${p(A)}L${at(A, out)}${round(1, at(A, tip))}Z`,
    tipIn: `M${p(A)}L${at(A, tip)}${round(1, at(A, back(out)))}Z`,
    endOut: `M${p(C)}L${at(C, side)}${round(0, at(C, [0, 1]))}Z`,
    endIn: `M${p(C)}L${at(C, [0, 1])}${round(0, at(C, [1, 0]))}Z`,
  };
  // A thinner bar underneath closes the hairline gaps between the facets.
  return `<path d="M${p(A)}L${p(B)}L${p(C)}" fill="none" stroke="#a9acb0" stroke-width="${r * 1.9}" stroke-linecap="round" stroke-linejoin="round"/>${Object.entries(shapes).map(([name, d]) => `<path fill="${color[name]}" d="${d}"/>`).join("")}`;
}

// Both brackets, for the corners of a frame. style.css puts them in place.
const R = 6, BOX = `${-R - 1} ${-R - 1} ${73 + R * 2 + 2} ${155 + R * 2 + 2}`;
export const holding = ["first", "second"].map((which) => `<svg class="hold ${which}" viewBox="${BOX}" aria-hidden="true">${facets(which, R)}</svg>`).join("");
