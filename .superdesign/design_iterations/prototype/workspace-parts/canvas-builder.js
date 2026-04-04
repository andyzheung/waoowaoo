/* waoowaoo Workspace - Canvas, Timeline, Video & Voice DOM Builders */

/* Canvas Builder (storyboard) */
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
      <button class="preview-action-btn" data-action="regen" title="重新生成">
        <svg class="preview-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
        重新生成
      </button>
      <button class="preview-action-btn" data-action="edit-prompt" title="编辑提示词">
        <svg class="preview-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
        编辑提示词
      </button>
      <button class="preview-action-btn" data-action="download" title="下载">
        <svg class="preview-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
        下载
      </button>
      <button class="preview-action-btn" data-action="zoom" title="缩放">
        <svg class="preview-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/></svg>
        缩放
      </button>
    </div>
  `;
})();

/* Timeline Builder (storyboard) */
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
        <div class="timeline-card-num">${String(i + 1).padStart(2, '0')}</div>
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

  // Re-bind timeline card clicks after building
  const timelineCards = timeline.querySelectorAll('.timeline-card');
  timelineCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      timelineCards.forEach(c => c.classList.remove('timeline-card--active'));
      card.classList.add('timeline-card--active');
      const title = document.querySelector('.canvas-title');
      if (title) {
        title.innerHTML = `第 3 集 - <span>分镜 ${String(idx + 1).padStart(2, '0')}</span>`;
      }
    });
  });

  // Horizontal scroll with mouse wheel
  const scrollEl = timeline.querySelector('.timeline-scroll');
  if (scrollEl) {
    scrollEl.addEventListener('wheel', (e) => {
      e.preventDefault();
      scrollEl.scrollLeft += e.deltaY;
    }, { passive: false });
  }
})();

/* Video Cards Builder */
(function buildVideoCards() {
  const area = document.getElementById('videoScrollArea');
  if (!area) return;

  const videoData = [
    { grad: 'linear-gradient(135deg,#1a1a2e,#2d1b69)', shotType: '近景特写', dialogue: '"你确定要参加这次赛？"', prompt: '昏暗停车场，林超蹲身检查赛车侧面裂痕，低角度仰拍', status: 'done', model: 'Wan 2.7', hasLipsync: true, voiceLine: '阿杰：你确定要参加这次赛？' },
    { grad: 'linear-gradient(135deg,#1e3a5f,#0f3460)', shotType: '中景', dialogue: '"三年前那场事故的印记"', prompt: '车身裂痕特写，微距镜头，金属质感', status: 'done', model: 'Wan 2.7', hasLipsync: true, voiceLine: '旁白：三年前那场事故的印记' },
    { grad: 'linear-gradient(135deg,#16213e,#533483)', shotType: '全景', dialogue: '"还没有中国车手夺冠"', prompt: '赛事场馆全景，晨光中灯火通明，广角镜头', status: 'done', model: 'Wan 2.7', hasLipsync: false, voiceLine: '旁白：还没有中国车手夺冠' },
    { grad: 'linear-gradient(135deg,#0f3460,#1e3a5f)', shotType: '过肩镜', dialogue: '"超哥，发布会快开始了"', prompt: '阿杰端着咖啡跑来，过肩视角，背景虚化', status: 'generating', model: 'Seedance 1.5', hasLipsync: false, voiceLine: '阿杰：超哥，发布会快开始了' },
    { grad: 'linear-gradient(135deg,#2c3e50,#3498db)', shotType: '特写', dialogue: '"不用。"', prompt: '林超侧脸特写，眼神坚定，浅景深', status: 'pending', model: 'Seedance 1.5', hasLipsync: false, voiceLine: '' },
    { grad: 'linear-gradient(135deg,#2d1b69,#533483)', shotType: '跟随镜', dialogue: '', prompt: '林超转身走向出口，跟随镜头，晨光从缝隙射入', status: 'pending', model: 'Seedance 1.5', hasLipsync: false, voiceLine: '' },
    { grad: 'linear-gradient(135deg,#1a3a1a,#0f3d1f)', shotType: '俯拍大远景', dialogue: '', prompt: '悬崖边的碎石赛道沿山体蜿蜒延伸，路面凸凹不平布满碎石，镜头缓缓升起俯拍', status: 'pending', model: 'Seedance 1.5', hasLipsync: false, voiceLine: '' },
  ];

  const REGEN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`;
  const EDIT_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="11" height="11"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`;

  area.innerHTML = videoData.map((v, i) => {
    let statusHtml;
    if (v.status === 'done') {
      statusHtml = `<span class="video-status-badge"><span class="video-status-dot"></span> 已生成 ${v.model}</span>`;
    } else if (v.status === 'generating') {
      statusHtml = `<span class="video-status-badge video-status-badge--generating"><span class="video-status-spinner"></span> 生成中</span><span class="video-model-badge">${v.model}</span>`;
    } else {
      statusHtml = `<span class="video-status-badge video-status-badge--pending">待生成</span><span class="video-model-badge">${v.model}</span>`;
    }

    const lipsyncBtn = (v.status === 'done')
      ? `<button class="video-lipsync-btn" title="口型同步"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="11" height="11"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg> 口型同步${v.hasLipsync ? ' ✓' : ''}</button>`
      : '';

    const voiceLineHtml = v.voiceLine
      ? `<div class="video-card-voice-line"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="10" height="10"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg><span>${v.voiceLine}</span></div>`
      : '';

    return `
      <div class="video-card" data-idx="${i}" data-status="${v.status}">
        <div class="video-card-thumb">
          <div class="video-card-thumb-bg" style="background:${v.grad};width:100%;height:100%;"></div>
          ${v.status === 'done' ? `<button class="video-play-btn" title="播放"><svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><polygon points="5 3 19 12 5 21 5 3"/></svg></button>` : ''}
          ${v.status === 'generating' ? `<div class="video-card-generating-overlay"><div class="video-card-generating-spinner"></div><span>生成中…</span></div>` : ''}
          <button class="video-card-regen-btn" title="重新生成">${REGEN_ICON}</button>
        </div>
        <div class="video-card-status">${statusHtml}</div>
        <div class="video-card-shot-type">${v.shotType}</div>
        ${v.dialogue ? `<div class="video-card-dialogue">${v.dialogue}</div>` : ''}
        <div class="video-card-prompt-row">
          <span class="video-card-prompt-label">视频提示词</span>
          <button class="video-card-prompt-edit" title="编辑提示词">${EDIT_ICON}</button>
        </div>
        <div class="video-card-prompt">${v.prompt}</div>
        ${voiceLineHtml}
        ${lipsyncBtn}
      </div>`;
  }).join('');
})();

/* Voice Lines Builder */
(function buildVoiceLines() {
  const list = document.getElementById('voiceList');
  if (!list) return;

  const lines = [
    { char: '林超', color: '#2980b9', dialogue: '不用。', duration: '0.8s', generated: true },
    { char: '阿杰', color: '#27ae60', dialogue: '你确定要参加这次方程式赛？赛道情况很复杂。', duration: '3.2s', generated: true },
    { char: '旁白', color: '#8e44ad', dialogue: '清晨五点，天还没亮，林超已经在昏暗的停车场里做检查。', duration: '4.5s', generated: true },
    { char: '阿杰', color: '#27ae60', dialogue: '超哥，赛前发布会三十分钟后开始，要不要换个正式点的衣服？', duration: '3.8s', generated: false },
    { char: '林超', color: '#2980b9', dialogue: '那场事故，是我选择的结果。', duration: '2.1s', generated: false },
    { char: '旁白', color: '#8e44ad', dialogue: '远处的赛事场馆灯光亮起，山形舞台光交错辉映。', duration: '3.5s', generated: false },
    { char: '阿杰', color: '#27ae60', dialogue: '参赛申请已经确认，号码牌是 88 号。', duration: '2.6s', generated: false },
    { char: '林超', color: '#2980b9', dialogue: '出发。', duration: '0.6s', generated: false },
  ];

  list.innerHTML = lines.map((line, i) => {
    const initials = line.char.charAt(0);
    return `
      <div class="voice-line ${line.generated ? 'voice-line--generated' : ''}">
        <span class="voice-line-idx">${String(i + 1).padStart(2, '0')}</span>
        <div class="voice-line-avatar" style="background:${line.color};">${initials}</div>
        <span class="voice-line-char">${line.char}</span>
        <span class="voice-line-text">${line.dialogue}</span>
        <button class="voice-play-btn" title="播放">
          <svg viewBox="0 0 24 24" fill="currentColor" width="10" height="10"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        </button>
        <span class="voice-line-duration">${line.duration}</span>
        <div class="voice-gen-dot ${line.generated ? '' : 'voice-gen-dot--pending'}"></div>
      </div>`;
  }).join('');
})();
