/* ==========================================================================
   MAIN APPLICATION CONTROLLER & SPA INTERACTION PIPELINE
   Glues UI, ML Simulation Engine, Datasets, Audio FX, and Charts
   ========================================================================== */

class AppController {
  constructor() {
    this.currentTheme = 'dark';
    this.selectedAlgoKey = 'forest';
    this.lastTrainingResult = null;
    this.init();
  }

  async init() {
    this.setupLoadingScreen();
    this.setupEventListeners();
    this.renderDatasetTable();
    this.setupPredictionForm();
    this.initVisualizations();
  }

  setupLoadingScreen() {
    const loader = document.getElementById('loader-screen');
    const bar = document.getElementById('loader-progress-bar');
    const percentTxt = document.getElementById('loader-percent');

    if (!loader || !bar) return;

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 15) + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          loader.classList.add('fade-out');
        }, 400);
      }
      bar.style.width = `${progress}%`;
      if (percentTxt) percentTxt.innerText = `${progress}%`;
    }, 120);
  }

  setupEventListeners() {
    // Theme Switcher
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => this.toggleTheme());
    }

    // Sound Toggle
    const soundBtn = document.getElementById('sound-toggle-btn');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => this.toggleSound());
    }

    // Dataset Selectors
    document.querySelectorAll('.sample-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const key = e.target.getAttribute('data-ds');
        this.switchDataset(key);
      });
    });

    // CSV File Upload — input lives outside the dropzone so innerHTML swaps on it won't break us
    const uploader = document.getElementById('dataset-upload-input');
    const dropzone  = document.getElementById('dataset-dropzone');

    if (uploader) {
      // Delegate clicks: any click inside the dropzone triggers the file picker
      document.addEventListener('click', (e) => {
        if (e.target.closest('#dataset-dropzone')) {
          uploader.click();
        }
      });

      uploader.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) this.handleCSVUpload(file);
      });
    }

    if (dropzone) {
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
          this.handleCSVUpload(e.dataTransfer.files[0]);
        }
      });
    }

    // Algorithm Showcase Tabs
    document.querySelectorAll('.algo-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.algo-tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const algo = e.target.getAttribute('data-algo');
        this.renderAlgoDetail(algo);
      });
    });

    // Table Search Listener
    const searchInput = document.querySelector('.search-input-box input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.renderDatasetTable(e.target.value);
      });
    }

    // Start Model Training Button
    const trainBtn = document.getElementById('start-training-btn');
    if (trainBtn) {
      trainBtn.addEventListener('click', () => this.triggerTraining());
    }

    // Predict Button
    const predictBtn = document.getElementById('run-predict-btn');
    if (predictBtn) {
      predictBtn.addEventListener('click', () => this.triggerPrediction());
    }
  }

  toggleTheme() {
    this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', this.currentTheme);
    const icon = document.querySelector('#theme-toggle-btn i');
    if (icon) {
      icon.className = this.currentTheme === 'dark' ? 'ri-sun-line' : 'ri-moon-line';
    }
    if (window.soundEngine) window.soundEngine.playClick();
    if (window.commandPalette) window.commandPalette.showToast(`Switched to ${this.currentTheme} mode`, 'info');
  }

  toggleSound() {
    if (window.soundEngine) {
      const enabled = window.soundEngine.toggleSound();
      const icon = document.querySelector('#sound-toggle-btn i');
      if (icon) {
        icon.className = enabled ? 'ri-volume-up-line' : 'ri-volume-mute-line';
      }
      if (window.commandPalette) {
        window.commandPalette.showToast(enabled ? 'Sound Effects Enabled' : 'Sound Muted', 'info');
      }
    }
  }

  switchDataset(key) {
    document.querySelectorAll('.sample-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-ds') === key);
    });

    const dataset = window.datasetManager.loadDataset(key);
    if (dataset) {
      this.renderDatasetTable();
      this.setupPredictionForm();
      this.initVisualizations();
      if (window.soundEngine) window.soundEngine.playClick();
      if (window.commandPalette) window.commandPalette.showToast(`Loaded ${dataset.name}`, 'success');
    }
  }

  handleCSVUpload(file) {
    // Reset so re-selecting the same file triggers the change event next time
    const uploaderEl = document.getElementById('dataset-upload-input');
    if (uploaderEl) uploaderEl.value = '';

    const reader = new FileReader();
    reader.onerror = () => {
      if (window.commandPalette) window.commandPalette.showToast('File read error — please try again.', 'warning');
    };
    reader.onload = (e) => {
      const content = e.target.result;
      const dataset = window.datasetManager.parseCSVString(content, file.name);

      if (dataset) {
        // Add / update uploaded file pill in the Benchmark Datasets bar
        const bar = document.querySelector('.sample-datasets-bar');
        let customBtn = document.querySelector('.sample-btn[data-ds="custom"]');

        if (!customBtn && bar) {
          customBtn = document.createElement('button');
          customBtn.className = 'sample-btn';
          customBtn.setAttribute('data-ds', 'custom');
          customBtn.addEventListener('click', (ev) => {
            this.switchDataset(ev.currentTarget.getAttribute('data-ds'));
          });
          bar.appendChild(customBtn);
        }

        if (customBtn) {
          customBtn.innerHTML = `<i class="ri-file-code-line"></i> ${file.name}`;
          document.querySelectorAll('.sample-btn').forEach(b => b.classList.remove('active'));
          customBtn.classList.add('active');
        }

        // Update dropzone to show success state
        const dropzone = document.getElementById('dataset-dropzone');
        if (dropzone) {
          dropzone.innerHTML = `
            <i class="ri-checkbox-circle-fill" style="font-size: 2.5rem; color: var(--accent-emerald); margin-bottom: 0.5rem; display: block;"></i>
            <h4 style="font-family: var(--font-heading); font-size: 1.1rem; margin-bottom: 0.4rem; color: var(--text-primary);">
              ${file.name}
            </h4>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.8rem;">
              <strong style="color: var(--accent-blue);">${dataset.rows.length}</strong> rows &nbsp;&middot;&nbsp;
              <strong style="color: var(--accent-blue);">${dataset.features.length + 1}</strong> columns &nbsp;&middot;&nbsp;
              Target: <strong style="color: var(--accent-cyan);">${dataset.target}</strong> &nbsp;&middot;&nbsp;
              Classes: <strong style="color: var(--accent-purple);">${dataset.classes.slice(0, 4).join(', ')}${dataset.classes.length > 4 ? ' …' : ''}</strong>
            </p>
            <button
              class="btn-secondary"
              style="padding: 0.4rem 1rem; font-size: 0.82rem;"
              onclick="event.stopPropagation(); document.getElementById('dataset-upload-input').click();">
              <i class="ri-upload-2-line"></i> Upload Different CSV
            </button>
          `;
        }

        this.renderDatasetTable();
        this.setupPredictionForm();
        this.initVisualizations();
        if (window.soundEngine) window.soundEngine.playSuccess();
        if (window.commandPalette) window.commandPalette.showToast(`Loaded: ${file.name} (${dataset.rows.length} rows)`, 'success');

      } else {
        if (window.commandPalette) window.commandPalette.showToast(
          `Could not parse "${file.name}" — ensure it is a valid CSV with headers.`, 'warning'
        );
      }
    };
    reader.readAsText(file);
  }

  renderDatasetTable(searchQuery = '') {
    const stats = window.datasetManager.getDatasetStats();
    const ds = window.datasetManager.currentDataset;

    // Update Stats badges
    const elRows = document.getElementById('stat-rows');
    const elCols = document.getElementById('stat-cols');
    const elTarget = document.getElementById('stat-target');
    const elMissing = document.getElementById('stat-missing');

    if (elRows) elRows.innerText = stats.numRows;
    if (elCols) elCols.innerText = stats.numCols;
    if (elTarget) elTarget.innerText = stats.targetColumn;
    if (elMissing) elMissing.innerText = `${stats.missingValues} (Clean)`;

    // Table DOM
    const tableHead = document.getElementById('table-head-tr');
    const tableBody = document.getElementById('table-body-trs');
    if (!tableHead || !tableBody) return;

    tableHead.innerHTML = '';
    ds.features.forEach(f => {
      tableHead.innerHTML += `<th>${f}</th>`;
    });
    tableHead.innerHTML += `<th style="color: var(--accent-cyan);">${ds.target} (Target)</th>`;

    tableBody.innerHTML = '';
    let filteredRows = ds.rows;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filteredRows = ds.rows.filter(r => r.some(val => String(val).toLowerCase().includes(q)));
    }

    filteredRows.slice(0, 15).forEach(r => {
      let trHtml = '<tr>';
      r.forEach((val, idx) => {
        if (idx === r.length - 1) {
          trHtml += `<td><span class="badge-tag" style="padding: 0.2rem 0.6rem; font-size: 0.75rem;">${val}</span></td>`;
        } else {
          trHtml += `<td>${val}</td>`;
        }
      });
      trHtml += '</tr>';
      tableBody.innerHTML += trHtml;
    });
  }

  renderAlgoDetail(algoKey) {
    const infoMap = {
      logistic: {
        title: "Logistic Regression",
        desc: "Uses sigmoid mapping functions σ(z) to model probabilities for binary and multi-class classification.",
        acc: "90 - 94%",
        pros: "Fast training, low memory, highly interpretable odds ratios.",
        cons: "Assumes linear decision boundary; sensitive to outliers."
      },
      tree: {
        title: "Decision Tree",
        desc: "Non-parametric supervised model that splits feature space using Gini Impurity or Information Gain.",
        acc: "91 - 95%",
        pros: "No scaling required, easy visualization, captures feature interaction.",
        cons: "Prone to high variance and overfitting if unpruned."
      },
      forest: {
        title: "Random Forest Classifier",
        desc: "Ensemble of decorrelated decision trees built via bootstrap aggregation (bagging).",
        acc: "96 - 99%",
        pros: "State-of-the-art accuracy, handles missing values, built-in feature importance.",
        cons: "Slightly higher latency than linear models."
      },
      svm: {
        title: "Support Vector Machine (SVM)",
        desc: "Maximizes hyper-plane decision margin with support vectors and non-linear RBF kernels.",
        acc: "95 - 98%",
        pros: "Effective in high-dimensional spaces; memory efficient.",
        cons: "Requires feature scaling; computationally heavy on huge datasets."
      },
      knn: {
        title: "K-Nearest Neighbors",
        desc: "Instance-based lazy learning algorithm classifying queries via majority distance voting.",
        acc: "92 - 96%",
        pros: "Simple non-parametric logic; adapts dynamically to new training instances.",
        cons: "Slow inference on large datasets; sensitive to noise and irrelevancies."
      },
      bayes: {
        title: "Naive Bayes Classifier",
        desc: "Probabilistic classifier applying Bayes Theorem under strong conditional feature independence.",
        acc: "88 - 93%",
        pros: "Ultra-fast training & prediction; performs well on text classification.",
        cons: "Zero-frequency problem if unseen categories occur in test set."
      }
    };

    const info = infoMap[algoKey] || infoMap.forest;
    const titleEl = document.getElementById('algo-detail-title');
    const descEl = document.getElementById('algo-detail-desc');
    const accEl = document.getElementById('algo-detail-acc');
    const prosEl = document.getElementById('algo-detail-pros');
    const consEl = document.getElementById('algo-detail-cons');

    if (titleEl) titleEl.innerText = info.title;
    if (descEl) descEl.innerText = info.desc;
    if (accEl) accEl.innerText = info.acc;
    if (prosEl) prosEl.innerText = info.pros;
    if (consEl) consEl.innerText = info.cons;

    if (window.soundEngine) window.soundEngine.playClick();
  }

  async triggerTraining() {
    const ds = window.datasetManager.currentDataset;
    const algoSelect = document.getElementById('select-algorithm');
    const algoKey = algoSelect ? algoSelect.value : 'forest';
    this.selectedAlgoKey = algoKey;

    const epochs = parseInt(document.getElementById('param-epochs')?.value || '25');
    const lr = parseFloat(document.getElementById('param-lr')?.value || '0.05');
    const split = parseFloat(document.getElementById('param-split')?.value || '0.8');

    const consoleBox = document.getElementById('training-console');
    if (consoleBox) consoleBox.innerHTML = '<div class="console-line">> Initializing Data Preprocessor...</div>';

    // Init training Chart
    window.vizEngine.initTrainingChart('chart-training-live');

    if (window.commandPalette) window.commandPalette.showToast(`Training ${algoKey.toUpperCase()} Model...`, 'warning');

    const result = await window.mlEngine.trainModel(ds, algoKey, { epochs, learningRate: lr, trainSplit: split }, (step) => {
      if (consoleBox) {
        const line = document.createElement('div');
        line.className = 'console-line';
        line.innerText = `> ${step.log}`;
        consoleBox.appendChild(line);
        consoleBox.scrollTop = consoleBox.scrollHeight;
      }

      // Update Chart & Progress Ring
      window.vizEngine.updateTrainingChart('chart-training-live', step.epoch, step.loss, step.accuracy);
      const ring = document.getElementById('training-progress-ring');
      if (ring) ring.style.strokeDashoffset = 340 - (340 * step.progress) / 100;

      if (window.soundEngine) window.soundEngine.playEpoch();
    });

    this.lastTrainingResult = result;

    if (consoleBox) {
      consoleBox.innerHTML += `<div class="console-line" style="color: #10b981;">> Training Completed Successfully! Final Accuracy: ${result.accuracy}%</div>`;
    }

    if (window.soundEngine) window.soundEngine.playSuccess();
    if (window.commandPalette) window.commandPalette.showToast(`Model Trained! Accuracy: ${result.accuracy}%`, 'success');

    // Update Analytics UI
    this.updateAnalyticsUI(result);
  }

  setupPredictionForm() {
    const ds = window.datasetManager.currentDataset;
    const formContainer = document.getElementById('prediction-inputs-form');
    if (!formContainer) return;

    formContainer.innerHTML = '';
    ds.features.forEach((feat, idx) => {
      // Find average or median for initial value
      const sampleVal = ds.rows[0][idx] || 1.0;
      formContainer.innerHTML += `
        <div class="field-group">
          <label>${feat}</label>
          <input type="number" step="0.1" class="field-input pred-field" data-idx="${idx}" value="${sampleVal}">
        </div>
      `;
    });
  }

  triggerPrediction() {
    const ds = window.datasetManager.currentDataset;
    const inputEls = document.querySelectorAll('.pred-field');
    const values = Array.from(inputEls).map(el => parseFloat(el.value) || 0);

    const result = window.mlEngine.predict(ds, values);

    const resClass = document.getElementById('result-class');
    const resConf = document.getElementById('result-confidence');
    const probsContainer = document.getElementById('result-probabilities-breakdown');

    if (resClass) resClass.innerText = result.predictedClass;
    if (resConf) resConf.innerText = `${result.confidence}% Confidence`;

    if (probsContainer) {
      probsContainer.innerHTML = '';
      result.probabilities.forEach(p => {
        const pct = (p.probability * 100).toFixed(1);
        probsContainer.innerHTML += `
          <div style="margin-bottom: 0.6rem;">
            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.2rem;">
              <span>${p.className}</span>
              <span>${pct}%</span>
            </div>
            <div style="height: 6px; background: rgba(255,255,255,0.08); border-radius: 4px; overflow: hidden;">
              <div style="height: 100%; width: ${pct}%; background: var(--gradient-primary); border-radius: 4px;"></div>
            </div>
          </div>
        `;
      });
    }

    if (window.soundEngine) window.soundEngine.playSuccess();
    if (window.commandPalette) window.commandPalette.showToast(`Predicted Class: ${result.predictedClass}`, 'success');
  }

  initVisualizations() {
    const ds = window.datasetManager.currentDataset;
    window.vizEngine.renderScatterPlot('chart-scatter', ds);
    window.vizEngine.renderModelComparisonRadar('chart-model-radar');

    // Initial dummy evaluation metrics
    const sampleResult = {
      accuracy: 96.4,
      precision: 0.962,
      recall: 0.965,
      f1Score: 0.963,
      confusionMatrix: [[15, 1, 0], [0, 14, 1], [0, 0, 16]],
      classes: ds.classes,
      rocPoints: [
        { x: 0, y: 0 }, { x: 0.05, y: 0.45 }, { x: 0.1, y: 0.72 },
        { x: 0.2, y: 0.88 }, { x: 0.35, y: 0.94 }, { x: 0.5, y: 0.97 }, { x: 1, y: 1 }
      ],
      features: ds.features,
      featureImportances: ds.features.map(() => 0.25)
    };

    this.updateAnalyticsUI(sampleResult);
  }

  updateAnalyticsUI(result) {
    const elAcc = document.getElementById('metric-val-accuracy');
    const elPrec = document.getElementById('metric-val-precision');
    const elRec = document.getElementById('metric-val-recall');
    const elF1 = document.getElementById('metric-val-f1');

    if (elAcc) elAcc.innerText = `${result.accuracy}%`;
    if (elPrec) elPrec.innerText = result.precision;
    if (elRec) elRec.innerText = result.recall;
    if (elF1) elF1.innerText = result.f1Score;

    window.vizEngine.renderConfusionMatrixCanvas('canvas-confusion-matrix', result.confusionMatrix, result.classes);
    window.vizEngine.renderROCChart('chart-roc', result.rocPoints);
    window.vizEngine.renderFeatureImportanceChart('chart-feature-importance', result.features, result.featureImportances);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.appController = new AppController();
});
