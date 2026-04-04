/* waoowaoo Workspace - Stage Panel HTML Builders */

const SVG_ICONS = {
  info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>`,
  personSm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="28" height="28" opacity=".3"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  personLg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="36" height="36" opacity=".25"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="16" height="16" opacity=".4"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`,
};

/* Config Stage */
(function buildConfigStage() {
  const panel = document.querySelector('.stage-panel[data-panel="config"]');
  if (!panel) return;

  const storyText = `清晨五点，天还没亮，林超已经在昏暗的停车场里做检查。他扶额察看车身上那道裂口的伤痕——三年前那场赛道事故留下的印记，也是父亲最后一次在场边留给他的。

"你确定要参加这次方程式赛？" 沙哑的声音迎来一阵沉默。精神震动着带来眩晕。

林超没有回答，只是扫了眼那件旧队服。远处的赛事场馆灯光亮起，山形舞台光交错，被称为"完全倒放杯"。多年来，还没有中国车手夺冠。

助理阿杰跑过来，手里端着两杯热咖啡，气喘吁吁地说："超哥，赛前发布会三十分钟后开始，要不要换个正式点的——"

"不用。" 林超接过咖啡，转身走向赛车。`;

  panel.innerHTML = `
    <div class="config-stage">
      <div class="config-heading">当前正在编辑：<strong>剧集 1</strong></div>
      <textarea class="config-textarea" rows="10">${storyText}</textarea>
      <div class="config-bottom-bar">
        <div class="config-bottom-left">
          <div class="config-ratio-group">
            <button class="config-ratio-btn config-ratio-btn--active">9:16</button>
            <button class="config-ratio-btn">16:9</button>
            <button class="config-ratio-btn">1:1</button>
          </div>
          <select class="config-style-select">
            <option>美漫风</option><option>写实风</option><option>动漫风</option><option>水墨风</option>
          </select>
        </div>
        <button class="config-create-btn">${SVG_ICONS.spark} 开始创作 →</button>
      </div>
      <div class="config-notice">
        ${SVG_ICONS.info}
        需要自定义角色和场景？<a>点击上方「资产库」配置角色外观和场景设定</a>
      </div>
    </div>`;
})();

/* Script Stage */
(function buildScriptStage() {
  const panel = document.querySelector('.stage-panel[data-panel="script"]');
  if (!panel) return;

  const segments = [
    { num: 1, type: '场景描述', text: '清晨五点，天还没亮。昏暗的停车场内，只有头顶几盏荧光灯在嗡嗡作响。林超蹲下身，用手指摩挲着赛车侧面那道深深的裂痕。' },
    { num: 2, type: '对白', char: '阿杰', charClass: 'green', text: '你确定要参加这次方程式赛？赛道情况很复杂，而且你已经三年没有正式出赛了。' },
    { num: 3, type: '场景描述', text: '林超没有回答，只是静静地扫了眼挂在赛车旁那件褪色的旧队服。远处的赛事场馆灯光逐渐亮起，万千灯火与山形舞台交相辉映。' },
    { num: 4, type: '对白', char: '阿杰', charClass: 'green', text: '超哥，赛前发布会三十分钟后开始，要不要换个正式点的衣服？' },
    { num: 5, type: '对白', char: '林超', charClass: 'blue', text: '不用。' },
    { num: 6, type: '场景描述', text: '林超接过阿杰递来的热咖啡，转身走向停车场出口。晨光从缝隙中透入，照亮了他紧绷的侧脸。' },
  ];

  const segmentsHtml = segments.map(s => {
    const body = s.char
      ? `<div class="script-dialogue"><span class="script-char-tag script-char-tag--${s.charClass}">${s.char}</span><span class="script-dialogue-text">${s.text}</span></div>`
      : `<div class="script-segment-text">${s.text}</div>`;
    return `<div class="script-segment"><div class="script-segment-header"><span class="script-segment-num">片段 ${s.num}</span><span class="script-segment-type">${s.type}</span></div>${body}</div>`;
  }).join('');

  panel.innerHTML = `
    <div class="script-stage">
      <div class="script-left">
        <div class="script-panel-header">
          <span class="script-panel-title">剧本拆解</span>
          <span class="script-panel-meta">已拆分 12 个分镜</span>
        </div>
        <div class="script-list">${segmentsHtml}</div>
      </div>
      <div class="script-right">
        <div class="script-panel-header"><span class="script-panel-title">剧中资产</span></div>
        <div class="script-assets">
          <div>
            <div class="script-asset-section-title">全局角色 (2)</div>
            <div class="script-asset-grid">
              <div class="script-asset-card"><div class="script-asset-thumb" style="background:linear-gradient(135deg,#1e3a5f,#0f3460)">${SVG_ICONS.personSm}</div><div class="script-asset-name">林超</div></div>
              <div class="script-asset-card"><div class="script-asset-thumb" style="background:linear-gradient(135deg,#1a3a1a,#0f3d1f)">${SVG_ICONS.personSm}</div><div class="script-asset-name">阿杰</div></div>
            </div>
          </div>
          <div>
            <div class="script-asset-section-title">全局场景 (2)</div>
            <div class="script-scene-grid">
              <div class="script-scene-card"><div class="script-scene-thumb" style="background:linear-gradient(135deg,#1a1a2e,#0f3460)">${SVG_ICONS.image}</div><div class="script-scene-name">赛道停车场 / 清晨</div></div>
              <div class="script-scene-card"><div class="script-scene-thumb" style="background:linear-gradient(135deg,#2d1b69,#533483)">${SVG_ICONS.image}</div><div class="script-scene-name">万展动力赛道</div></div>
            </div>
          </div>
        </div>
        <div class="script-confirm-bar"><button class="script-confirm-btn">确认并开始绘制 →</button></div>
      </div>
    </div>`;
})();

/* Assets Stage */
(function buildAssetsStage() {
  const panel = document.querySelector('.stage-panel[data-panel="assets"]');
  if (!panel) return;

  panel.innerHTML = `
    <div class="assets-stage">
      <div class="assets-header">
        <span class="assets-title">项目资产</span>
        <button class="assets-new-btn">${SVG_ICONS.plus} 新建资产</button>
      </div>
      <div class="assets-tabs">
        <button class="assets-tab-btn assets-tab-btn--active">角色</button>
        <button class="assets-tab-btn">场景</button>
        <button class="assets-tab-btn">道具</button>
      </div>
      <div class="assets-grid">
        <div class="asset-card">
          <div class="asset-card-thumb" style="background:linear-gradient(135deg,#1e3a5f,#0f3460)">${SVG_ICONS.personLg}</div>
          <div class="asset-card-info"><div class="asset-card-name">林超</div><div class="asset-card-desc">主角 · 赛车手</div></div>
        </div>
        <div class="asset-card">
          <div class="asset-card-thumb" style="background:linear-gradient(135deg,#1a3a1a,#0f3d1f)">${SVG_ICONS.personLg}</div>
          <div class="asset-card-info"><div class="asset-card-name">阿杰</div><div class="asset-card-desc">配角 · 助理</div></div>
        </div>
        <div class="asset-card" style="border-style:dashed;display:flex;align-items:center;justify-content:center;min-height:140px;">
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--text-tertiary);padding:20px;">${SVG_ICONS.plus}<span style="font-size:12px;">添加角色</span></div>
        </div>
      </div>
    </div>`;
})();
