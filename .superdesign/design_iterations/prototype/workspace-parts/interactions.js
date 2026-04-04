/* waoowaoo Workspace - Interactions & Tab Switching */
document.addEventListener('DOMContentLoaded', () => {
  // Stage tab switching
  const tabs = document.querySelectorAll('.stage-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('stage-tab--active'));
      tab.classList.add('stage-tab--active');
    });
  });

  // Timeline card selection
  const cards = document.querySelectorAll('.timeline-card');
  cards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('timeline-card--active'));
      card.classList.add('timeline-card--active');
      updateCanvasTitle(idx + 1);
    });
  });

  // Props section collapse toggle
  const sectionHeaders = document.querySelectorAll('.props-section-header');
  sectionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const section = header.closest('.props-section');
      section.classList.toggle('props-section--open');
      const body = section.querySelector('.props-section-body');
      if (section.classList.contains('props-section--open')) {
        body.style.display = 'block';
      } else {
        body.style.display = 'none';
      }
    });
  });

  // Aspect ratio buttons
  const aspectBtns = document.querySelectorAll('.aspect-btn');
  aspectBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      aspectBtns.forEach(b => b.classList.remove('aspect-btn--active'));
      btn.classList.add('aspect-btn--active');
    });
  });

  // Character chip selection
  const chips = document.querySelectorAll('.character-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('character-chip--active');
    });
  });

  // Generate button animation
  const genBtn = document.querySelector('.generate-btn');
  if (genBtn) {
    genBtn.addEventListener('click', () => {
      genBtn.style.transform = 'scale(0.97)';
      setTimeout(() => { genBtn.style.transform = ''; }, 150);
    });
  }

  // Prompt textarea char count
  const textarea = document.querySelector('.prompt-textarea');
  const counter = document.querySelector('.prompt-char-count');
  if (textarea && counter) {
    const update = () => {
      counter.textContent = `${textarea.value.length}/500`;
    };
    textarea.addEventListener('input', update);
    update();
  }

  // Timeline horizontal scroll with mouse wheel
  const scrollEl = document.querySelector('.timeline-scroll');
  if (scrollEl) {
    scrollEl.addEventListener('wheel', (e) => {
      e.preventDefault();
      scrollEl.scrollLeft += e.deltaY;
    }, { passive: false });
  }
});

function updateCanvasTitle(num) {
  const title = document.querySelector('.canvas-title');
  if (title) {
    title.innerHTML = `第 3 集 - <span>分镜 ${String(num).padStart(2, '0')}</span>`;
  }
}
