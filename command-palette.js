/* ==========================================================================
   COMMAND PALETTE & GLOBAL KEYBOARD SHORTCUTS SYSTEM
   Cmd+K / Ctrl+K search modal, section navigation, quick actions & toasts
   ========================================================================== */

class CommandPalette {
  constructor() {
    this.modal = document.getElementById('cmd-modal');
    this.input = document.getElementById('cmd-input');
    this.resultsContainer = document.getElementById('cmd-results');
    this.commands = [
      { label: 'Jump to Hero Section', action: () => this.scrollTo('hero') },
      { label: 'Explore Features Grid', action: () => this.scrollTo('features') },
      { label: 'How It Works Timeline', action: () => this.scrollTo('workflow') },
      { label: 'Supported Algorithms Showcase', action: () => this.scrollTo('algorithms') },
      { label: 'Dataset Workspace & Preview', action: () => this.scrollTo('dataset') },
      { label: 'Model Training Studio', action: () => this.scrollTo('training') },
      { label: 'Run Live Prediction', action: () => this.scrollTo('prediction') },
      { label: 'View Analytics & ROC Curve', action: () => this.scrollTo('analytics') },
      { label: 'Visualizations Suite', action: () => this.scrollTo('visualizations') },
      { label: 'Open Comprehensive Documentation', action: () => this.scrollTo('documentation') },
      { label: 'Project Architecture & Showcase', action: () => this.scrollTo('showcase') },
      { label: 'Toggle Dark / Light Mode', action: () => window.appController.toggleTheme() },
      { label: 'Toggle Sound Effects', action: () => window.appController.toggleSound() },
      { label: 'Load Iris Dataset', action: () => window.appController.switchDataset('iris') },
      { label: 'Load Breast Cancer Dataset', action: () => window.appController.switchDataset('cancer') },
      { label: 'Load Wine Quality Dataset', action: () => window.appController.switchDataset('wine') },
      { label: 'Start Model Training', action: () => window.appController.triggerTraining() }
    ];

    this.init();
  }

  init() {
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        this.toggleModal();
      } else if (e.key === 'Escape') {
        this.closeModal();
      } else if (e.key === '?' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        this.showShortcutsModal();
      }
    });

    if (this.input) {
      this.input.addEventListener('input', () => this.filterCommands());
    }

    const badge = document.getElementById('cmd-trigger-badge');
    if (badge) {
      badge.addEventListener('click', () => this.toggleModal());
    }
  }

  toggleModal() {
    if (!this.modal) return;
    const isActive = this.modal.classList.contains('active');
    if (isActive) {
      this.closeModal();
    } else {
      this.openModal();
    }
  }

  openModal() {
    if (!this.modal) return;
    this.modal.classList.add('active');
    this.filterCommands();
    if (this.input) this.input.focus();
    if (window.soundEngine) window.soundEngine.playClick();
  }

  closeModal() {
    if (!this.modal) return;
    this.modal.classList.remove('active');
  }

  filterCommands() {
    if (!this.resultsContainer || !this.input) return;
    const query = this.input.value.toLowerCase().trim();
    this.resultsContainer.innerHTML = '';

    const filtered = this.commands.filter(cmd => cmd.label.toLowerCase().includes(query));

    if (filtered.length === 0) {
      this.resultsContainer.innerHTML = `<div style="padding: 1rem; color: #64748b; text-align: center;">No matching actions found</div>`;
      return;
    }

    filtered.forEach(cmd => {
      const div = document.createElement('div');
      div.className = 'cmd-item';
      div.innerHTML = `<span>${cmd.label}</span><i class="ri-arrow-right-s-line"></i>`;
      div.addEventListener('click', () => {
        cmd.action();
        this.closeModal();
        if (window.soundEngine) window.soundEngine.playClick();
      });
      this.resultsContainer.appendChild(div);
    });
  }

  scrollTo(sectionId) {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  showShortcutsModal() {
    this.showToast("Shortcuts: Cmd+K (Palette) | Esc (Close) | ? (Shortcuts)", "info");
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    const icon = type === 'success' ? 'ri-checkbox-circle-fill' : type === 'warning' ? 'ri-alert-fill' : 'ri-information-fill';
    const color = type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : '#3b82f6';

    toast.innerHTML = `<i class="${icon}" style="color: ${color}; font-size: 1.2rem;"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.commandPalette = new CommandPalette();
});
