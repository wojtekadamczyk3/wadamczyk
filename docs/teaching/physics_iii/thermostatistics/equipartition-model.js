/* One harmonic oscillator in a canonical ensemble; units k_B = hbar = 1. */
(function (root) {
  'use strict';
  function thermalEnergy(T, gap) {
    if (T === 0) return 0;
    return gap / Math.expm1(gap / T);
  }
  function state(T, a, gap, quantum) {
    if (!(T > 0 && a > 0 && gap > 0)) throw new RangeError('Positive T, a and gap required.');
    const excitation = quantum ? thermalEnergy(T, gap) : T;
    const ground = quantum ? gap / 2 : 0;
    const total = ground + excitation;
    const alpha = a / total;
    return {
      excitation, ground, total, meanU: total / 2, thermalU: excitation / 2,
      alpha, sigma: Math.sqrt(total / (2 * a)), mass: 2 * a / (gap * gap),
      density: x => Math.sqrt(alpha / Math.PI) * Math.exp(-alpha * x * x),
      potential: x => a * x * x,
      integrand: x => a * x * x * Math.sqrt(alpha / Math.PI) * Math.exp(-alpha * x * x)
    };
  }
  function levels(T, gap, maxEnergy) {
    const normalizer = T === 0 ? 1 : -Math.expm1(-gap / T);
    return Array.from({length: Math.floor(maxEnergy / gap + 1e-10) + 1}, (_, n) => {
      const energy = n * gap;
      const probability = T === 0 ? (n === 0 ? 1 : 0) : normalizer * Math.exp(-energy / T);
      return {n, energy, probability, contribution: probability * energy / 2};
    });
  }
  const api = {thermalEnergy, state, levels};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.EquipartitionModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
