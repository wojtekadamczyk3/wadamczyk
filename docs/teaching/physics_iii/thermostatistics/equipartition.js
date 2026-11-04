(() => {
  'use strict';
  const root = document.getElementById('equipartition-app');
  if (!root) return;
  const model = window.EquipartitionModel;
  const $ = id => document.getElementById('eq-' + id);
  const colors = {blue:'#2468c2', orange:'#c4651e', purple:'#8852a5', grey:'#8693a2', ink:'#596a7d'};
  const axes = {x:3, p:0.7, potential:10, integrand:0.25, mean:0.7, excitation:10, quantumU:0.7};
  const fmt = v => v !== 0 && Math.abs(v) < 0.01 ? v.toExponential(1) : Number(v.toPrecision(3)).toString();
  const settings = () => ({T:+$('temp').value, a:+$('stiffness').value, gap:+$('gap').value, q:$('quantum').checked});

  function plot(canvas, opts) {
    const w=canvas.clientWidth, h=canvas.clientHeight, dpr=window.devicePixelRatio||1;
    if (!w || !h) return;
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    const c=canvas.getContext('2d'); c.scale(dpr,dpr);
    const left=53, right=opts.rightMax !== undefined ? 53 : 18, top=29, bottom=42;
    const pw=w-left-right, ph=h-top-bottom;
    const X=x=>left+x/opts.xmax*pw;
    const Y=(y,max=opts.ymax)=>top+ph-y/max*ph;
    c.font='11px system-ui, sans-serif'; c.fillStyle=colors.ink;
    c.textAlign='left'; c.fillText(opts.ylabel,left,14);
    if(opts.rightLabel) { c.textAlign='right'; c.fillStyle=colors.orange; c.fillText(opts.rightLabel,left+pw,14); }
    for(let i=0;i<=4;i++) {
      const yy=top+ph*i/4;
      c.strokeStyle='#e4e9ef'; c.lineWidth=1; c.beginPath(); c.moveTo(left,yy); c.lineTo(left+pw,yy); c.stroke();
      c.fillStyle=colors.ink; c.textAlign='right'; c.fillText(fmt(opts.ymax*(1-i/4)),left-6,yy+4);
      if(opts.rightMax !== undefined) { c.textAlign='left'; c.fillStyle=colors.orange; c.fillText(fmt(opts.rightMax*(1-i/4)),left+pw+6,yy+4); }
    }
    c.strokeStyle='#8391a1'; c.strokeRect(left,top,pw,ph); c.fillStyle=colors.ink; c.textAlign='center';
    for(let i=0;i<=4;i++) {const x=opts.xmax*i/4; c.fillText(fmt(x),X(x),top+ph+17);}
    c.fillText(opts.xlabel,left+pw/2,h-4);
    c.save(); c.beginPath(); c.rect(left,top,pw,ph); c.clip();
    for(const line of opts.lines) {
      const maximum=line.right ? opts.rightMax : opts.ymax;
      c.beginPath(); c.strokeStyle=line.color; c.lineWidth=2; c.setLineDash(line.dash||[]);
      for(let i=0;i<=500;i++) {const x=opts.xmax*i/500, y=line.fn(x); if(i===0)c.moveTo(X(x),Y(y,maximum)); else c.lineTo(X(x),Y(y,maximum));}
      c.stroke();
      if(line.fill) {c.lineTo(X(opts.xmax),Y(0)); c.lineTo(X(0),Y(0)); c.closePath(); c.fillStyle=line.fill; c.fill();}
    }
    if(opts.stems) {
      c.setLineDash([]); c.strokeStyle=colors.purple; c.lineWidth=1.5;
      for(const point of opts.stems) {c.beginPath(); c.moveTo(X(point.energy),Y(0)); c.lineTo(X(point.energy),Y(point.contribution)); c.stroke();}
    }
    if(opts.marker !== undefined) {c.setLineDash([3,4]); c.strokeStyle=colors.ink; c.beginPath(); c.moveTo(X(opts.marker),top); c.lineTo(X(opts.marker),top+ph); c.stroke();}
    c.restore();
    // Draw boundary markers after restoring the clip, so the zero-level dot is visible.
    for(const point of opts.stems||[]) {if(point.contribution<=opts.ymax){c.fillStyle=colors.purple; c.beginPath(); c.arc(X(point.energy),Y(point.contribution),2.8,0,2*Math.PI); c.fill();}}
    for(const point of opts.dots||[]) {c.fillStyle=point.color; c.beginPath(); c.arc(X(point.x),Y(point.y),4,0,2*Math.PI); c.fill();}
  }

  function fit() {
    const {T,a,gap,q}=settings(), s=model.state(T,a,gap,q);
    axes.x=4*s.sigma;
    axes.p=s.density(0)*1.15;
    axes.potential=s.potential(axes.x)*1.05;
    axes.integrand=s.integrand(1/Math.sqrt(s.alpha))*1.2;
    axes.mean=s.meanU*1.25;
    axes.excitation=Math.max(5*gap,10*T);
    axes.quantumU=Math.max(s.thermalU*1.25,1e-4);
    update();
  }

  function update() {
    const {T,a,gap,q}=settings(), s=model.state(T,a,gap,q);
    $('gap').disabled=!q;
    $('temp-value').textContent=T.toFixed(2); $('stiffness-value').textContent=a.toFixed(2); $('gap-value').textContent=gap.toFixed(2);
    $('model-note').textContent=q ? `Quantum oscillator: a and Δ set the mass m = 2a/Δ² = ${fmt(s.mass)} (ℏ = kB = 1). Position remains continuous.` : 'Classical oscillator: each quadratic energy term contributes T/2 (kB = 1).';
    plot($('position'),{xmax:axes.x,ymax:axes.p,rightMax:axes.potential,xlabel:'position x ≥ 0',ylabel:'probability / length',rightLabel:'potential energy',lines:[{fn:s.density,color:colors.blue},{fn:s.potential,color:colors.orange,right:true}]});
    const clipped=s.density(0)>axes.p || 4*s.sigma>axes.x*1.01 || s.potential(axes.x)>axes.potential;
    $('position-note').textContent=`Only the positive half is shown; p(x) is normalized over all x. ${clipped ? 'Some of the curves extend beyond the axes; use Fit to see their full shapes.' : 'The negative half is its mirror image.'}`;
    if(q) {
      const stems=model.levels(T,gap,axes.excitation);
      const shown=stems.reduce((sum,p)=>sum+p.contribution,0);
      const missing=s.thermalU>0 ? Math.max(0,(1-shown/s.thermalU)*100) : 0;
      $('contribution-title').textContent='Level contributions above the ground state';
      $('contribution-label').innerHTML='<span class="eq-purple">━● Pₙ nΔ/2</span> &nbsp; <span class="eq-orange">╌╌ sum over all levels = Uth</span>';
      $('contribution-note').textContent=`Horizontal axis: excitation energy nΔ, not position. Sum the heights, not the area. ${missing>0.01 ? `${missing.toFixed(2)}% of the sum is beyond this window. ` : ''}${s.thermalU>axes.quantumU ? 'The mean exceeds the vertical range; use Fit. ' : ''}The n = 0 contribution is zero.`;
      $('integrand').setAttribute('aria-label','Discrete contributions to potential energy above the ground state versus excitation energy');
      plot($('integrand'),{xmax:axes.excitation,ymax:axes.quantumU,xlabel:'excitation energy εₙ = nΔ',ylabel:'energy contribution',stems,lines:[{fn:()=>s.thermalU,color:colors.orange,dash:[6,4]}]});
    } else {
      $('contribution-title').textContent='Contributions to mean potential energy';
      $('contribution-label').innerHTML='<span class="eq-purple">━━ p(x)U(x), left</span> &nbsp; <span class="eq-orange">╌╌ ⟨U⟩, right</span>';
      $('contribution-note').textContent='Twice the positive-half area gives ⟨U⟩ = T/2. The dashed mean uses the right energy axis.'+(s.meanU>axes.mean||s.integrand(1/Math.sqrt(s.alpha))>axes.integrand ? ' Some values exceed the axes; use Fit.' : '');
      $('integrand').setAttribute('aria-label','Probability density times potential energy versus position, with mean on a separate energy axis');
      plot($('integrand'),{xmax:axes.x,ymax:axes.integrand,rightMax:axes.mean,xlabel:'position x ≥ 0',ylabel:'energy / length',rightLabel:'mean energy',lines:[{fn:s.integrand,color:colors.purple,fill:'#8852a518'},{fn:()=>s.meanU,color:colors.orange,right:true,dash:[6,4]}]});
    }
    const thermal=t=>q ? model.thermalEnergy(t,gap) : t;
    plot($('energy'),{xmax:5,ymax:5.2,xlabel:'temperature T',ylabel:'energy above ground',marker:T,dots:[{x:T,y:s.excitation,color:colors.blue},{x:T,y:s.thermalU,color:colors.orange}],lines:[{fn:t=>t,color:colors.grey,dash:[5,4]},{fn:t=>t/2,color:colors.grey,dash:[5,4]},{fn:thermal,color:colors.blue},{fn:t=>thermal(t)/2,color:colors.orange}]});
    $('result').textContent=`Above ground: Eth = ${fmt(s.excitation)}, Uth = ${fmt(s.thermalU)}. Absolute means: ⟨H⟩ = ${fmt(s.total)}, ⟨U⟩ = ${fmt(s.meanU)}. Ground-state values: E₀ = ${fmt(s.ground)}, U₀ = ${fmt(s.ground/2)}.`;
  }
  ['temp','stiffness','gap','quantum'].forEach(id=>$(id).addEventListener('input',update));
  $('fit').addEventListener('click',fit);
  if(window.ResizeObserver) new ResizeObserver(update).observe(root); else window.addEventListener('resize',update);
  fit();
})();
