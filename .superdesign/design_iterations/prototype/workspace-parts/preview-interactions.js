/* waoowaoo Workspace - Storyboard Preview Action Button Interactions */

/* ========================================
   STORYBOARD PREVIEW ACTION BUTTONS
   ======================================== */
function bindPreviewActions() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('.preview-action-btn[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'regen') {
      if (btn.classList.contains('preview-action-btn--loading')) return;
      btn.classList.add('preview-action-btn--loading');
      btn.disabled = true;
      setTimeout(() => {
        btn.classList.remove('preview-action-btn--loading');
        btn.disabled = false;
        showToast('分镜已重新生成', 'success');
      }, 2000);
    }

    if (action === 'edit-prompt') {
      const propsPanel = document.getElementById('propsPanel');
      const promptArea = propsPanel && propsPanel.querySelector('.prompt-textarea');
      if (promptArea) {
        const section = promptArea.closest('.props-section');
        if (section && !section.classList.contains('props-section--open')) {
          section.classList.add('props-section--open');
          const body = section.querySelector('.props-section-body');
          if (body) body.style.display = 'block';
        }
        promptArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        promptArea.focus();
        promptArea.style.borderColor = 'var(--accent-primary)';
        promptArea.style.boxShadow = '0 0 0 3px rgba(99,102,241,.2)';
        setTimeout(() => {
          promptArea.style.borderColor = '';
          promptArea.style.boxShadow = '';
        }, 1800);
      }
    }

    if (action === 'download') {
      if (btn.classList.contains('preview-action-btn--done')) return;
      btn.classList.add('preview-action-btn--done');
      const icon = btn.querySelector('.preview-action-icon');
      if (icon) {
        icon.outerHTML = '<svg class="preview-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M20 6 9 17l-5-5"/></svg>';
      }
      showToast('已保存到下载目录', 'success');
      setTimeout(() => {
        btn.classList.remove('preview-action-btn--done');
        const checkIcon = btn.querySelector('.preview-action-icon');
        if (checkIcon) {
          checkIcon.outerHTML = '<svg class="preview-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>';
        }
      }, 2500);
    }

    if (action === 'zoom') {
      const viewport = document.getElementById('canvasViewport');
      if (!viewport) return;
      const isZoomed = viewport.classList.toggle('canvas-viewport--zoomed');
      showToast(isZoomed ? '已放大预览' : '已还原视图', 'info');
    }
  });
}
