/* waoowaoo Workspace - Interactions & Tab Switching */

const DOT_G = '<span class="statusbar-dot statusbar-dot--green"></span>';
const DOT_Y = '<span class="statusbar-dot statusbar-dot--yellow"></span>';
const ONLINE = `存储 1.2GB &nbsp;|&nbsp; ${DOT_G} 在线`;

const STATUS_BAR = {
  config:     [`${DOT_G} 故事编辑模式`, '风格：美漫风 &nbsp;|&nbsp; 比例：9:16', ONLINE],
  script:     [`${DOT_G} 剧本拆解完成`, '已拆分 12 个分镜 &nbsp;|&nbsp; 2 个角色', ONLINE],
  assets:     [`${DOT_G} 资产库`, '2 个角色 &nbsp;|&nbsp; 2 个场景 &nbsp;|&nbsp; 0 个道具', ONLINE],
  storyboard: [`${DOT_G} 分镜进度 12/24 已完成`, `${DOT_Y} 图片生成中 3 &nbsp;|&nbsp; 视频就绪 8`, ONLINE],
  video:      [`${DOT_G} 成片生成 8/12`, `${DOT_Y} 视频生成中 2 &nbsp;|&nbsp; 等待队列 2`, ONLINE],
  voice:      [`${DOT_G} 台词配音 3/8 已完成`, '模型：CosyVoice 2.0', ONLINE],
};

function switchStage(stageKey) {
  // Update tab active state
  document.querySelectorAll('.stage-tab').forEach(t => {
    const isActive = t.dataset.stage === stageKey;
    t.classList.toggle('stage-tab--active', isActive);
    isActive ? t.setAttribute('aria-selected', 'true') : t.removeAttribute('aria-selected');
  });

  // Show/hide stage panels
  document.querySelectorAll('.stage-panel[data-panel]').forEach(p => {
    p.style.display = p.dataset.panel === stageKey ? '' : 'none';
  });

  // Show/hide right props panel & collapse grid column (storyboard only)
  const propsPanel = document.getElementById('propsPanel');
  const appShell   = document.querySelector('.app-shell');
  const isBoard    = stageKey === 'storyboard';
  if (propsPanel) propsPanel.style.display = isBoard ? '' : 'none';
  if (appShell)   appShell.classList.toggle('app-shell--no-props', !isBoard);

  // Update status bar
  const statusBar = document.getElementById('statusBar');
  if (statusBar) {
    const content = STATUS_BAR[stageKey] || STATUS_BAR.storyboard;
    statusBar.querySelectorAll('.statusbar-section').forEach((sec, i) => {
      if (content[i] != null) sec.innerHTML = content[i];
    });
  }
}

// Make a group of buttons exclusive (radio-style)
function exclusiveGroup(selector, activeClass) {
  document.querySelectorAll(selector).forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll(selector).forEach(b => b.classList.remove(activeClass));
      btn.classList.add(activeClass);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Stage tab switching
  document.querySelectorAll('.stage-tab').forEach(tab => {
    tab.addEventListener('click', () => { if (tab.dataset.stage) switchStage(tab.dataset.stage); });
  });

  // Timeline card selection (bound after canvas-builder builds them)
  document.addEventListener('click', e => {
    const card = e.target.closest('.timeline-card');
    if (!card) return;
    document.querySelectorAll('.timeline-card').forEach(c => c.classList.remove('timeline-card--active'));
    card.classList.add('timeline-card--active');
    const idx = parseInt(card.dataset.idx ?? '0', 10);
    const title = document.querySelector('.canvas-title');
    if (title) title.innerHTML = `第 3 集 - <span>分镜 ${String(idx + 1).padStart(2, '0')}</span>`;
  });

  // Props section collapse toggle
  document.addEventListener('click', e => {
    const header = e.target.closest('.props-section-header');
    if (!header) return;
    const section = header.closest('.props-section');
    section.classList.toggle('props-section--open');
    const body = section.querySelector('.props-section-body');
    if (body) body.style.display = section.classList.contains('props-section--open') ? 'block' : 'none';
  });

  // Character chip toggle
  document.addEventListener('click', e => {
    const chip = e.target.closest('.character-chip');
    if (chip) chip.classList.toggle('character-chip--active');
  });

  // Exclusive button groups
  exclusiveGroup('.aspect-btn',         'aspect-btn--active');
  exclusiveGroup('.config-ratio-btn',   'config-ratio-btn--active');
  exclusiveGroup('.assets-tab-btn',     'assets-tab-btn--active');
  exclusiveGroup('.voice-emotion-tag',  'voice-emotion-tag--active');

  // Generate button press animation
  document.addEventListener('click', e => {
    const btn = e.target.closest('.generate-btn');
    if (!btn) return;
    btn.style.transform = 'scale(0.97)';
    setTimeout(() => { btn.style.transform = ''; }, 150);
  });

  // Prompt textarea char count
  const textarea = document.querySelector('.prompt-textarea');
  const counter  = document.querySelector('.prompt-char-count');
  if (textarea && counter) {
    const update = () => { counter.textContent = `${textarea.value.length}/500`; };
    textarea.addEventListener('input', update);
    update();
  }

  // Voice slider display
  document.querySelectorAll('.voice-slider-row input[type="range"]').forEach(slider => {
    const val = slider.closest('.voice-slider-row')?.querySelector('.voice-slider-val');
    if (!val) return;
    slider.addEventListener('input', () => {
      val.textContent = slider.max === '200'
        ? (slider.value / 100).toFixed(1) + 'x'
        : slider.value + '%';
    });
  });

  // Initialize default storyboard stage
  switchStage('storyboard');
});
