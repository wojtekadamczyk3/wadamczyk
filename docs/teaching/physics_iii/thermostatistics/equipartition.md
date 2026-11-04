# Equipartition theorem

For a classical system in thermal equilibrium, each independent quadratic term in the Hamiltonian contributes $\tfrac12 k_B T$ when its coordinate is integrated over the full real line. For a one-dimensional harmonic oscillator,

$$
H(x,p)=\frac{p^2}{2m}+ax^2,\qquad
\langle U\rangle=\langle K\rangle=\frac{k_BT}{2},\qquad
\langle H\rangle=k_BT.
$$

Increasing the stiffness $a$ narrows the position distribution without changing the classical mean energy at fixed temperature. These are equilibrium distributions, not trajectories of a particle. The simulation uses units with $k_B=\hbar=1$.

<style>
.eq-app { border: 1px solid #cbd5e1; border-radius: 14px; padding: 18px; margin: 1.5em 0; background: #fff; color: #263952; }
.eq-controls { display: grid; grid-template-columns: repeat(auto-fit,minmax(190px,1fr)); gap: 12px 22px; margin-bottom: 14px; }
.eq-control { display: flex; flex-direction: column; gap: 3px; font-size: .85rem; }
.eq-control label { display: flex; justify-content: space-between; gap: 1em; font-weight: 600; }
.eq-control input[type=range] { width: 100%; accent-color: #346dc0; }
.eq-check { display: flex; align-items: center; gap: 8px; font-size: .85rem; font-weight: 600; }
.eq-plots { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; }
.eq-plot { border: 1px solid #dce3ec; border-radius: 9px; padding: 8px; min-width: 0; }
.eq-plot:last-child { grid-column: 1 / -1; }
@media (max-width: 700px) { .eq-plots { grid-template-columns: 1fr; } .eq-plot:last-child { grid-column: auto; } }
.eq-plot h3 { font-size: .9rem; margin: 2px 4px 0; color: #263952; }
.eq-plot canvas { display: block; width: 100%; height: 285px; }
.eq-legend { font-size: .75rem; line-height: 1.6; margin: 3px 4px; }
.eq-result { font-size: .85rem; margin: 12px 0 0; }
.eq-blue { color: #2468c2; } .eq-orange { color: #c4651e; } .eq-purple { color: #8852a5; } .eq-grey { color: #596a7d; }
.eq-fit { margin: 0 0 12px; padding: 5px 10px; border: 1px solid #8498b1; border-radius: 5px; cursor: pointer; background: #f5f8fc; color: #263952; }
.eq-caption { font-size: .75rem; line-height: 1.5; margin: 8px 4px; min-height: 3em; }
.eq-model-note { font-size: .78rem; margin: 0 0 12px; }
</style>

<div class="eq-app" id="equipartition-app">
  <div class="eq-controls">
    <div class="eq-control"><label for="eq-temp">Temperature T <output id="eq-temp-value"></output></label><input id="eq-temp" type="range" min="0.05" max="5" step="0.05" value="1"></div>
    <div class="eq-control"><label for="eq-stiffness">Stiffness a <output id="eq-stiffness-value"></output></label><input id="eq-stiffness" type="range" min="0.2" max="4" step="0.05" value="1"></div>
    <div class="eq-control"><div class="eq-check"><input id="eq-quantum" type="checkbox"><label for="eq-quantum">Enable quantization</label></div><label for="eq-gap">Level spacing Δ = ℏω <output id="eq-gap-value"></output></label><input id="eq-gap" type="range" min="0.2" max="5" step="0.05" value="2" disabled></div>
  </div>
  <p class="eq-model-note" id="eq-model-note"></p>
  <button class="eq-fit" id="eq-fit" type="button">Fit upper plots to current values</button>
  <span class="eq-model-note">Axes stay fixed as you move the sliders.</span>
  <div class="eq-plots">
    <div class="eq-plot"><h3>Position density and potential</h3><canvas id="eq-position" role="img" aria-label="Continuous position probability density and potential versus non-negative position"></canvas><div class="eq-legend"><span class="eq-blue">━━ p(x), left</span> &nbsp; <span class="eq-orange">━━ U(x) = ax², right</span></div><p class="eq-caption" id="eq-position-note"></p></div>
    <div class="eq-plot"><h3 id="eq-contribution-title">Contributions to mean potential energy</h3><canvas id="eq-integrand" role="img" aria-label="Contributions to mean potential energy"></canvas><div class="eq-legend" id="eq-contribution-label"></div><p class="eq-caption" id="eq-contribution-note"></p></div>
    <div class="eq-plot"><h3>Energy above the ground state versus temperature</h3><canvas id="eq-energy" role="img" aria-label="Mean potential and total excitation energy versus temperature"></canvas><div class="eq-legend"><span class="eq-orange">━━ ⟨U⟩ − U₀</span> &nbsp; <span class="eq-blue">━━ ⟨H⟩ − E₀</span> &nbsp; <span class="eq-grey">╌╌ classical T/2 and T</span></div><p class="eq-caption">Points mark the selected temperature. Ground-state energy is subtracted here; both curves tend to zero as T → 0.</p></div>
  </div>
  <p class="eq-result" id="eq-result" aria-live="polite"></p>
</div>

## Classical position average

The normalized position density and its mean potential energy are

$$
p_{\mathrm{cl}}(x)=\sqrt{\frac{\beta a}{\pi}}e^{-\beta ax^2},\qquad
\langle U\rangle=\int_{-\infty}^{\infty}p_{\mathrm{cl}}(x)ax^2\,dx=\frac{1}{2\beta}.
$$

Only $x\geq0$ is displayed. By symmetry, twice the area under $p(x)U(x)$ on the positive half-line equals $\langle U\rangle$. A density times energy and an energy have different units: the classical panel's dashed mean uses the separate right-hand axis. See [Tong's discussion of classical equipartition](https://www.damtp.cam.ac.uk/user/tong/statphys/statmechhtml/S2.html).

## Quantum levels and thermal excitation

The oscillator has levels $E_n=(n+\tfrac12)\Delta$, where $\Delta=\hbar\omega$ and $a=m\omega^2/2$. Their equilibrium probabilities are

$$
P_n=(1-e^{-\beta\Delta})e^{-n\beta\Delta}.
$$

Define the mean **energy above the ground state** by

$$
E_{\mathrm{th}}=\langle H\rangle-E_0
=\frac{\Delta}{e^{\beta\Delta}-1},\qquad
U_{\mathrm{th}}=\langle U\rangle-U_0=\frac{E_{\mathrm{th}}}{2},
$$

where $E_0=\Delta/2$ and $U_0=\Delta/4$. The quantum contribution panel plots one stem at each excitation energy $\epsilon_n=n\Delta$, of height $P_n\epsilon_n/2$. **The sum of the stem heights is $U_{\mathrm{th}}$**; it is not an area under a position curve. The ground state contributes zero to this excitation energy. Increasing $\Delta$ moves the stems farther apart on this energy axis. The mean includes all levels, including any outside the visible window. These follow from the [harmonic-oscillator partition function in Cambridge's statistical mechanics notes, §3.4.1](https://www.damtp.cam.ac.uk/user/rrh1/notes/sphys.pdf).

Position remains continuous even when the energies are discrete. In the first panel the thermal quantum position density is

$$
p_{\mathrm{q}}(x)=\sqrt{\frac{\alpha}{\pi}}e^{-\alpha x^2},\qquad
\alpha=\frac{2a}{\Delta}\tanh\!\left(\frac{\beta\Delta}{2}\right).
$$

Its variance remains nonzero at zero temperature. Subtracting a constant ground-state energy does not remove these quantum fluctuations; the first panel still shows the physical potential $ax^2$. The relation $\langle U\rangle=\langle H\rangle/2$ and the position variance are derived in [Cambridge's thermal physics solutions, question 4](https://www.tcm.phy.cam.ac.uk/~nrc25/tp2-new/exams/TP2-2014-solutions.pdf).

The two controls $a$ and $\Delta$ specify a family of oscillators: in the chosen units, their mass is $m=2a/\Delta^2$, displayed when quantization is enabled. Changing $a$ at fixed $\Delta$ therefore also changes the mass. At fixed mass, the level spacing would instead grow as $\sqrt a$.

<script src="equipartition-model.js" defer></script>
<script src="equipartition.js" defer></script>
