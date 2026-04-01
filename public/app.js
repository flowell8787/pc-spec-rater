'use strict';

// ===== 定数 =====
const ITEMS = [
  { key: 'cpu',     label: 'CPU',       icon: '🧠', angle: 315 },
  { key: 'gpu',     label: 'GPU',       icon: '🎮', angle:  45 },
  { key: 'memory',  label: 'メモリ',    icon: '💾', angle: 270 },
  { key: 'storage', label: 'ストレージ', icon: '💿', angle:  90 },
  { key: 'display', label: 'モニタ',    icon: '🖥️', angle: 180 },
];

// ===== DOM参照 =====
const scanBtn       = document.getElementById('scan-btn');
const statusText    = document.getElementById('status-text');
const overallPanel  = document.getElementById('overall-panel');
const overallTitle  = document.getElementById('overall-title');
const overallComment= document.getElementById('overall-comment');
const scoreBarCont  = document.getElementById('score-bar-container');
const cardsLayer    = document.getElementById('cards-layer');
const linesSvg      = document.getElementById('lines-svg');
const pcCenter      = document.getElementById('pc-center');
const diagramCont   = document.getElementById('diagram-container');

// ===== 状態 =====
let cards = {};
let lines = {};
let animFrameId = null;

// ===== メイン関数 =====
async function startScan() {
  scanBtn.disabled = true;
  setStatus('スキャン中… あなたのPCの秘密を暴いています 🔍', 'loading');
  pcCenter.classList.add('scanning');
  reset();

  try {
    const res = await fetch('/api/spec');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    setStatus('スキャン完了！ 診断結果をどうぞ 🎉', '');
    pcCenter.classList.remove('scanning');
    renderDiagram(data);
    renderOverall(data.evaluation.overall);
    scanBtn.disabled = false;
    scanBtn.querySelector('.btn-icon').textContent = '🔄';
    scanBtn.childNodes[1].textContent = ' 再診断する';
  } catch (err) {
    pcCenter.classList.remove('scanning');
    setStatus('取得に失敗しました: ' + err.message, 'error');
    scanBtn.disabled = false;
  }
}

// ===== リセット =====
function reset() {
  cardsLayer.innerHTML = '';
  linesSvg.innerHTML = '';
  cards = {};
  lines = {};
  overallPanel.classList.add('hidden');
  cancelAnimationFrame(animFrameId);
}

// ===== ダイアグラム描画 =====
function renderDiagram(data) {
  const cw = diagramCont.offsetWidth;
  const ch = diagramCont.offsetHeight;
  const cx = cw / 2;
  const cy = ch / 2;
  const radius = Math.min(cw, ch) * 0.38;

  ITEMS.forEach((item, idx) => {
    const rad = (item.angle * Math.PI) / 180;
    const tx = cx + radius * Math.cos(rad);
    const ty = cy + radius * Math.sin(rad);

    // カード生成
    const card = buildCard(item, data.evaluation[item.key]);
    card.style.left = tx + 'px';
    card.style.top  = ty + 'px';
    cardsLayer.appendChild(card);
    cards[item.key] = { el: card, tx, ty };

    // 線生成
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.classList.add('conn-line');
    linesSvg.appendChild(line);
    lines[item.key] = line;

    // カード位置を更新してから線のパスを計算
    updateLinePath(lines[item.key], cx, cy, tx, ty);

    // 時差アニメーション
    setTimeout(() => {
      lines[item.key].classList.add('drawn');
      setTimeout(() => {
        card.classList.add('visible');
      }, 400);
    }, idx * 150);
  });
}

// ===== カード生成 =====
function buildCard(item, eval_) {
  const card = document.createElement('div');
  card.className = 'eval-card';
  card.dataset.key = item.key;

  card.innerHTML = `
    <div class="card-header">
      <span class="card-icon">${item.icon}</span>
      <span class="card-label">${item.label}</span>
    </div>
    <div class="card-rating">${eval_.rating}</div>
    <div class="card-detail">${escHtml(eval_.detail)}</div>
    <div class="card-comment">${escHtml(eval_.comment)}</div>
    <div class="card-hint">タップで詳細 ▾</div>
  `;

  card.addEventListener('click', () => {
    const isOpen = card.classList.contains('detail-open');
    // 他を閉じる
    document.querySelectorAll('.eval-card.detail-open').forEach(c => c.classList.remove('detail-open'));
    if (!isOpen) card.classList.add('detail-open');
  });

  return card;
}

// ===== 線パス計算（中央→カードの曲線） =====
function updateLinePath(lineEl, cx, cy, tx, ty) {
  const dx = tx - cx;
  const dy = ty - cy;
  const mx = cx + dx * 0.5;
  const my = cy + dy * 0.5;
  // 軽いカーブ
  const ox = -dy * 0.15;
  const oy =  dx * 0.15;
  const d = `M ${cx} ${cy} Q ${mx + ox} ${my + oy} ${tx} ${ty}`;
  lineEl.setAttribute('d', d);
  const len = Math.hypot(dx, dy) + 50;
  lineEl.style.strokeDasharray = len;
  lineEl.style.strokeDashoffset = len;
}

// ===== 総合評価パネル =====
function renderOverall(overall) {
  overallTitle.textContent = `🏆 ${overall.title}`;
  overallComment.textContent = overall.comment;

  scoreBarCont.innerHTML = '';
  const labelMap = { cpu:'CPU', gpu:'GPU', memory:'メモリ', storage:'ストレージ', display:'モニタ' };

  Object.entries(overall.scores).forEach(([key, score]) => {
    const row = document.createElement('div');
    row.className = 'score-row';
    row.innerHTML = `
      <span class="score-name">${labelMap[key] || key}</span>
      <div class="score-bar-bg">
        <div class="score-bar-fill" data-score="${score}"></div>
      </div>
      <span class="score-val">${score}/5</span>
    `;
    scoreBarCont.appendChild(row);
  });

  overallPanel.classList.remove('hidden');

  // バーアニメーション
  requestAnimationFrame(() => {
    document.querySelectorAll('.score-bar-fill').forEach(bar => {
      const s = parseFloat(bar.dataset.score);
      bar.style.width = (s / 5 * 100) + '%';
    });
  });
}

// ===== ユーティリティ =====
function setStatus(msg, cls) {
  statusText.textContent = msg;
  statusText.className = cls;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ===== ウィンドウリサイズ時に線を再描画 =====
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (Object.keys(cards).length === 0) return;
    const cw = diagramCont.offsetWidth;
    const ch = diagramCont.offsetHeight;
    const cx = cw / 2;
    const cy = ch / 2;
    const radius = Math.min(cw, ch) * 0.38;

    ITEMS.forEach(item => {
      const rad = (item.angle * Math.PI) / 180;
      const tx = cx + radius * Math.cos(rad);
      const ty = cy + radius * Math.sin(rad);
      if (cards[item.key]) {
        cards[item.key].el.style.left = tx + 'px';
        cards[item.key].el.style.top  = ty + 'px';
        updateLinePath(lines[item.key], cx, cy, tx, ty);
        lines[item.key].style.strokeDashoffset = '0';
      }
    });
  }, 100);
});
