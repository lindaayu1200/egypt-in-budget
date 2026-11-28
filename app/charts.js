import { showTip, hideTip } from './tooltip.js';
import { EGP } from './format.js';

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (name, attrs={}, children=[]) => {
  const n = document.createElementNS(NS, name);
  for (const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
  for (const c of children) n.append(c);
  return n;
};

function wrap(svg, h=260) {
  const box = document.createElement('div');
  box.className = 'chart-box';
  box.style.height = h + 'px';
  svg.setAttribute('width','100%'); svg.setAttribute('height', h);
  svg.style.display='block';
  box.appendChild(svg);
  requestAnimationFrame(()=>box.classList.add('drawn'));
  return box;
}

function axes(svg, W,H,pad,maxY, yLabelFmt=(v)=>v) {
  const g = svgEl('g',{class:'axes'});
  const ticks = 4;
  for (let i=0;i<=ticks;i++) {
    const v = maxY * i / ticks;
    const y = pad.t + (H-pad.t-pad.b) * (1-i/ticks);
    g.append(svgEl('line',{x1:pad.l,x2:W-pad.r,y1:y,y2:y,class:'grid'}));
    const t = svgEl('text',{x:pad.l-8,y:y+4,'text-anchor':'end',class:'axis-text'});
    t.textContent = yLabelFmt(v);
    g.append(t);
  }
  svg.append(g);
}

export function lineChart({labels, series, height=280, yFmt=v=>v, valueFmt=v=>v}) {
  const W=700,H=height,pad={l:52,r:16,t:16,b:34};
  const innerW=W-pad.l-pad.r, innerH=H-pad.t-pad.b;
  const maxY = Math.max(1, ...series.flatMap(s=>s.values));
  const svg = svgEl('svg',{viewBox:`0 0 ${W} ${H}`, class:'chart-svg'});
  axes(svg,W,H,pad,maxY,yFmt);
  labels.forEach((lb,i)=>{
    const x = pad.l + innerW * (i/(labels.length-1||1));
    const t = svgEl('text',{x,y:H-10,'text-anchor':'middle',class:'axis-text'}); t.textContent=lb; svg.append(t);
  });
  series.forEach(s=>{
    const pts = s.values.map((v,i)=>[pad.l+innerW*(i/(labels.length-1||1)), pad.t+innerH*(1-v/maxY)]);
    const d = pts.map((p,i)=>`${i?'L':'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const path = svgEl('path',{d,fill:'none',stroke:s.color||'#d4a24e','stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round',class:'draw-path'});
    const len = 2000; path.style.strokeDasharray=len; path.style.strokeDashoffset=len;
    svg.append(path);
    requestAnimationFrame(()=>{ path.style.transition='stroke-dashoffset 1.2s ease'; path.style.strokeDashoffset='0'; });
    pts.forEach((p,i)=>{
      const c = svgEl('circle',{cx:p[0],cy:p[1],r:10,fill:'transparent',class:'hit'});
      c.addEventListener('mousemove',(e)=>showTip(e.clientX,e.clientY,`<b>${labels[i]}</b><br><span style="color:${s.color}">${s.name}</span>: ${valueFmt(s.values[i])}`));
      c.addEventListener('mouseleave',hideTip);
      svg.append(c);
      svg.append(svgEl('circle',{cx:p[0],cy:p[1],r:3,fill:s.color,class:'dot'}));
    });
  });
  return wrap(svg,height);
}

export function barChart({labels, values, height=280, color='#d4a24e', yFmt=v=>v, valueFmt=v=>v}) {
  const W=700,H=height,pad={l:52,r:16,t:16,b:44};
  const innerW=W-pad.l-pad.r, innerH=H-pad.t-pad.b;
  const maxY = Math.max(1,...values);
  const svg = svgEl('svg',{viewBox:`0 0 ${W} ${H}`, class:'chart-svg'});
  axes(svg,W,H,pad,maxY,yFmt);
  const bw = innerW / values.length * 0.62;
  values.forEach((v,i)=>{
    const x = pad.l + innerW*(i+0.5)/values.length - bw/2;
    const bh = innerH*(v/maxY);
    const y = pad.t + innerH - bh;
    const r = svgEl('rect',{x,y:pad.t+innerH,width:bw,height:0,rx:4,fill:color,class:'bar'});
    r.style.transition='y .8s ease,height .8s ease'; r.style.transitionDelay=(i*40)+'ms';
    requestAnimationFrame(()=>{ r.setAttribute('y',y); r.setAttribute('height',Math.max(0,bh)); });
    r.addEventListener('mousemove',(e)=>showTip(e.clientX,e.clientY,`<b>${labels[i]}</b><br>${valueFmt(v)}`));
    r.addEventListener('mouseleave',hideTip);
    svg.append(r);
    const t = svgEl('text',{x:x+bw/2,y:H-10,'text-anchor':'middle',class:'axis-text'}); t.textContent=labels[i]; svg.append(t);
  });
  return wrap(svg,height);
}

export function donutChart({items, height=280, valueFmt=v=>v}) {
  const W=700,H=height,cx=180,cy=H/2,r=90,ir=54;
  const total = items.reduce((s,i)=>s+Number(i.value||0),0) || 1;
  const svg = svgEl('svg',{viewBox:`0 0 ${W} ${H}`, class:'chart-svg'});
  let a = -Math.PI/2;
  items.forEach((it,i)=>{
    const frac = Number(it.value)/total;
    const a2 = a + frac*Math.PI*2;
    const large = frac>0.5?1:0;
    const p = (ang,rad)=>[cx+Math.cos(ang)*rad, cy+Math.sin(ang)*rad];
    const [x1,y1]=p(a,r),[x2,y2]=p(a2,r),[x3,y3]=p(a2,ir),[x4,y4]=p(a,ir);
    const d = `M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${ir} ${ir} 0 ${large} 0 ${x4} ${y4} Z`;
    const path = svgEl('path',{d,fill:it.color||'#d4a24e',opacity:'0.92',class:'donut-slice'});
    path.style.transformOrigin=`${cx}px ${cy}px`;
    path.style.transition='transform .4s ease, opacity .4s ease';
    path.addEventListener('mousemove',(e)=>{ path.style.transform='scale(1.03)'; path.style.opacity='1'; showTip(e.clientX,e.clientY,`<b>${it.label}</b><br>${valueFmt(it.value)} (${(frac*100).toFixed(1)}%)`); });
    path.addEventListener('mouseleave',()=>{ path.style.transform=''; path.style.opacity='0.92'; hideTip(); });
    svg.append(path);
    a=a2;
  });
  const center = svgEl('text',{x:cx,y:cy+5,'text-anchor':'middle',class:'donut-center'}); center.textContent='100%'; svg.append(center);
  // legend
  items.forEach((it,i)=>{
    const ly = 30 + i*24;
    svg.append(svgEl('rect',{x:330,y:ly-10,width:12,height:12,rx:3,fill:it.color}));
    const t = svgEl('text',{x:350,y:ly,class:'legend-text'}); t.textContent=`${it.label} — ${valueFmt(it.value)}`; svg.append(t);
  });
  return wrap(svg,height);
}

export function sparkline(values, {width=220,height=56,color='#d4a24e'}={}) {
  const max=Math.max(1,...values), min=Math.min(0,...values);
  const pad=4, iw=width-pad*2, ih=height-pad*2;
  const pts=values.map((v,i)=>[pad+iw*(i/(values.length-1||1)), pad+ih*(1-(v-min)/(max-min||1))]);
  const d=pts.map((p,i)=>`${i?'L':'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area=d+` L ${pts.at(-1)[0].toFixed(1)} ${height-pad} L ${pts[0][0].toFixed(1)} ${height-pad} Z`;
  const svg=svgEl('svg',{viewBox:`0 0 ${width} ${height}`,width,height,class:'spark'});
  svg.append(svgEl('path',{d:area,fill:color,opacity:'0.12'}));
  const path=svgEl('path',{d,fill:'none',stroke:color,'stroke-width':'2'});
  svg.append(path);
  return svg;
}
