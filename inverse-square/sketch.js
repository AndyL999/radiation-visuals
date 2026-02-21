let distanceSlider;
let strengthSlider;
let normaliseCheck;

const BASELINE_DISTANCE = 1.0;

function setup() {
  const canvas = createCanvas(900, 520);
  canvas.parent("canvasContainer");
  pixelDensity(1);

  distanceSlider = createSlider(0.25, 6.0, 1.0, 0.05);
  distanceSlider.parent("distance");

  strengthSlider = createSlider(0.2, 5.0, 1.0, 0.05);
  strengthSlider.parent("strength");

  normaliseCheck = createCheckbox("", true);
  normaliseCheck.parent("normalise");

  const resetBtn = document.getElementById("resetBtn");
  resetBtn.addEventListener("click", () => {
    distanceSlider.value(1.0);
    strengthSlider.value(1.0);
    normaliseCheck.checked(true);
  });
}

function draw() {
  background(12);

  const d = distanceSlider.value();
  const s = strengthSlider.value();

  const I = intensity(s, d);
  const I1 = intensity(s, BASELINE_DISTANCE);
  const rel = I1 > 0 ? I / I1 : 0;

  updateReadouts(d, I, rel);
  drawScene(d, s, I, rel);
}

function intensity(strength, distanceMeters) {
  const d = max(0.0001, distanceMeters);
  return strength / (d * d);
}

function updateReadouts(d, I, rel) {
  const rDist = document.getElementById("rDist");
  const rI = document.getElementById("rI");
  const rRel = document.getElementById("rRel");

  rDist.textContent = `${d.toFixed(2)} m`;

  if (normaliseCheck.checked()) {
    rI.textContent = `${(rel * 100).toFixed(1)} %`;
    rRel.textContent = `100.0 % at 1 m`;
  } else {
    rI.textContent = `${I.toFixed(3)} (rel units)`;
    rRel.textContent = `${(rel * 100).toFixed(1)} % of 1 m`;
  }
}

function drawScene(d, s, I, rel) {
  const margin = 70;
  const sourceX = margin;
  const midY = height * 0.55;

  const detectorX = map(d, 0.25, 6.0, margin + 80, width - margin);

  stroke(60);
  line(sourceX, midY, detectorX, midY);

  noStroke();
  fill(200);
  circle(sourceX, midY, 18);

  fill(180);
  rectMode(CENTER);
  rect(detectorX, midY, 22, 40, 4);

  const labelY = 60;
  fill(220);
  textSize(14);
  textAlign(LEFT, TOP);
  text(`Distance: ${d.toFixed(2)} m`, margin, labelY);

  const shown = normaliseCheck.checked() ? rel : I;
  const barValue = normaliseCheck.checked() ? rel : I / intensity(s, 0.25);

  const barW = width - 2 * margin;
  const barH = 22;
  const barX = margin;
  const barY = 95;

  stroke(70);
  noFill();
  rectMode(CORNER);
  rect(barX, barY, barW, barH, 8);

  noStroke();
  const fillW = constrain(barValue, 0, 1) * barW;
  fill(138, 180, 255, 170);
  rect(barX, barY, fillW, barH, 8);

  fill(200);
  textAlign(LEFT, TOP);
  const barLabel = normaliseCheck.checked()
    ? `Intensity (normalised): ${(shown * 100).toFixed(1)} %`
    : `Intensity (relative units): ${shown.toFixed(3)}`;
  text(barLabel, barX, barY + 30);

  drawMiniGuide(margin, height - 140, d, rel);
}

function drawMiniGuide(x, y, d, rel) {
  fill(180);
  textSize(12);
  textAlign(LEFT, TOP);
  text("Rule of thumb check:", x, y);

  const lines = [
    "At 2 m, expect ~25% of 1 m",
    "At 3 m, expect ~11.1% of 1 m",
    `Your current: ${(rel * 100).toFixed(1)}% at ${d.toFixed(2)} m`
  ];

  fill(160);
  for (let i = 0; i < lines.length; i++) {
    text(lines[i], x, y + 18 + i * 16);
  }
}
