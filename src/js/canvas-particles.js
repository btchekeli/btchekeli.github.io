/**
 * Interactive Neural & Data Constellation Background
 * High performance HTML5 Canvas animation
 * Theme and Palette aware
 */

(function () {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let mouse = { x: null, y: null, radius: 140 };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initParticles();
  }

  function getParticleCount() {
    if (prefersReducedMotion) return 20;
    if (window.innerWidth < 768) return 35;
    if (window.innerWidth < 1200) return 65;
    return 90;
  }

  function getPaletteColors(palette, isLight) {
    switch (palette) {
      case 'emerald':
        return {
          primary: isLight ? 'rgba(5, 150, 105, ' : 'rgba(16, 185, 129, ',
          secondary: isLight ? 'rgba(13, 148, 136, ' : 'rgba(20, 184, 166, '
        };
      case 'sunset':
        return {
          primary: isLight ? 'rgba(225, 29, 72, ' : 'rgba(244, 63, 94, ',
          secondary: isLight ? 'rgba(234, 88, 12, ' : 'rgba(251, 146, 60, '
        };
      case 'amethyst':
        return {
          primary: isLight ? 'rgba(124, 58, 237, ' : 'rgba(168, 85, 247, ',
          secondary: isLight ? 'rgba(219, 39, 119, ' : 'rgba(244, 114, 182, '
        };
      case 'gold':
        return {
          primary: isLight ? 'rgba(180, 83, 9, ' : 'rgba(251, 191, 36, ',
          secondary: isLight ? 'rgba(217, 119, 6, ' : 'rgba(245, 158, 11, '
        };
      case 'sapphire':
      default:
        return {
          primary: isLight ? 'rgba(37, 99, 235, ' : 'rgba(56, 189, 248, ',
          secondary: isLight ? 'rgba(2, 132, 199, ' : 'rgba(96, 165, 250, '
        };
    }
  }

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.baseRadius = Math.random() * 2 + 1;
      this.radius = this.baseRadius;
      this.vx = (Math.random() - 0.5) * 0.75;
      this.vy = (Math.random() - 0.5) * 0.75;
      this.alpha = Math.random() * 0.5 + 0.3;
      this.isSecondary = Math.random() > 0.5;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx = -this.vx;
      if (this.y < 0 || this.y > height) this.vy = -this.vy;

      // Mouse interaction
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          this.x -= Math.cos(angle) * force * 1.5;
          this.y -= Math.sin(angle) * force * 1.5;
          this.radius = this.baseRadius * (1 + force * 0.8);
        } else {
          this.radius = this.baseRadius;
        }
      }
    }

    draw(colors) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      const baseColor = this.isSecondary ? colors.secondary : colors.primary;
      ctx.fillStyle = `${baseColor}${this.alpha})`;
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    const count = getParticleCount();
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
  }

  function connectParticles(colors, isLight) {
    const maxDist = 120;

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * (isLight ? 0.16 : 0.24);
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `${colors.primary}${alpha})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      // Connect to mouse
      if (mouse.x !== null && mouse.y !== null) {
        const dx = particles[i].x - mouse.x;
        const dy = particles[i].y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouse.radius) {
          const alpha = (1 - dist / mouse.radius) * 0.4;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `${colors.secondary}${alpha})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const currentPalette = document.documentElement.getAttribute('data-palette') || 'emerald';
    const isLight = currentTheme === 'light';
    const colors = getPaletteColors(currentPalette, isLight);

    ctx.clearRect(0, 0, width, height);

    particles.forEach(p => {
      p.update();
      p.draw(colors);
    });

    connectParticles(colors, isLight);
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  window.updateCanvasParticlesColor = function () {
    // triggers next frame automatically
  };

  resize();
  animate();
})();
