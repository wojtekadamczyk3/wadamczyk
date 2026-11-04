const {test} = require('node:test');
const assert = require('node:assert/strict');
const model = require('../docs/teaching/physics_iii/thermostatistics/equipartition-model.js');

function close(actual, expected, relative=1e-9) {
  assert.ok(Math.abs(actual-expected) <= relative*Math.max(Math.abs(expected),1e-200), `${actual} != ${expected}`);
}
function integrate(fn, xmax) {
  const count=20000, dx=xmax/count;
  let sum=0;
  for(let i=0;i<count;i++) sum+=fn((i+0.5)*dx);
  return 2*sum*dx;
}

test('position densities normalize and reproduce the absolute energy by quadrature', () => {
  for(const q of [false,true]) for(const T of [0.05,1,5]) for(const a of [0.2,1,4]) for(const gap of [0.2,2,5]) {
    const s=model.state(T,a,gap,q);
    close(integrate(s.density,10*s.sigma),1);
    close(integrate(s.integrand,10*s.sigma),s.meanU);
    close(integrate(x=>x*x*s.density(x),10*s.sigma),s.sigma*s.sigma);
    assert.equal(s.integrand(0),0);
  }
});

test('Boltzmann level probabilities and excitation contributions reproduce analytic means', () => {
  for(const T of [0.05,1,5]) for(const gap of [0.2,2,5]) {
    const levels=model.levels(T,gap,Math.max(10*gap,50*T));
    close(levels.reduce((s,l)=>s+l.probability,0),1);
    close(levels.reduce((s,l)=>s+l.contribution,0),model.thermalEnergy(T,gap)/2);
    assert.equal(levels[0].contribution,0);
    for(let n=1;n<levels.length;n++) close(levels[n].energy-levels[n-1].energy,gap);
  }
});

test('classical equipartition is independent of stiffness, while widths change', () => {
  const soft=model.state(2,0.5,2,false), stiff=model.state(2,2,2,false);
  close(soft.total,2); close(stiff.meanU,1);
  close(soft.sigma/stiff.sigma,2);
});

test('zero-temperature excitation vanishes, but quantum ground-state fluctuations remain', () => {
  assert.equal(model.thermalEnergy(0,2),0);
  const s=model.state(0.001,1,2,true);
  close(s.total,1); close(s.meanU,0.5); close(s.sigma*s.sigma,0.5);
  close(model.levels(0,2,10)[0].probability,1);
});

test('quantum mean tends to classical equipartition as the energy gap closes', () => {
  const s=model.state(1,1,1e-6,true);
  close(s.total,1,1e-10);
  close(s.excitation,1,1e-6);
});

test('independent stiffness and spacing describe the displayed mass', () => {
  const s=model.state(1,3,2,true);
  close(2,Math.sqrt(2*3/s.mass));
});
