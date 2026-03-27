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
  // small delay for chart tab visibility
  setTimeout(drawCharts, 200);
});
