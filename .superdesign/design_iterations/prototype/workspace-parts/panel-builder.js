/* waoowaoo Workspace - Right Panel DOM Builder */
(function buildPropsPanel() {
  const panel = document.getElementById('propsPanel');
  if (!panel) return;

  const chevron = `<svg class="props-section-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="m6 9 6 6 6-6"/></svg>`;

  panel.innerHTML = `
    <div class="props-header">
      <div class="props-header-dot"></div>
      分镜属性
    </div>

    <!-- Characters -->
    <div class="props-section props-section--open">
      <div class="props-section-header">
        <span class="props-section-title">角色</span>
        ${chevron}
      </div>
      <div class="props-section-body">
        <div class="character-list">
          <div class="character-chip character-chip--active">
            <div class="character-avatar" style="background:linear-gradient(135deg,#E74C3C,#C0392B)"></div>
            <span>李小龙</span>
          </div>
          <div class="character-chip character-chip--active">
            <div class="character-avatar" style="background:linear-gradient(135deg,#3498DB,#2980B9)"></div>
            <span>王大锤</span>
          </div>
          <div class="character-chip">
            <div class="character-avatar" style="background:linear-gradient(135deg,#9B59B6,#8E44AD)"></div>
            <span>林小美</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Scene -->
    <div class="props-section props-section--open">
      <div class="props-section-header">
        <span class="props-section-title">场景</span>
        ${chevron}
      </div>
      <div class="props-section-body">
        <div class="scene-tag">
          <div class="scene-dot"></div>
          都市街头 - 夜景
        </div>
      </div>
    </div>

    <!-- Prompt -->
    <div class="props-section props-section--open">
      <div class="props-section-header">
        <span class="props-section-title">提示词</span>
        ${chevron}
      </div>
      <div class="props-section-body">
        <textarea class="prompt-textarea" placeholder="描述这个分镜的画面内容..."
>李小龙站在霓虹灯闪烁的都市街头，雨水浸湿了他的黑色风衣。远处是模糊的车灯和行人的剪影，画面整体呈现冷色调的赛博朋克氛围。</textarea>
        <div class="prompt-char-count">78/500</div>
      </div>
    </div>

    <!-- Generation Settings -->
    <div class="props-section props-section--open">
      <div class="props-section-header">
        <span class="props-section-title">生成设置</span>
        ${chevron}
      </div>
      <div class="props-section-body">
        <div class="field-group">
          <label class="field-label">AI 模型</label>
          <select class="select-field">
            <option>Flux Pro 1.1</option>
            <option>SDXL Turbo</option>
            <option>Midjourney v6</option>
            <option selected>Wan 2.7</option>
          </select>
        </div>
        <div class="field-group">
          <label class="field-label">宽高比</label>
          <div class="aspect-group">
            <button class="aspect-btn aspect-btn--active">9:16</button>
            <button class="aspect-btn">16:9</button>
            <button class="aspect-btn">1:1</button>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label">风格强度</label>
          <div style="display:flex;align-items:center;gap:10px">
            <input type="range" min="0" max="100" value="75"
              style="flex:1;accent-color:var(--accent-primary);height:4px">
            <span style="font-size:11px;color:var(--text-secondary);min-width:28px">75%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Generate Button -->
    <button class="generate-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16">
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
        <path d="M5 3v4"/><path d="M19 17v4"/>
        <path d="M3 5h4"/><path d="M17 19h4"/>
      </svg>
      AI 生成图片
    </button>
  `;
})();
