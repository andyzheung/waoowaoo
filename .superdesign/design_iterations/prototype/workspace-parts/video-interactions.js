/* waoowaoo Workspace - Video Stage Interactions (toast + compose workflow) */

/* --- Toast --------------------------------------------------------------- */
let _toastEl = null, _toastTimer = null;
function showToast(message, type) {
  if (!_toastEl) {
    _toastEl = document.createElement('div');
    _toastEl.className = 'toast';
    _toastEl.innerHTML = '<span class="toast-icon"></span><span class="toast-msg"></span>';
    document.body.appendChild(_toastEl);
  }
  _toastEl.className = `toast toast--${type || 'info'}`;
  _toastEl.querySelector('.toast-msg').textContent = message;
  _toastEl.querySelector('.toast-icon').innerHTML = type === 'success'
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M20 6 9 17l-5-5"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';
  clearTimeout(_toastTimer);
  requestAnimationFrame(() => {
    _toastEl.classList.add('toast--visible');
    _toastTimer = setTimeout(() => _toastEl.classList.remove('toast--visible'), 2400);
  });
}

/* --- Compose step data & SVG icons --------------------------------------- */
const COMPOSE_STEPS = [
  { label: '分析镜头序列（7个镜头）',    duration: 1200 },
  { label: '拼接视频片段',               duration: 2000 },
  { label: '音频混合（配音 + 背景音乐）', duration: 2500 },
  { label: '字幕渲染',                   duration: 1500 },
  { label: '最终合成输出',               duration: 1800 },
];
const SVG_SPINNER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg>';
const SVG_CHECK   = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M20 6 9 17l-5-5"/></svg>';
const SVG_CLOCK   = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

/* --- Step DOM builders --------------------------------------------------- */
function buildStepEls(container) {
  container.innerHTML = '';
  return COMPOSE_STEPS.map((step, i) => {
    const el = document.createElement('div');
    el.className = 'compose-step compose-step--pending';
    el.innerHTML = `<div class="compose-step-icon">${SVG_CLOCK}</div><div class="compose-step-body"><span class="compose-step-label">${step.label}</span><span class="compose-step-status">等待中</span></div><span class="compose-step-num">第 ${i + 1} 步</span>`;
    container.appendChild(el);
    return el;
  });
}
function setStepActive(el) {
  el.className = 'compose-step compose-step--active';
  el.querySelector('.compose-step-icon').innerHTML = SVG_SPINNER;
  el.querySelector('.compose-step-status').textContent = '进行中…';
}
function setStepDone(el) {
  el.className = 'compose-step compose-step--done';
  el.querySelector('.compose-step-icon').innerHTML = SVG_CHECK;
  el.querySelector('.compose-step-status').textContent = '已完成';
}

/* --- Progress bar -------------------------------------------------------- */
let _progressRaf = null;
function updateProgress(pct) {
  const fill = document.getElementById('composeProgressFill');
  const text = document.getElementById('composeProgressText');
  if (fill) fill.style.width = pct + '%';
  if (text) text.textContent = `合成进度 ${Math.round(pct)}%`;
}
function animateProgress(from, to, ms) {
  cancelAnimationFrame(_progressRaf);
  const start = performance.now();
  const tick = now => {
    const t = Math.min((now - start) / ms, 1);
    updateProgress(from + (to - from) * t);
    if (t < 1) _progressRaf = requestAnimationFrame(tick);
  };
  _progressRaf = requestAnimationFrame(tick);
}

/* --- Compose result panel ------------------------------------------------ */
function showComposeResult() {
  const el = document.getElementById('composeResult');
  if (!el) return;
  el.innerHTML = `
    <div class="compose-result-preview" id="composeFinalPreview" role="button" aria-label="预览成片" tabindex="0">
      <div class="compose-result-preview-btn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><polygon points="5 3 19 12 5 21 5 3"/></svg></div>
    </div>
    <div class="compose-result-info">
      <div class="compose-result-title">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M20 6 9 17l-5-5"/></svg>
        成片合成完成
      </div>
      <div class="compose-result-meta">
        <div class="compose-result-meta-row"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>时长 2:34</div>
        <div class="compose-result-meta-row"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>128 MB &nbsp;·&nbsp; MP4 1080x1920</div>
      </div>
      <div class="compose-result-actions">
        <button class="compose-result-btn compose-result-btn--primary" id="composePreviewBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><polygon points="5 3 19 12 5 21 5 3"/></svg>预览成片</button>
        <button class="compose-result-btn compose-result-btn--secondary" id="composeDownloadBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>下载到本地</button>
      </div>
    </div>`;
  el.style.display = 'flex';
  const onPreview  = () => showToast('正在打开播放器…', 'info');
  const onDownload = () => showToast('已保存到下载目录', 'success');
  document.getElementById('composePreviewBtn').addEventListener('click', onPreview);
  document.getElementById('composeDownloadBtn').addEventListener('click', onDownload);
  document.getElementById('composeFinalPreview').addEventListener('click', onPreview);
}

/* --- Compose sequence runner --------------------------------------------- */
function runComposeSequence(stepEls) {
  const total = COMPOSE_STEPS.reduce((s, x) => s + x.duration, 0);
  let elapsed = 0, idx = 0;
  function runStep() {
    if (idx >= COMPOSE_STEPS.length) { updateProgress(100); showComposeResult(); return; }
    setStepActive(stepEls[idx]);
    const { duration } = COMPOSE_STEPS[idx];
    animateProgress((elapsed / total) * 100, ((elapsed + duration) / total) * 100, duration);
    setTimeout(() => { setStepDone(stepEls[idx]); elapsed += duration; idx++; runStep(); }, duration);
  }
  runStep();
}

/* --- Panel open / close -------------------------------------------------- */
function openComposePanel() {
  const panel = document.getElementById('videoComposePanel');
  const area  = document.getElementById('videoScrollArea');
  const steps = document.getElementById('composeSteps');
  const result = document.getElementById('composeResult');
  if (!panel || !area || !steps) return;
  result.style.display = 'none';
  result.innerHTML = '';
  updateProgress(0);
  area.style.display = 'none';
  panel.style.display = 'flex';
  runComposeSequence(buildStepEls(steps));
}
function closeComposePanel() {
  cancelAnimationFrame(_progressRaf);
  const panel = document.getElementById('videoComposePanel');
  const area  = document.getElementById('videoScrollArea');
  if (panel) panel.style.display = 'none';
  if (area)  area.style.display = '';
}

/* --- Video stage bindings ------------------------------------------------ */
function bindVideoStage() {
  const dubbingLink = document.getElementById('videoDubbingLink');
  if (dubbingLink) dubbingLink.addEventListener('click', () => switchStage('voice'));
  const composeBtn = document.getElementById('videoComposeBtn');
  if (composeBtn) composeBtn.addEventListener('click', openComposePanel);
  const closeBtn = document.getElementById('videoComposePanelClose');
  if (closeBtn) closeBtn.addEventListener('click', closeComposePanel);
}

document.addEventListener('DOMContentLoaded', () => {
  bindPreviewActions();
  bindVideoStage();
});
