/* waoowaoo Workspace - Canvas & Timeline DOM Builder */
(function buildCanvas() {
  const viewport = document.getElementById('canvasViewport');
  if (!viewport) return;

  viewport.innerHTML = `
    <div class="canvas-header">
      <div class="canvas-title">第 3 集 - <span>分镜 05</span></div>
      <div class="canvas-badge">已生成</div>
    </div>
    <div class="preview-container">
      <div class="preview-image" style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 30%, #0f3460 60%, #533483 100%);"></div>
      <div class="preview-overlay"></div>
      <div class="preview-watermark">waoowaoo AI Studio</div>
    </div>
    <div class="preview-actions">
      <button class="preview-action-btn" title="重新生成">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
        重新生成
      </button>
      <button class="preview-action-btn" title="编辑提示词">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
        编辑提示词
      </button>
      <button class="preview-action-btn" title="下载">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
        下载
      </button>
      <button class="preview-action-btn" title="缩放">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/></svg>
        缩放
      </button>
    </div>
  `;
})();

/* Timeline Builder */
(function buildTimeline() {
  const timeline = document.getElementById('timelineArea');
  if (!timeline) return;

  const gradients = [
    'linear-gradient(135deg,#2d1b69,#1a1a2e)',
    'linear-gradient(135deg,#1e3a5f,#0f3460)',
    'linear-gradient(135deg,#3b1d4a,#1a1a2e)',
    'linear-gradient(135deg,#0f3460,#533483)',
    'linear-gradient(135deg,#1a1a2e,#16213e,#0f3460,#533483)',
    'linear-gradient(135deg,#2c3e50,#3498db)',
    'linear-gradient(135deg,#1e3a5f,#2d1b69)',
    'linear-gradient(135deg,#0a1628,#1a1a2e)',
    'linear-gradient(135deg,#16213e,#1e3a5f)',
    'linear-gradient(135deg,#533483,#2d1b69)',
    'linear-gradient(135deg,#1a1a2e,#2c3e50)',
    'linear-gradient(135deg,#0f3460,#1e3a5f)',
  ];

  // Status: done, generating, pending
  const statuses = [
    'done','done','done','done','done',
    'generating','generating','generating',
    'pending','pending','pending','pending'
  ];

  let cards = '';
  for (let i = 0; i < 12; i++) {
    const active = i === 4 ? ' timeline-card--active' : '';
    const gen = statuses[i] === 'generating' ? ' timeline-card--generating' : '';
    const spinner = statuses[i] === 'generating'
      ? '<div class="timeline-spinner"></div>' : '';
    cards += `
      <div class="timeline-card${active}${gen}" data-idx="${i}">
        <div class="timeline-card-bg" style="background:${gradients[i]};width:100%;height:100%"></div>
        <div class="timeline-card-num">${String(i+1).padStart(2,'0')}</div>
        <div class="timeline-status timeline-status--${statuses[i]}"></div>
        ${spinner}
      </div>`;
  }

  timeline.innerHTML = `
    <div class="timeline-header">
      <div class="timeline-label">分镜时间线</div>
      <div class="timeline-count">12 帧</div>
    </div>
    <div class="timeline-scroll">${cards}</div>
  `;
})();
