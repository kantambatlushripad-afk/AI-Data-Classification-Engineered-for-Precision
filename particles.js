/* ==========================================================================
   NEURAL NETWORK CANVAS & PARTICLES ANIMATION
   Interactive mouse vector physics, glowing data nodes, dynamic connections
   ========================================================================== */

class NeuralNetworkBackground {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.numParticles = 75;
    this.maxDistance = 140;
    this.mouse = { x: null, y: null, radius: 180 };
    
    this.init();
    this.animate();
    this.addEventListeners();
  }

  init() {
    this.resize();
    this.createParticles();
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }

  createParticles() {
    this.particles = [];
    for (let i = 0; i < this.numParticles; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: Math.random() * 2 + 1.5,
        color: this.getRandomColor(),
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.03 + Math.random() * 0.02
      });
    }
  }

  getRandomColor() {
    const colors = [
      '#3b82f6', // Primary Blue
      '#8b5cf6', // Cyber Violet
      '#06b6d4', // Neon Cyan
      '#10b981'  // Emerald
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  addEventListeners() {
    window.addEventListener('resize', () => {
      this.resize();
      this.createParticles();
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      
      // Update custom cursor positioning
      const dot = document.getElementById('cursor-dot');
      const glow = document.getElementById('cursor-glow');
      if (dot && glow) {
        dot.style.left = `${e.clientX}px`;
        dot.style.top = `${e.clientY}px`;
        glow.style.left = `${e.clientX}px`;
        glow.style.top = `${e.clientY}px`;
      }
    });

    window.addEventListener('mouseleave', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }

  drawParticle(p) {
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = p.color;
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = p.color;
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
  }

  drawLines() {
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const p1 = this.particles[i];
        const p2 = this.particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.maxDistance) {
          const alpha = (1 - dist / this.maxDistance) * 0.35;
          this.ctx.beginPath();
          this.ctx.moveTo(p1.x, p1.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
          this.ctx.lineWidth = 1;
          this.ctx.stroke();
        }
      }

      // Mouse interactivity lines
      if (this.mouse.x !== null && this.mouse.y !== null) {
        const p = this.particles[i];
        const dx = p.x - this.mouse.x;
        const dy = p.y - this.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.mouse.radius) {
          const alpha = (1 - dist / this.mouse.radius) * 0.6;
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(this.mouse.x, this.mouse.y);
          this.ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
          this.ctx.lineWidth = 1.2;
          this.ctx.stroke();

          // Slight repulsion effect
          const force = (this.mouse.radius - dist) / this.mouse.radius;
          p.x += (dx / dist) * force * 1.5;
          p.y += (dy / dist) * force * 1.5;
        }
      }
    }
  }

  update() {
    for (let p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;

      // Bounce on edges
      if (p.x < 0 || p.x > this.width) p.vx *= -1;
      if (p.y < 0 || p.y > this.height) p.vy *= -1;

      // Pulse animation
      p.pulse += p.pulseSpeed;
      p.radius = (Math.sin(p.pulse) * 0.5 + 1.5) * 1.8;
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.drawLines();
    for (let p of this.particles) {
      this.drawParticle(p);
    }
    this.update();
    requestAnimationFrame(() => this.animate());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new NeuralNetworkBackground('bg-canvas');
});
