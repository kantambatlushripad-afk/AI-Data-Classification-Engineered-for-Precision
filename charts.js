/* ==========================================================================
   CHARTS & VISUALIZATIONS ENGINE
   Renders animated loss curves, confusion matrices, ROC curves, scatter plots,
   and correlation heatmaps using Chart.js & custom HTML5 Canvas.
   ========================================================================== */

class VisualizationEngine {
  constructor() {
    this.charts = {};
  }

  // Destroy existing chart instance if any
  destroyChart(id) {
    if (this.charts[id]) {
      this.charts[id].destroy();
      delete this.charts[id];
    }
  }

  // Live Training Loss & Accuracy Chart
  initTrainingChart(canvasId) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    this.charts[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Accuracy (%)',
            data: [],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
            tension: 0.4,
            yAxisID: 'y'
          },
          {
            label: 'Training Loss',
            data: [],
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            fill: true,
            tension: 0.4,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 150 },
        scales: {
          x: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#94a3b8' }
          },
          y: {
            position: 'left',
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#10b981' },
            title: { display: true, text: 'Accuracy %', color: '#10b981' }
          },
          y1: {
            position: 'right',
            grid: { drawOnChartArea: false },
            ticks: { color: '#ef4444' },
            title: { display: true, text: 'Loss', color: '#ef4444' }
          }
        },
        plugins: {
          legend: { labels: { color: '#f8fafc' } }
        }
      }
    });
  }

  updateTrainingChart(canvasId, epoch, loss, accuracy) {
    const chart = this.charts[canvasId];
    if (!chart) return;

    chart.data.labels.push(`Ep ${epoch}`);
    chart.data.datasets[0].data.push(accuracy);
    chart.data.datasets[1].data.push(loss);
    chart.update();
  }

  // Draw Heatmap Confusion Matrix on HTML5 Canvas
  renderConfusionMatrixCanvas(canvasId, matrix, classes) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.parentElement.clientWidth || 320;
    const height = canvas.height = 300;

    ctx.clearRect(0, 0, width, height);

    const n = matrix.length;
    const padding = 50;
    const cellWidth = (width - padding * 2) / n;
    const cellHeight = (height - padding * 2) / n;

    // Draw grid & color intensity
    let maxVal = 1;
    matrix.forEach(row => row.forEach(val => { if (val > maxVal) maxVal = val; }));

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const val = matrix[r][c];
        const ratio = val / maxVal;
        const x = padding + c * cellWidth;
        const y = padding + r * cellHeight;

        // Gradient color for hit vs miss
        if (r === c) {
          ctx.fillStyle = `rgba(16, 185, 129, ${0.2 + ratio * 0.75})`;
        } else {
          ctx.fillStyle = `rgba(239, 68, 68, ${0.1 + ratio * 0.6})`;
        }

        ctx.fillRect(x + 2, y + 2, cellWidth - 4, cellHeight - 4);
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.strokeRect(x + 2, y + 2, cellWidth - 4, cellHeight - 4);

        // Value text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Space Grotesk';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(val, x + cellWidth / 2, y + cellHeight / 2);
      }
    }

    // Class labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px Inter';
    for (let i = 0; i < n; i++) {
      const label = classes[i] || `Class ${i}`;
      // X axis (Predicted)
      ctx.fillText(label, padding + i * cellWidth + cellWidth / 2, height - 15);
      // Y axis (Actual)
      ctx.fillText(label, 25, padding + i * cellHeight + cellHeight / 2);
    }
  }

  // ROC Curve Chart
  renderROCChart(canvasId, points) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    this.charts[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          {
            label: 'ROC Curve (AUC = 0.96)',
            data: points,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.15)',
            fill: true,
            tension: 0.3
          },
          {
            label: 'Random Baseline',
            data: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
            borderColor: '#64748b',
            borderDash: [5, 5],
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: 'linear',
            title: { display: true, text: 'False Positive Rate (FPR)', color: '#94a3b8' },
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#94a3b8' }
          },
          y: {
            title: { display: true, text: 'True Positive Rate (TPR)', color: '#94a3b8' },
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#94a3b8' }
          }
        },
        plugins: {
          legend: { labels: { color: '#f8fafc' } }
        }
      }
    });
  }

  // Feature Importance Bar Chart
  renderFeatureImportanceChart(canvasId, features, importances) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    this.charts[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: features,
        datasets: [{
          label: 'Importance Weight',
          data: importances,
          backgroundColor: [
            'rgba(59, 130, 246, 0.7)',
            'rgba(139, 92, 246, 0.7)',
            'rgba(6, 182, 212, 0.7)',
            'rgba(16, 185, 129, 0.7)'
          ],
          borderColor: ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981'],
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // Algorithm Model Radar Comparison Chart
  renderModelComparisonRadar(canvasId) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    this.charts[canvasId] = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Accuracy', 'Precision', 'Recall', 'F1-Score', 'Speed', 'Interpretability'],
        datasets: [
          {
            label: 'Random Forest',
            data: [96, 95, 96, 95.5, 82, 75],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.2)'
          },
          {
            label: 'Support Vector Machine',
            data: [94, 93, 94, 93.5, 78, 65],
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.2)'
          },
          {
            label: 'Logistic Regression',
            data: [89, 90, 88, 89, 98, 95],
            borderColor: '#06b6d4',
            backgroundColor: 'rgba(6, 182, 212, 0.2)'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            grid: { color: 'rgba(255, 255, 255, 0.1)' },
            angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
            pointLabels: { color: '#94a3b8', font: { size: 11 } },
            ticks: { display: false }
          }
        },
        plugins: {
          legend: { labels: { color: '#f8fafc' } }
        }
      }
    });
  }

  // 2D Scatter Plot Canvas Visualizer
  renderScatterPlot(canvasId, dataset) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const dataPoints = dataset.rows.map(r => ({
      x: r[0],
      y: r[1],
      label: r[r.length - 1]
    }));

    const colorMap = {
      [dataset.classes[0]]: '#3b82f6',
      [dataset.classes[1]]: '#8b5cf6',
      [dataset.classes[2] || 'Default']: '#06b6d4'
    };

    const datasets = dataset.classes.map(c => ({
      label: c,
      data: dataPoints.filter(p => p.label === c),
      backgroundColor: colorMap[c] || '#10b981',
      pointRadius: 6,
      pointHoverRadius: 8
    }));

    this.charts[canvasId] = new Chart(ctx, {
      type: 'scatter',
      data: { datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: { display: true, text: dataset.features[0], color: '#94a3b8' },
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#94a3b8' }
          },
          y: {
            title: { display: true, text: dataset.features[1], color: '#94a3b8' },
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#94a3b8' }
          }
        },
        plugins: {
          legend: { labels: { color: '#f8fafc' } }
        }
      }
    });
  }
}

window.vizEngine = new VisualizationEngine();
