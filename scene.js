// The landscape stays in the canvas backing store between resizes.
function paintBay(canvas, w, h) {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const c = canvas.getContext('2d');
  c.scale(canvas.width / w, canvas.height / h);
  let seed = 816;
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function wash(top, bottom, colors) {
    const gradient = c.createLinearGradient(0, top, 0, bottom);
    colors.forEach(([offset, color]) => gradient.addColorStop(offset, color));
    return gradient;
  }
  const horizon = h * .66;
  c.fillStyle = wash(0, horizon, [[0,'#081731'],[.52,'#254963'],[1,'#629098']]);
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 2000; i++) {
    c.fillStyle = 'rgba(236,249,255,' + (.25 + random() * .65) + ')';
    c.fillRect(random()*w, random()*horizon, 1.3, 1.3);
  }
  for (let x = 0; x < w; x += 2) {
    const t = x/w, y = h*(.24 + .065*Math.sin(t*8) + .04*Math.sin(t*14));
    const top = y - h*(.12 + .05*Math.cos(t*18) + .02*random());
    c.fillStyle = wash(top,y,[[0,'#8372ea00'],[.65,'#78e2d21c'],[.95,'#79f6c93d'],[1,'#79f6c900']]);
    c.fillRect(x, top, 2, y-top);
  }
  const mx=w*.77, my=h*.27, r=Math.min(w,h)*.044;
  const glow=c.createRadialGradient(mx,my,r,mx,my,r*4);
  glow.addColorStop(0,'#ffe5a953');glow.addColorStop(1,'#ffe5a900');
  c.fillStyle=glow;c.fillRect(mx-4*r,my-4*r,r*8,r*8);
  c.fillStyle='#fff0c2';c.beginPath();c.arc(mx,my,r,0,Math.PI*2);c.fill();
  for(const [depth,color] of [[.14,'#3e626f'],[.085,'#224856'],[.05,'#173744']]){
    c.beginPath();c.moveTo(0,horizon);
    for(let x=0;x<w+12;x+=10){
      c.lineTo(x,horizon-depth*h*(.18+Math.abs(Math.sin(x/w*5+depth*40))*.76+random()*.14));
    }
    c.lineTo(w,horizon+2);c.lineTo(0,horizon+2);c.fillStyle=color;c.fill();
  }
  c.fillStyle=wash(horizon,h,[[0,'#427887'],[.28,'#265665'],[1,'#0c2d40']]);
  c.fillRect(0,horizon,w,h-horizon);
  for(let i=0;i<w*1.8;i++){
    const t=random(), x=random()*w;
    c.fillStyle=Math.abs(x-mx)<w*(.015+.09*t) ? '#fbd99c65' : '#a2e2e230';
    c.fillRect(x,horizon+t*(h-horizon),1+random()*(2+t*14),.6+t);
  }
  const lx=w*.16, ly=horizon-h*.045;
  c.fillStyle='#203645';c.fillRect(lx-2,ly-20,5,21);
  c.fillStyle='#ffdf9c';c.fillRect(lx-3,ly-21,7,4);
  c.fillStyle='#172c39';c.fillRect(lx-4,ly-23,9,2);
}
