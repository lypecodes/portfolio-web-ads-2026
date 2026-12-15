(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     1. FUNDO DINÂMICO ANIMADO (ASTROLÁBIO E PARTÍCULAS SUAVES)
     ============================================================ */
  const canvas = document.getElementById('dynamic-bg-canvas');
  const ctx = canvas?.getContext('2d');
  let width = 0;
  let height = 0;
  let embers = [];
  let angleOuter = 0;
  let angleInner = 0;
  let pulsePhase = 0;
  let mouse = { x: -9999, y: -9999, normX: 0, normY: 0 };

  function initBackground() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(55, Math.max(26, Math.floor((width * height) / 24000)));
    embers = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.1,
      vy: -(0.12 + Math.random() * 0.22),
      radius: 1.2 + Math.random() * 2.1,
      alpha: 0.22 + Math.random() * 0.45,
      swayOffset: Math.random() * Math.PI * 2
    }));
  }

  function drawAstrolabe(cx, cy, radius, rotation, segments, alpha) {
    if (!ctx) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(212, 175, 55, ${alpha})`;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.setLineDash([6, 12]);
    ctx.arc(0, 0, radius * 0.88, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(212, 175, 55, ${alpha * 0.7})`;
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const innerR = i % 3 === 0 ? radius * 0.92 : radius * 0.96;
      ctx.beginPath();
      ctx.moveTo(Math.cos(theta) * innerR, Math.sin(theta) * innerR);
      ctx.lineTo(Math.cos(theta) * radius, Math.sin(theta) * radius);
      ctx.strokeStyle = `rgba(212, 175, 55, ${alpha * 1.2})`;
      ctx.stroke();
    }

    ctx.beginPath();
    const vertices = 8;
    for (let i = 0; i <= vertices; i++) {
      const theta = (i / vertices) * Math.PI * 2;
      const px = Math.cos(theta) * (radius * 0.72);
      const py = Math.sin(theta) * (radius * 0.72);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(212, 175, 55, ${alpha * 0.5})`;
    ctx.stroke();

    ctx.restore();
  }

  function renderBackground() {
    if (!ctx || !canvas || reducedMotion || document.hidden) return;

    ctx.clearRect(0, 0, width, height);

    pulsePhase += 0.012;
    angleOuter += 0.0009;
    angleInner -= 0.0014;

    const glowRadius = Math.max(width, height) * 0.55;
    const glowAlpha = 0.055 + Math.sin(pulsePhase) * 0.015;
    const grad = ctx.createRadialGradient(
      width * 0.5 + mouse.normX * 35,
      height * 0.28 + mouse.normY * 25,
      10,
      width * 0.5,
      height * 0.35,
      glowRadius
    );
    grad.addColorStop(0, `rgba(212, 175, 55, ${glowAlpha})`);
    grad.addColorStop(1, 'rgba(14, 12, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const baseR = Math.min(width, height) * 0.44;
    const centerX = width * 0.5 + mouse.normX * 22;
    const centerY = height * 0.45 + mouse.normY * 22;
    drawAstrolabe(centerX, centerY, baseR, angleOuter, 36, 0.075);
    drawAstrolabe(centerX, centerY, baseR * 0.62, angleInner, 24, 0.06);

    for (const p of embers) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(pulsePhase + p.swayOffset) * 0.1;

      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 130 && dist > 0) {
        const force = (1 - dist / 130) * 1.1;
        p.x += (dx / dist) * force;
        p.y += (dy / dist) * force;
      }

      if (p.y < -15) {
        p.y = height + 15;
        p.x = Math.random() * width;
      }
      if (p.x < -15) p.x = width + 15;
      if (p.x > width + 15) p.x = -15;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 2.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(234, 179, 8, ${p.alpha * 0.16})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 197, 66, ${p.alpha})`;
      ctx.fill();
    }

    requestAnimationFrame(renderBackground);
  }

  initBackground();
  if (!reducedMotion) requestAnimationFrame(renderBackground);
  window.addEventListener('resize', initBackground, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !reducedMotion) requestAnimationFrame(renderBackground);
  });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.normX = (e.clientX / Math.max(width, 1)) - 0.5;
    mouse.normY = (e.clientY / Math.max(height, 1)) - 0.5;
  }, { passive: true });

  /* ============================================================
     2. MENU MOBILE E ANIMAÇÃO DE ENTRADA DAS SEÇÕES
     ============================================================ */
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  mobileBtn?.addEventListener('click', () => {
    const isOpen = mobileMenu?.classList.toggle('open');
    mobileBtn.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu?.classList.remove('open');
      mobileBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal-section').forEach((sec) => observer.observe(sec));

  /* ============================================================
     3. FILTROS E MODAL DOS 5 PROJETOS
     ============================================================ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.filter;
      projectCards.forEach((card) => {
        if (category === 'all' || card.dataset.category === category) {
          card.classList.remove('hidden-card');
        } else {
          card.classList.add('hidden-card');
        }
      });
    });
  });

  const projectDetails = {
    villakakaw: {
      category: 'WEB & UI',
      title: 'Villa Kakaw — Catálogo Artesanal',
      description: 'Site vitrine colaborativo para confeitaria artesanal, estruturado com cards de produtos, paleta de cores personalizada, tipografia editorial e adaptação para dispositivos móveis.',
      highlights: [
        'Identidade visual personalizada com variáveis CSS',
        'Grid responsivo para exibição de catálogo',
        'Estrutura semântica em HTML5 e CSS3'
      ]
    },
    vagas: {
      category: 'WEB & IMPACTO SOCIAL',
      title: 'Plataforma de Vagas para Mulheres de Paracatu',
      description: 'Portal desenvolvido para conectar mulheres de Paracatu a oportunidades locais de emprego, com cadastro, filtros de candidatas e gestão de vagas.',
      highlights: [
        'Estrutura semântica em HTML5 e CSS3 responsivo',
        'Filtros dinâmicos de oportunidades em JavaScript',
        'Interface focada em acessibilidade e clareza'
      ]
    },
    arduino: {
      category: 'SISTEMAS EMBARCADOS',
      title: 'Robô Autônomo com Arduino',
      description: 'Protótipo robótico com leitura ultrassônica para detecção de obstáculos, controle de motores via Ponte H e navegação autônoma em tempo real.',
      highlights: [
        'Leitura de distância com sensor ultrassônico HC-SR04',
        'Controle de tração com driver Ponte H L298N',
        'Lógica de decisão embarcada em C/C++'
      ]
    },
    tli: {
      category: 'WEB & CMS',
      title: 'Site Institucional TLI Imob',
      description: 'Portal institucional responsivo para o segmento imobiliário, focado na apresentação organizada de imóveis, filtragem de catálogo e contato direto.',
      highlights: [
        'Catálogo visual de imóveis com filtros',
        'Otimização para dispositivos móveis',
        'Integração direta para atendimento comercial'
      ]
    },
    phlype: {
      category: 'FRONTEND & INTERATIVIDADE',
      title: 'Interfaces Web & Vitrine PHLYPE',
      description: 'Projetos frontend autorais e páginas interativas personalizadas construídas com semântica rigorosa, animações suaves e layout responsivo.',
      highlights: [
        'Layouts construídos manualmente com Flexbox e CSS Grid',
        'Micro-interações e transições suaves',
        'Identidade visual autoral sem uso de frameworks CSS'
      ]
    }
  };

  const modal = document.getElementById('project-modal');
  const modalCategory = document.getElementById('modal-project-category');
  const modalBody = document.getElementById('modal-project-body');
  const closeModalBtn = document.getElementById('close-project-modal');

  document.querySelectorAll('.project-detail-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const data = projectDetails[btn.dataset.id];
      if (!data || !modal) return;

      modalCategory.textContent = data.category;
      modalBody.innerHTML = `
        <h4 id="modal-project-title">${data.title}</h4>
        <p>${data.description}</p>
        <ul class="skill-list">
          ${data.highlights.map((item) => `<li class="skill-item"><i class="fa-solid fa-check"></i> ${item}</li>`).join('')}
        </ul>
      `;
      modal.classList.add('open');
    });
  });

  closeModalBtn?.addEventListener('click', () => modal?.classList.remove('open'));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') modal?.classList.remove('open');
  });

  /* ============================================================
     4. AVISO NA TELA, BOTÕES DE COPIAR E FORMULÁRIO
     ============================================================ */
  const toastBanner = document.getElementById('toast-banner');
  const toastMessage = document.getElementById('toast-message');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastBanner || !toastMessage) return;
    toastMessage.textContent = msg;
    toastBanner.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBanner.classList.remove('visible'), 3000);
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-copy');
      if (!val) return;
      navigator.clipboard?.writeText(val);
      showToast(`Copiado: ${val}`);
    });
  });

  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = document.getElementById('nome')?.value.trim();
    const assunto = document.getElementById('assunto')?.value;
    showToast(`Obrigado, ${nome}! Mensagem sobre "${assunto}" registrada.`);
    e.target.reset();
  });
})();