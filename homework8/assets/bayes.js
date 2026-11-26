'use strict';

const priorSlider = document.getElementById('attack-prior');
const priorOutput = document.getElementById('prior-value');
const posteriorOutput = document.getElementById('posterior-value');

function updatePosterior() {
  const prior = Number(priorSlider.value) / 100;
  const sensitivity = 0.90;
  const falsePositiveRate = 0.05;
  const posterior = sensitivity * prior / (sensitivity * prior + falsePositiveRate * (1 - prior));
  priorOutput.textContent = `${(prior * 100).toFixed(1)}%`;
  posteriorOutput.textContent = `${(posterior * 100).toFixed(2)}%`;
}

if (priorSlider && priorOutput && posteriorOutput) {
  priorSlider.addEventListener('input', updatePosterior);
  updatePosterior();
}
