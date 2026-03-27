/* ══════════ UPLOAD ZONE ══════════ */
let uploadedFiles = [];

function handleDragOver(e) {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('uploadZone').classList.add('drag-over');
}

function handleDragLeave(e) {
  e.preventDefault();
  document.getElementById('uploadZone').classList.remove('drag-over');
}

function handleDrop(e) {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('uploadZone').classList.remove('drag-over');
  const files = e.dataTransfer.files;
  if (files.length) handleFiles(files);
}

function handleFiles(files) {
  uploadedFiles = [...uploadedFiles, ...Array.from(files)];
  renderThumbs();
  document.getElementById('uploadProgressArea').style.display = 'block';
  document.getElementById('uploadBarWrap').style.display = 'none';
  document.getElementById('uploadCountLabel').textContent = `${uploadedFiles.length} file${uploadedFiles.length > 1 ? 's' : ''} selected`;
  showToast(`📁 ${files.length} file(s) added — click "Start Upload" to continue`);
}

function renderThumbs() {
  const grid = document.getElementById('uploadThumbGrid');
  grid.innerHTML = '';
  uploadedFiles.forEach((file, i) => {
    const div = document.createElement('div');
    div.className = 'upload-thumb';
    div.id = `thumb-${i}`;
    const isImage = file.type.startsWith('image/');
    if (isImage) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = document.createElement('img');
        img.src = e.target.result;
        div.appendChild(img);
      };
      reader.readAsDataURL(file);
    } else {
      const icon = document.createElement('div');
      icon.className = 'thumb-icon';
      icon.textContent = file.name.endsWith('.zip') ? '🗜️' : file.type.startsWith('video/') ? '🎬' : '📄';
      const name = document.createElement('div');
      name.className = 'thumb-name';
      name.textContent = file.name;
      div.appendChild(icon);
      div.appendChild(name);
    }
    const rm = document.createElement('button');
    rm.className = 'thumb-remove';
    rm.textContent = '✕';
    rm.onclick = (e) => { e.stopPropagation(); removeFile(i); };
    div.appendChild(rm);
    grid.appendChild(div);
  });
}

function removeFile(idx) {
  uploadedFiles.splice(idx, 1);
  if (uploadedFiles.length === 0) {
    clearUpload();
  } else {
    renderThumbs();
    document.getElementById('uploadCountLabel').textContent = `${uploadedFiles.length} file(s) selected`;
  }
}

function clearUpload() {
  uploadedFiles = [];
  document.getElementById('uploadProgressArea').style.display = 'none';
  document.getElementById('uploadBarWrap').style.display = 'none';
  document.getElementById('fileInput').value = '';
}

function startUpload() {
  if (!uploadedFiles.length) return;
  const barWrap = document.getElementById('uploadBarWrap');
  const fill = document.getElementById('uploadBarFill');
  const pct = document.getElementById('uploadBarPct');
  const text = document.getElementById('uploadBarText');
  barWrap.style.display = 'block';
  let progress = 0;
  const total = uploadedFiles.length;
  text.textContent = `Uploading ${total} file(s) to workspace...`;
  const iv = setInterval(() => {
    progress += Math.random() * 8 + 4;
    if (progress >= 100) {
      progress = 100;
      clearInterval(iv);
      fill.style.width = '100%';
      pct.textContent = '100%';
      text.textContent = `✓ ${total} file(s) uploaded successfully`;
      // Mark thumbs as done
      uploadedFiles.forEach((_, i) => {
        const th = document.getElementById(`thumb-${i}`);
        if (th) th.classList.add('done-thumb');
      });
      showToast(`✅ ${total} file(s) uploaded! Added to dataset queue.`);
      // Update stat counter
      const totalEl = document.querySelector('.ss-val');
      if (totalEl) {
        const cur = parseInt(totalEl.textContent.replace(/,/g, '')) || 12847;
        const newVal = (cur + total).toLocaleString();
        totalEl.textContent = newVal;
      }
    } else {
      fill.style.width = progress + '%';
      pct.textContent = Math.round(progress) + '%';
    }
  }, 80);
}


function startTraining() {
  const btn = event.currentTarget;
  btn.textContent = '⏳ Initializing...';
  btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = '<span style="color:#87edea">▶ Training Running — Epoch 1/100</span>';
    showToast('🚀 Training started! YOLOv8-M · GPU: A100 · ETA: ~3h 20m');
    drawCharts();
    animateEpoch(btn);
  }, 800);
}

function animateEpoch(btn) {
  let ep = 1;
  const iv = setInterval(() => {
    ep++;
    if (ep > 5) { clearInterval(iv); return; }
    btn.innerHTML = `<span style="color:#87edea">▶ Training Running — Epoch ${ep}/100</span>`;
  }, 1200);
}

/* ══════════ MODULE SWITCHING ══════════ */
function switchModule(id, el) {
  event.preventDefault();
  document.querySelectorAll('.module-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('mod-' + id).classList.add('active');
  el.classList.add('active');
  const titles = {
    setup: '1. Project Setup',
    dataset: '2. Data Preparation',
    train: '3. Model Training',
    compile: '4. Hardware Optimization',
    deploy: '5. Real-World Deployment',
    loop: '6. Monitoring & Feedback Loop'
  };
  document.getElementById('breadcrumbPage').textContent = titles[id] || id;
  if (id === 'train') { setTimeout(drawCharts, 100); }
}

/* ══════════ BTN ACTIONS ══════════ */
function btnAction(btn, msg) {
  const original = btn.innerHTML;
  btn.classList.add('success');
  btn.innerHTML = '✓ ' + msg;
  showToast('✅ ' + msg);
  setTimeout(() => {
    btn.classList.remove('success');
    btn.innerHTML = original;
  }, 2800);
}

/* ══════════ STORAGE SELECT ══════════ */
function selectStorage(id) {
  ['aws','azure','local'].forEach(s => {
    document.getElementById('stg-'+s)?.classList.remove('selected');
  });
  document.getElementById('stg-'+id)?.classList.add('selected');
}

/* ══════════ HW SELECT ══════════ */
function selectHW(id) {
  ['jetson','intel','rk','hailo'].forEach(h => {
    document.getElementById('hw-'+h)?.classList.remove('selected');
  });
  document.getElementById('hw-'+id)?.classList.add('selected');
  showToast('🎯 Target set: ' + {
    jetson: 'NVIDIA Jetson Orin', intel: 'Intel OpenVINO',
    rk: 'Rockchip RK3588', hailo: 'Hailo-8'
  }[id]);
}

/* ══════════ TOAST ══════════ */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

/* ══════════ CONFUSION MATRIX ══════════ */
function buildConfusionMatrix() {
  const container = document.getElementById('confMatrix');
  if (!container) return;
  const labels = ['', 'Vehicle', 'Pedestrian', 'Moto', 'Sign'];
  const data = [
    [null, 'Vehicle', 'Pedestrian', 'Moto', 'Sign'],
    ['Vehicle', 94, 1, 6, 0],
    ['Pedestrian', 2, 91, 1, 0],
    ['Moto', 2, 1, 89, 0],
    ['Sign', 0, 0, 0, 97],
  ];
  container.innerHTML = '';
  data.forEach((row, ri) => {
    row.forEach((cell, ci) => {
      const div = document.createElement('div');
      div.className = 'cm-cell';
      if (ri === 0 || ci === 0) {
        div.classList.add('cm-label');
        div.style.fontSize = '8px';
        div.style.fontWeight = '600';
        div.style.color = '#4a6a7d';
        div.textContent = cell || '';
      } else {
        const val = parseInt(cell);
        if (ri === ci) {
          div.classList.add('cm-high');
        } else if (ri === 1 && ci === 3) {
          div.classList.add('cm-err');
        } else if (val > 0 && val < 50) {
          div.classList.add('cm-med');
        } else {
          div.classList.add('cm-low');
        }
        div.textContent = val + '%';
      }
      container.appendChild(div);
    });
  });
}

/* ══════════ CHART DRAWING ══════════ */
function drawCharts() {
  drawLossChart();
  drawMapChart();
}

function drawLossChart() {
  const canvas = document.getElementById('lossChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const pts = generateLossCurve(68);
  drawLine(ctx, pts, canvas.width, canvas.height, '#f87171', '#073a6f', false);
}

function drawMapChart() {
  const canvas = document.getElementById('mapChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const pts = generateMapCurve(68);
  drawLine(ctx, pts, canvas.width, canvas.height, '#87edea', '#073a6f', true);
}

function generateLossCurve(epochs) {
  const pts = [];
  for (let i = 0; i < epochs; i++) {
    const t = i / 100;
    pts.push(2.5 * Math.exp(-3.5 * t) + 0.28 + (Math.random() * 0.06 - 0.03));
  }
  return pts;
}

function generateMapCurve(epochs) {
  const pts = [];
  for (let i = 0; i < epochs; i++) {
    const t = i / 100;
    pts.push(0.15 + 0.76 * (1 - Math.exp(-6 * t)) - 0.02 * Math.random());
  }
  return pts;
}

function drawLine(ctx, pts, W, H, color, gradColor, invert) {
  const pad = 4;
  const minV = Math.min(...pts);
  const maxV = Math.max(...pts);
  const range = maxV - minV || 1;

  const normalized = pts.map(v =>
    invert
      ? 1 - (v - minV) / range
      : (v - minV) / range
  );

  const scaleX = (W - pad * 2) / (pts.length - 1);
  const scaleY = H - pad * 2;

  // area gradient
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, color + '33');
  grad.addColorStop(1, color + '00');

  ctx.beginPath();
  ctx.moveTo(pad, pad + normalized[0] * scaleY);
  for (let i = 1; i < normalized.length; i++) {
    const x = pad + i * scaleX;
    const y = pad + normalized[i] * scaleY;
    const px = pad + (i - 1) * scaleX;
    const py = pad + normalized[i - 1] * scaleY;
    ctx.bezierCurveTo(px + scaleX / 2, py, x - scaleX / 2, y, x, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.shadowColor = color;
  ctx.shadowBlur = 6;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // fill under
  ctx.lineTo(pad + (pts.length - 1) * scaleX, H - pad);
  ctx.lineTo(pad, H - pad);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
}

/* ══════════ INIT ══════════ */
document.addEventListener('DOMContentLoaded', () => {
  buildConfusionMatrix();
  setTimeout(drawCharts, 200);
});

/* ══════════════════════════════════════
   MODAL SYSTEM
══════════════════════════════════════ */
function openModal(id) {
  document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
  document.getElementById(id).style.display = 'flex';
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(e) {
  if (e && e.target !== document.getElementById('modalOverlay')) return;
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
  if (abInterval) { clearInterval(abInterval); abInterval = null; }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ══════════════════════════════════════
   ① LABEL MANAGER
══════════════════════════════════════ */
const defaultLabels = [
  { name: 'Vehicle',      color: '#62d0ec', count: 4821 },
  { name: 'Pedestrian',   color: '#87edea', count: 2903 },
  { name: 'Motorcycle',   color: '#398dca', count: 1240 },
  { name: 'Traffic Sign', color: '#073a6f', count: 240  },
];
let labelData = JSON.parse(localStorage.getItem('aero_labels') || 'null') || [...defaultLabels];

function initLabels() {
  renderLabels();
  document.getElementById('newLabelName').focus();
}

function renderLabels() {
  const list = document.getElementById('labelList');
  if (!labelData.length) {
    list.innerHTML = '<div class="label-empty">No labels yet — add your first class above.</div>';
    return;
  }
  list.innerHTML = labelData.map((l, i) => `
    <div class="label-item">
      <div class="label-swatch" style="background:${l.color}"></div>
      <span class="label-name">${l.name}</span>
      <span class="label-count">${l.count.toLocaleString()} annotations</span>
      <button class="label-del" onclick="deleteLabel(${i})" title="Delete">✕</button>
    </div>`).join('');
}

function addLabel() {
  const name = document.getElementById('newLabelName').value.trim();
  if (!name) { showToast('⚠️ Enter a class name first'); return; }
  if (labelData.find(l => l.name.toLowerCase() === name.toLowerCase())) {
    showToast('⚠️ Label already exists'); return;
  }
  const color = document.getElementById('newLabelColor').value;
  labelData.push({ name, color, count: 0 });
  document.getElementById('newLabelName').value = '';
  renderLabels();
  showToast(`✅ Class "${name}" added`);
}

function deleteLabel(i) {
  const name = labelData[i].name;
  labelData.splice(i, 1);
  renderLabels();
  showToast(`🗑️ Removed class "${name}"`);
}

function saveLabels() {
  localStorage.setItem('aero_labels', JSON.stringify(labelData));
  closeModal();
  showToast(`✅ ${labelData.length} labels saved to project`);
}

/* ══════════════════════════════════════
   ② AI AUTO-BOX
══════════════════════════════════════ */
let abInterval = null;
let abDoneCount = 0;
const TOTAL_IMGS = 12847;

function resetAutobox() {
  abDoneCount = 0;
  document.getElementById('abIdle').style.display = 'block';
  document.getElementById('abRunning').style.display = 'none';
  document.getElementById('abFill').style.width = '0%';
  document.getElementById('abDone').textContent = '0';
  document.getElementById('abStartBtn').disabled = false;
  document.getElementById('abStartBtn').innerHTML = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
    Start Auto-boxing`;
  if (abInterval) { clearInterval(abInterval); abInterval = null; }
}

function startAutobox() {
  const btn = document.getElementById('abStartBtn');
  btn.disabled = true;
  btn.textContent = '⏳ Initializing AI Model...';

  // build grid
  const grid = document.getElementById('abAnimGrid');
  grid.innerHTML = Array(24).fill('<div class="ab-cell"></div>').join('');
  const cells = grid.querySelectorAll('.ab-cell');

  setTimeout(() => {
    document.getElementById('abIdle').style.display = 'none';
    document.getElementById('abRunning').style.display = 'block';
    btn.textContent = '🤖 Running...';
    let cellIdx = 0;
    abInterval = setInterval(() => {
      const step = Math.floor(Math.random() * 180 + 120);
      abDoneCount = Math.min(abDoneCount + step, TOTAL_IMGS);
      const pct = abDoneCount / TOTAL_IMGS;
      document.getElementById('abFill').style.width = (pct * 100) + '%';
      document.getElementById('abDone').textContent = abDoneCount.toLocaleString();
      // animate cells
      if (cellIdx < cells.length) {
        if (cellIdx > 0) cells[cellIdx - 1].classList.remove('processing');
        cells[cellIdx].classList.add('processing');
        setTimeout(() => {
          cells[cellIdx].classList.remove('processing');
          cells[cellIdx].classList.add('done');
        }, 400);
        cellIdx++;
      }
      if (abDoneCount >= TOTAL_IMGS) {
        clearInterval(abInterval); abInterval = null;
        Array.from(cells).forEach(c => { c.classList.remove('processing'); c.classList.add('done'); });
        btn.innerHTML = '✅ Auto-boxing Complete!';
        showToast('🤖 AI Auto-boxing done! 12,847 images annotated.');
      }
    }, 280);
  }, 800);
}

/* ══════════════════════════════════════
   ③ REVIEW DATASET
══════════════════════════════════════ */
const reviewScenes = ['🌆','🌉','🚦','🛣️','🚗','🏙️','🌃','🌁','🚧','🛤️','🌄','🌇'];
const reviewBoxColors = ['#62d0ec','#87edea','#398dca','#f59e0b'];
const reviewBoxLabels = ['Car','Person','Moto','Sign'];
let reviewStates = [];

function buildReviewGrid() {
  const grid = document.getElementById('reviewGrid');
  reviewStates = Array(36).fill(null).map((_, i) => ({
    scene: reviewScenes[i % reviewScenes.length],
    status: i < 28 ? 'ok' : i < 33 ? 'issue' : null,
    boxes: Array(Math.floor(Math.random() * 3) + 1).fill(null).map(() => ({
      left: 10 + Math.random() * 50, top: 10 + Math.random() * 50,
      w: 20 + Math.random() * 25, h: 20 + Math.random() * 25,
      cls: Math.floor(Math.random() * 4)
    }))
  }));
  renderReviewGrid('all');
}

function renderReviewGrid(filter) {
  const grid = document.getElementById('reviewGrid');
  grid.innerHTML = reviewStates
    .filter(r => filter === 'all' || (filter === 'ok' && r.status === 'ok') || (filter === 'issue' && r.status === 'issue'))
    .map((r, i) => {
      const realIdx = filter === 'all' ? i : reviewStates.indexOf(r);
      const badge = r.status === 'ok' ? '✅' : r.status === 'issue' ? '⚠️' : '';
      const boxes = r.boxes.map(b => `<div class="rv-box" style="left:${b.left}%;top:${b.top}%;width:${b.w}%;height:${b.h}%;border-color:${reviewBoxColors[b.cls]};color:${reviewBoxColors[b.cls]}">${reviewBoxLabels[b.cls]}</div>`).join('');
      return `<div class="rv-cell ${r.status||''}" onclick="toggleReview(${realIdx})" title="Click to toggle status">
        <div class="rv-bg" style="background:linear-gradient(160deg,#08111e,#0d1a2e)">${r.scene}</div>
        <div class="rv-boxes">${boxes}</div>
        ${badge ? `<div class="rv-badge">${badge}</div>` : ''}
      </div>`;
    }).join('');
}

function toggleReview(i) {
  const r = reviewStates[i];
  r.status = r.status === 'ok' ? 'issue' : r.status === 'issue' ? null : 'ok';
  renderReviewGrid('all');
}

function filterReview(type, btn) {
  document.querySelectorAll('.review-filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderReviewGrid(type);
}

/* ══════════════════════════════════════
   ④ DATASET VERSION
══════════════════════════════════════ */
function initVersionModal() {
  const now = new Date();
  document.getElementById('verDate').textContent = now.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
  renderVersionHistory();
}

function renderVersionHistory() {
  const saved = JSON.parse(localStorage.getItem('aero_versions') || '[]');
  const list = document.getElementById('verHistList');
  if (!saved.length) {
    list.innerHTML = '<div class="label-empty" style="padding:12px">No versions created yet.</div>';
    return;
  }
  list.innerHTML = saved.map(v => `
    <div class="ver-hist-item">
      <span class="ver-hist-name">${v.name}</span>
      <span class="ver-hist-desc">${v.desc}</span>
      <span class="ver-hist-date">${v.date}</span>
      <span class="ver-hist-lock">🔒</span>
    </div>`).join('');
}

function createVersion() {
  const name = document.getElementById('verName').value.trim() || 'v1.0';
  const desc = document.getElementById('verDesc').value.trim() || '';
  const date = new Date().toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
  const saved = JSON.parse(localStorage.getItem('aero_versions') || '[]');
  if (saved.find(v => v.name === name)) {
    showToast(`⚠️ Version "${name}" already exists`); return;
  }
  saved.push({ name, desc, date });
  localStorage.setItem('aero_versions', JSON.stringify(saved));
  closeModal();
  showToast(`🔒 Dataset ${name} created & locked! Immutable snapshot saved.`);
}
