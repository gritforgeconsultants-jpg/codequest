// Parametric trefoil with a tube built in the moving normal plane.
export function sculpture(canvas, toggle) {
  const ctx=canvas.getContext('2d'), {sin,cos,PI}=Math;
  const point=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)];
  const unit=v=>v.map(x=>x/Math.hypot(...v));
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
  const rings=Array.from({length:144},(_,i)=>{
    const t=i*PI/72,p=point(t),v=unit(point(t+.001).map((x,k)=>x-p[k]));
    const n=unit(cross(v,[0,0,1])),b=cross(v,n);
    return Array.from({length:16},(_,j)=>p.map((x,k)=>x+.46*(n[k]*cos(j*PI/8)+b[k]*sin(j*PI/8))));
  });
  let paused=localStorage.cqMotion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
  let phase=0,last=0,tilt=0;
  function draw(){
    const w=canvas.width=700,h=canvas.height=480;
    ctx.font='15px monospace';
    for(let i=0;i<42;i++)for(let j=0;j<28;j++){
      const y=(j*18+phase*(45+i%7*11)+i*71)%540;
      ctx.fillStyle='rgba(53,255,134,'+(.31*(j/28)**4)+')';
      ctx.fillText('01アイウカキスネハ7<>λ'[(i*7+j*3+Math.floor(phase))%13],i*17,y);
    }
    const t=phase*.19+tilt;
    const mesh=rings.map(row=>row.map(([x,y,z])=>{
      const u=x*cos(t)-y*sin(t),v=x*sin(t)+y*cos(t);
      return [350+62*u,234+62*(.79*v-.61*z),.61*v+.79*z];
    }));
    const faces=[];
    mesh.forEach((row,i)=>row.forEach((p,j)=>{
      const next=mesh[(i+1)%mesh.length],k=(j+1)%16;
      faces.push([p,row[k],next[k],next[j]]);
    }));
    for(const face of faces.sort((a,b)=>a[0][2]-b[0][2])){
      const light=Math.min(1,.61+face[0][2]*.15);
      ctx.beginPath();face.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();
      ctx.fillStyle='#032114';ctx.fill();ctx.strokeStyle='rgba(79,255,149,'+light+')';ctx.lineWidth=1.45;ctx.stroke();
    }
    toggle.textContent=paused?'▷ Motion':'Ⅱ Motion';
  }
  canvas.onpointermove=e=>{tilt=e.offsetX/canvas.clientWidth-.5;if(paused)draw()};
  function tick(now){
    if(!canvas.isConnected||paused)return;
    if(now-last>48){phase+=Math.min(100,now-last)/1000;last=now;draw()}
    requestAnimationFrame(tick);
  }
  toggle.onclick=()=>{paused=!paused;localStorage.cqMotion=paused?'off':'on';draw();if(!paused)requestAnimationFrame(tick)};
  draw();requestAnimationFrame(tick);
}
