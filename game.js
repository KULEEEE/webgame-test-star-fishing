const get = selector => document.querySelector(selector);
const sea = get('.sea'), panel = get('.panel'), start = get('.start');
const targets = [...document.querySelectorAll('.target')];
const gold = targets[2], score = get('#score'), chain = get('#chain'), clock = get('.clock');
const duration = 20000, comboWindow = 1300, size = 54;
let points, streak, peak, lastCatch, goldUntil, nextGold, deadline = 0, timer, record = 0;
try { record = Number(localStorage.getItem('starFishingBest')) || 0; } catch {}
get('#best').textContent = record;

function place(target) {
  // Distinct cells keep every hit area reachable, including on small phones.
  const columns = Math.max(1, Math.floor((sea.clientWidth - 16) / 72));
  const rows = Math.max(1, Math.floor((sea.clientHeight - 60) / 72));
  const occupied = new Set(targets.filter(other => other !== target && !other.hidden).map(other => Number(other.dataset.cell)));
  const free = Array.from({length: columns * rows}, (_, i) => i).filter(i => !occupied.has(i));
  const choices = free.filter(i => i !== Number(target.dataset.cell));
  const pool = choices.length ? choices : free;
  const cell = pool[Math.floor(Math.random() * pool.length)] ?? 0;
  const cw = (sea.clientWidth - 16) / columns, ch = (sea.clientHeight - 60) / rows;
  target.dataset.cell = cell;
  target.style.left = (8 + cell % columns * cw + (cw - size) * Math.random()) + 'px';
  target.style.top = (48 + Math.floor(cell / columns) * ch + (ch - size) * Math.random()) + 'px';
}
function finish() {
  clearInterval(timer);
  deadline = 0;
  targets.forEach(target => target.hidden = true);
  const isRecord = points > record;
  record = Math.max(points, record);
  try { localStorage.setItem('starFishingBest', record); } catch {}
  get('#best').textContent = record;
  get('h2').textContent = isRecord ? '새 기록, ' + points + '점!' : points + '점을 낚았어요';
  panel.querySelector('p').textContent = '최장 연속 ' + peak + '회  ·  최고 기록 ' + record + '점';
  start.textContent = '다시 낚기';
  panel.hidden = false;
  start.focus({preventScroll:true});
}
function tick(now = performance.now()) {
  const left = Math.max(0, deadline - now);
  get('#time').textContent = Math.ceil(left / 1000);
  clock.style.transform = 'scaleX(' + left / duration + ')';
  if (!left) { finish(); return false; }
  if (streak && now - lastCatch > comboWindow) {
    streak = 0;
    chain.textContent = '연속 0';
  }
  if (!gold.hidden && now >= goldUntil) gold.hidden = true;
  if (now >= nextGold) {
    place(gold);
    gold.hidden = false;
    goldUntil = now + 1900;
    nextGold = now + 4400;
  }
  return true;
}
start.onclick = () => {
  const now = performance.now();
  points = streak = peak = lastCatch = 0;
  score.textContent = '0';
  chain.textContent = '연속 0';
  deadline = now + duration;
  nextGold = now + 2800;
  panel.hidden = true;
  for (const target of targets.slice(0,2)) {
    place(target);
    target.hidden = false;
  }
  targets[0].focus({preventScroll:true});
  tick(now);
  timer = setInterval(tick, 80);
};
for (const target of targets) {
  target.onclick = () => {
    const now = performance.now();
    if (!deadline || !tick(now) || target.hidden) return;
    lastCatch = now;
    streak++;
    peak = Math.max(streak, peak);
    const bonus = streak % 3 === 0;
    const gain = (target === gold ? 3 : 1) + (bonus ? 2 : 0);
    points += gain;
    score.textContent = points;
    chain.textContent = '연속 ' + streak + (bonus ? ' · 보너스!' : '');
    const burst = document.createElement('span');
    burst.className = 'burst';
    burst.setAttribute('aria-hidden','true');
    burst.textContent = '+' + gain;
    burst.style.left = (target.offsetLeft + 14) + 'px';
    burst.style.top = target.offsetTop + 'px';
    sea.append(burst);
    setTimeout(() => burst.remove(), 500);
    if (target === gold) {
      gold.hidden = true;
      targets[0].focus({preventScroll:true});
    } else place(target);
  };
}
new ResizeObserver(() => {
  paintBay(get('canvas'), sea.clientWidth, sea.clientHeight);
  targets.filter(target => !target.hidden).forEach(place);
}).observe(sea);
