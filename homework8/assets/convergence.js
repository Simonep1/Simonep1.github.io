'use strict';

// A small reproducible simulation for the Bernoulli example on this page.
const sizeInput = document.getElementById('sample-size');
const sdOutput = document.getElementById('theoretical-sd');
const probabilityOutput = document.getElementById('empirical-prob');
const meanCanvas = document.getElementById('mean-chart');
const standardCanvas = document.getElementById('standard-chart');
const successProbability = 0.6;
const repetitions = 1200;

function makeRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function simulate(sampleSize) {
  const random = makeRandom(826 + sampleSize);
  const means = [];
  const standardized = [];
  const theoreticalSD = Math.sqrt(successProbability * (1 - successProbability) / sampleSize);
  let outside = 0;

  for (let trial = 0; trial < repetitions; trial++) {
    let successes = 0;
    for (let j = 0; j < sampleSize; j++) {
      if (random() < successProbability) successes++;
    }
    const average = successes / sampleSize;
    means.push(average);
    standardized.push((average - successProbability) / theoreticalSD);
    if (Math.abs(average - successProbability) > 0.1000000001) outside++;
  }
  return { means, standardized, theoreticalSD, outside };
}

function drawHistogram(canvas, values, min, max, bins, isStandardized) {
  if (!canvas) return;
  const bounds = canvas.getBoundingClientRect();
  const width = Math.max(220, bounds.width);
  const height = Math.max(150, bounds.height);
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  const context = canvas.getContext('2d');
  if (!context) return;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);

  const left = 34, right = 12, top = 14, bottom = 31;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const counts = Array(bins).fill(0);
  for (const value of values) {
    const index = Math.floor((value - min) / (max - min) * bins);
    if (index >= 0 && index < bins) counts[index]++;
  }
  const binWidth = (max - min) / bins;
  const normalDensity = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const referenceMax = isStandardized ? repetitions * binWidth * normalDensity(0) : 0;
  const topCount = Math.max(1, ...counts, referenceMax) * 1.14;
  const x = value => left + (value - min) / (max - min) * chartWidth;
  const y = count => top + chartHeight - (count / topCount) * chartHeight;

  context.strokeStyle = '#26374c';
  context.lineWidth = 1;
  context.beginPath();
  for (let j = 0; j < 4; j++) {
    const gridY = top + chartHeight * j / 3;
    context.moveTo(left, gridY);
    context.lineTo(width - right, gridY);
  }
  context.stroke();

  context.fillStyle = '#7ce9c9';
  for (let bin = 0; bin < bins; bin++) {
    const barX = x(min + bin * binWidth);
    const barWidth = chartWidth / bins;
    const barY = y(counts[bin]);
    context.globalAlpha = 0.78;
    context.fillRect(barX + 1, barY, Math.max(1, barWidth - 2), top + chartHeight - barY);
  }
  context.globalAlpha = 1;

  if (isStandardized) {
    context.strokeStyle = '#a5bfff';
    context.lineWidth = 2;
    context.beginPath();
    for (let j = 0; j <= 170; j++) {
      const z = min + (max - min) * j / 170;
      const curveY = y(repetitions * binWidth * normalDensity(z));
      if (j === 0) context.moveTo(x(z), curveY);
      else context.lineTo(x(z), curveY);
    }
    context.stroke();
  } else {
    context.strokeStyle = '#a5bfff';
    context.lineWidth = 1.5;
    context.setLineDash([4, 4]);
    context.beginPath();
    context.moveTo(x(successProbability), top);
    context.lineTo(x(successProbability), top + chartHeight);
    context.stroke();
    context.setLineDash([]);
  }

  context.fillStyle = '#b7c5d6';
  context.font = '12px system-ui, sans-serif';
  context.textAlign = 'center';
  const labels = isStandardized ? [-3, 0, 3] : [0.3, 0.6, 0.9];
  labels.forEach(label => context.fillText(isStandardized ? String(label) : label.toFixed(1), x(label), height - 11));
  context.textAlign = 'right';
  context.fillText('0', left - 6, top + chartHeight + 4);
}

let lastSimulation = null;
function render() {
  if (!sizeInput) return;
  const n = Number(sizeInput.value);
  const result = simulate(n);
  lastSimulation = result;
  sdOutput.textContent = result.theoreticalSD.toFixed(4);
  probabilityOutput.textContent = `${(result.outside / repetitions * 100).toFixed(1)}%`;
  drawCharts();
}
function drawCharts() {
  if (!lastSimulation) return;
  drawHistogram(meanCanvas, lastSimulation.means, 0.25, 0.95, 28, false);
  drawHistogram(standardCanvas, lastSimulation.standardized, -3.6, 3.6, 32, true);
}

if (sizeInput && sdOutput && probabilityOutput && meanCanvas && standardCanvas) {
  sizeInput.addEventListener('change', render);
  window.addEventListener('resize', drawCharts);
  render();
}
