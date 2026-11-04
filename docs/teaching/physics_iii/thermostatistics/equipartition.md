# Equipartition theorem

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

<script src="equipartition-model.js" defer></script>
<script src="equipartition.js" defer></script>
