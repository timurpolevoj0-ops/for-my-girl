/* Для тебя — мини-квиз + сердечко из кода */
(() => {
'use strict';

/* ================= ВОПРОСЫ ================= */
/* answer: true — утверждение верное, false — неверное */
const QUESTIONS = [
  { q: 'Я всегда первым пишу тебе «доброе утро»?', answer: true,
    why: 'Каждое утро начинается с тебя.' },
  { q: 'Мой любимый цвет — красный?', answer: false,
    why: 'На самом деле мой любимый цвет — тот, что тебе к лицу.' },
  { q: 'Я помню дату нашей первой встречи?', answer: true,
    why: 'Этот день я не забуду никогда.' },
  { q: 'Я умею готовить только яичницу?', answer: false,
    why: 'Я умею готовить больше — но ты готовишь вкуснее.' },
  { q: 'Я люблю смотреть с тобой фильмы, даже скучные?', answer: true,
    why: 'Любой фильм рядом с тобой становится лучшим.' },
  { q: 'Я лучше высплюсь, чем пойду с тобой гулять?', answer: false,
    why: 'Сон подождёт. А вот ты — нет.' },
  { q: 'Я всегда замечаю, когда ты меняешь причёску?', answer: true,
    why: 'Ещё бы — я же смотрю на тебя чаще, чем в телефон.' },
  { q: 'Я боюсь пауков?', answer: false,
    why: 'Честно? Боюсь, но ты об этом никому не рассказывай' },
  { q: 'Мне нравится, когда ты засыпаешь у меня на плече?', answer: true,
    why: 'Это моё любимое чувство на свете.' },
  { q: 'Я люблю тебя больше, чем себя?', answer: true,
    why: 'И это самый главный ответ из всех.' },
];

const TOTAL = QUESTIONS.length;

const VERDICTS = [
  { min: 10, text: 'Ты знаешь меня на 10 из 10. Ты — моя вселенная.' },
  { min: 8,  text: 'Почти идеально! Ты правда очень внимательна.' },
  { min: 6,  text: 'Хороший результат — как и должно быть у любимых.' },
  { min: 4,  text: 'Есть что подтянуть… но я всё равно твой.' },
  { min: 0,  text: 'Ладно, будет повод узнать друг друга ещё лучше.' },
];

/* ================= DOM ================= */
const el = (id) => document.getElementById(id);
const screens = { intro: el('intro'), quiz: el('quiz'), final: el('final') };
const qEl = el('question'), qNum = el('qNum'), progressFill = el('progressFill');
const feedback = el('feedback');
const btns = Array.from(document.querySelectorAll('.ans'));

let index = 0, score = 0, locked = false, started = false;

function showScreen(name) {
  Object.keys(screens).forEach((key) => screens[key].classList.toggle('hidden', key !== name));
}

function renderQuestion() {
  const item = QUESTIONS[index];
  qEl.textContent = item.q;
  qNum.textContent = String(index + 1);
  progressFill.style.transform = 'scaleX(' + (index / TOTAL) + ')';
  feedback.textContent = '';
  feedback.className = 'feedback';
  locked = false;
  btns.forEach((b) => {
    b.disabled = false;
    b.classList.remove('chosen', 'good', 'bad', 'reveal');
  });
}

function answer(chosen) {
  if (locked) return;
  locked = true;
  const item = QUESTIONS[index];
  const correct = item.answer;
  const isRight = chosen === correct;

  if (isRight) {
    score++;
    feedback.textContent = 'Верно! ' + item.why;
    feedback.className = 'feedback good';
  } else {
    feedback.textContent = 'Мимо. Правильно — «' + (correct ? 'Да' : 'Нет') + '». ' + item.why;
    feedback.className = 'feedback bad';
  }

  btns.forEach((b) => {
    b.disabled = true;
    const val = b.dataset.val === 'true';
    if (val === correct) b.classList.add('reveal');
    if (val === chosen) b.classList.add('chosen', isRight ? 'good' : 'bad');
  });

  progressFill.style.transform = 'scaleX(' + ((index + 1) / TOTAL) + ')';

  setTimeout(() => {
    index++;
    if (index >= TOTAL) finish();
    else renderQuestion();
  }, 1500);
}

function finish() {
  showScreen('final');
  el('scoreNum').textContent = String(score);
  const verdict = VERDICTS.find((v) => score >= v.min) || VERDICTS[VERDICTS.length - 1];
  el('verdict').textContent = verdict.text;
  heartBurst();
}

function start() {
  index = 0; score = 0; started = true;
  showScreen('quiz');
  renderQuestion();
}

btns.forEach((b) => b.addEventListener('click', () => answer(b.dataset.val === 'true')));
el('startBtn').addEventListener('click', start);
el('againBtn').addEventListener('click', start);

/* ================= СЕРДЕЧКО ИЗ КОДА (canvas) ================= */
const canvas = el('heart');
const ctx = canvas.getContext('2d');
const TAU = Math.PI * 2;
const CODE_CHARS = ['<3', '{ }', '()', '=>', ';', '</>', '[]', '&&', '||', '!==', '++', '01', '//'];

let W = 0, H = 0, DPR = 1;
let points = [];
let glyphs = [];
let pulseBoost = 0;

function heartPoint(t) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { x, y: -y };
}

function buildHeart() {
  points = [];
  glyphs = [];
  const small = Math.min(W, H);
  const scale = small < 520 ? small * 0.034 : small * 0.021;

  const steps = 160;
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * TAU;
    const p = heartPoint(t);
    points.push({ x: W / 2 + p.x * scale, y: H / 2 + p.y * scale });
  }

  const step = Math.max(9, small * 0.026);
  for (let gy = 0; gy < H; gy += step * 0.8) {
    for (let gx = 0; gx < W; gx += step) {
      const nx = (gx - W / 2) / scale;
      const ny = -(gy - H / 2) / scale;
      const inside = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny <= 0;
      if (!inside) continue;
      glyphs.push({
        x: gx, y: gy,
        char: CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)],
        phase: Math.random() * TAU,
        speed: 0.6 + Math.random() * 1.4,
      });
    }
  }
}
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.floor(W * DPR);
  canvas.height = Math.floor(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  buildHeart();
}

function drawHeart(time) {
  ctx.clearRect(0, 0, W, H);
  const pulse = 1 + 0.045 * Math.sin(time * 2.2) + pulseBoost;
  const cx = W / 2, cy = H / 2;

  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.min(W, H) * 0.5);
  glow.addColorStop(0, 'rgba(255,77,141,0.16)');
  glow.addColorStop(0.5, 'rgba(155,107,255,0.06)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  ctx.translate(-cx, -cy);

  const fontBase = Math.max(7, Math.min(W, H) * (Math.min(W, H) < 520 ? 0.024 : 0.014));
  ctx.font = '700 ' + fontBase + 'px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const wave = 0.75 + 0.25 * Math.sin(time * 3 - i * 0.28);
    ctx.globalAlpha = wave;
    ctx.fillStyle = i % 5 === 0 ? '#ff8ab8' : '#ff4d8d';
    const ch = i % 3 === 0 ? '<3' : (i % 3 === 1 ? '{ }' : '=>');
    ctx.fillText(ch, p.x, p.y);
  }
  ctx.globalAlpha = 1;

  ctx.font = '700 ' + (fontBase * 0.85) + 'px "JetBrains Mono", monospace';
  for (const g of glyphs) {
    const breathe = 0.24 + 0.4 * (0.5 + 0.5 * Math.sin(time * g.speed + g.phase));
    ctx.globalAlpha = breathe;
    ctx.fillStyle = '#d9a8ff';
    ctx.fillText(g.char, g.x, g.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/* ================= ФОН: парящие символы ================= */
function spawnFloating() {
  const host = el('hearts');
  if (!host) return;
  const node = document.createElement('i');
  node.textContent = CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  node.style.left = Math.random() * 100 + 'vw';
  node.style.fontSize = (10 + Math.random() * 12) + 'px';
  const dur = 9 + Math.random() * 8;
  node.style.animationDuration = dur + 's';
  host.appendChild(node);
  setTimeout(() => node.remove(), dur * 1000 + 500);
}

function heartBurst() {
  pulseBoost = 0.35;
  for (let i = 0; i < 26; i++) setTimeout(spawnFloating, i * 90);
  setTimeout(() => { pulseBoost = 0; }, 900);
}

/* ================= LOOP ================= */
let last = performance.now();
let floatT = 0;

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (pulseBoost > 0) pulseBoost = Math.max(0, pulseBoost - dt * 0.5);
  drawHeart(now / 1000);
  if (!started || !screens.final.classList.contains('hidden')) {
    floatT += dt;
    if (floatT > 0.9) { floatT = 0; spawnFloating(); }
  }
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(loop);

})();
