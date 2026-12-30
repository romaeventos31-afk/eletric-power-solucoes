/* =========================================================
   ELETRIC POWER — script.js
   Menu mobile · Header sticky · Scroll suave · Filtro de produtos
   Contador animado · Reveal on scroll · Modal privacidade
   Validação de formulário · Envio via WhatsApp · Utilitários
   ========================================================= */

(function () {
  'use strict';

  /* ---------------------------------------------------------
     CONFIGURAÇÕES GLOBAIS
     Centralize aqui o que pode mudar com facilidade.
     --------------------------------------------------------- */
  const CONFIG = {
    whatsappNumber: '5527997797987', // DDI + DDD + número (sem espaços)
    scrollOffset: 88,                  // compensa o header fixo
    counterDuration: 1800,             // ms da animação dos números
    revealThreshold: 0.15,             // % do elemento visível p/ revelar
  };

  /* ---------------------------------------------------------
     HELPERS
     --------------------------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const debounce = (fn, wait = 150) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  };

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     1. ANO AUTOMÁTICO NO FOOTER
     --------------------------------------------------------- */
  function initYear() {
    const el = $('#ano');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     2. HEADER STICKY (muda de estilo ao rolar)
     --------------------------------------------------------- */
  function initHeaderScroll() {
    const header = $('#header');
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 20);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------
     3. MENU MOBILE
     --------------------------------------------------------- */
  function initMobileMenu() {
    const hamburger = $('#hamburger');
    const nav = $('#nav');
    if (!hamburger || !nav) return;

    const icon = hamburger.querySelector('i');

    const openMenu = () => {
      nav.classList.add('is-open');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Fechar menu');
      if (icon) icon.classList.replace('fa-bars', 'fa-xmark');
      document.body.style.overflow = 'hidden';
    };

    const closeMenu = () => {
      nav.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Abrir menu');
      if (icon) icon.classList.replace('fa-xmark', 'fa-bars');
      document.body.style.overflow = '';
    };

    const toggleMenu = () =>
      nav.classList.contains('is-open') ? closeMenu() : openMenu();

    hamburger.addEventListener('click', toggleMenu);

    // Fecha ao clicar em qualquer link do menu
    $$('.nav__link', nav).forEach((link) =>
      link.addEventListener('click', closeMenu)
    );

    // Fecha ao clicar fora do menu (mobile)
    document.addEventListener('click', (e) => {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || hamburger.contains(e.target)) return;
      closeMenu();
    });

    // Fecha ao redimensionar para desktop
    window.addEventListener(
      'resize',
      debounce(() => {
        if (window.innerWidth > 860) closeMenu();
      }, 200)
    );

    // Fecha com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) closeMenu();
    });
  }

  /* ---------------------------------------------------------
     4. SCROLL SUAVE COM COMPENSAÇÃO DO HEADER
     (fallback p/ browsers antigos — o CSS já cobre a maioria)
     --------------------------------------------------------- */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (!id || id === '#' || id.length < 2) return;

        const target = document.querySelector(id);
        if (!target) return;

        e.preventDefault();
        const top =
          target.getBoundingClientRect().top +
          window.scrollY -
          CONFIG.scrollOffset;

        window.scrollTo({
          top,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      });
    });
  }

  /* ---------------------------------------------------------
     5. LINK ATIVO NO MENU CONFORME SEÇÃO VISÍVEL
     --------------------------------------------------------- */
  function initActiveNav() {
    const sections = $$('section[id]');
    const links = $$('.nav__link');
    if (!sections.length || !links.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          links.forEach((link) => {
            link.classList.toggle(
              'is-active',
              link.getAttribute('href') === `#${id}`
            );
          });
        });
      },
      {
        rootMargin: `-${CONFIG.scrollOffset}px 0px -55% 0px`,
        threshold: 0,
      }
    );

    sections.forEach((s) => observer.observe(s));
  }

  /* ---------------------------------------------------------
     6. FILTRO DE PRODUTOS
     --------------------------------------------------------- */
  function initProductFilter() {
    const buttons = $$('.filtro');
    const cards = $$('.produto');
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;

        // Estado dos botões
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        // Mostrar/ocultar cards com transição
        cards.forEach((card) => {
          const match = filter === 'todos' || card.dataset.category === filter;

          if (match) {
            card.style.display = '';
            card.style.animation = 'none';
            // force reflow p/ reiniciar animação
            void card.offsetWidth;
            card.style.animation = 'fadeIn .35s ease';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* ---------------------------------------------------------
     7. CONTADOR ANIMADO (seção Sobre)
     --------------------------------------------------------- */
  function initCounters() {
    const counters = $$('.stat__num');
    if (!counters.length) return;

    const animate = (el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      if (prefersReducedMotion()) {
        el.textContent = target;
        return;
      }

      const start = performance.now();
      const dur = CONFIG.counterDuration;

      const tick = (now) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / dur, 1);
        // easing out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((c) => observer.observe(c));
  }

  /* ---------------------------------------------------------
     8. REVEAL ON SCROLL (anima elementos ao aparecer)
     Aplica a classe .reveal automaticamente em blocos-chave
     --------------------------------------------------------- */
  function initReveal() {
    if (prefersReducedMotion()) return;

    const selectors = [
      '.section__head',
      '.sobre__text',
      '.sobre__info',
      '.produto',
      '.servico',
      '.diferencial',
      '.depoimento',
      '.contato__item',
      '.contato__form',
      '.footer__col',
    ];

    const targets = $$(selectors.join(','));
    if (!targets.length) return;

    targets.forEach((el) => el.classList.add('reveal'));

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: CONFIG.revealThreshold, rootMargin: '0px 0px -60px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ---------------------------------------------------------
     9. MODAL DE POLÍTICA DE PRIVACIDADE
     --------------------------------------------------------- */
  function initPrivacyModal() {
    const modal = $('#modalPrivacidade');
    const openBtn = $('#openPrivacidade');
    const closeBtn = $('#closePrivacidade');
    if (!modal || !openBtn) return;

    let lastFocused = null;

    const open = (e) => {
      if (e) e.preventDefault();
      lastFocused = document.activeElement;
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      closeBtn?.focus();
    };

    const close = () => {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    openBtn.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);

    // Fecha clicando no overlay
    modal.addEventListener('click', (e) => {
      if (e.target.hasAttribute('data-close')) close();
    });

    // Fecha com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });

    // Trap simples de foco (acessibilidade)
    modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !modal.classList.contains('is-open')) return;
      const focusable = modal.querySelectorAll(
        'button, a[href], input, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------------------------------------------------------
     10. FORMULÁRIO DE CONTATO
     Validação + envio via WhatsApp (sem backend)
     --------------------------------------------------------- */
  function initContactForm() {
    const form = $('#contatoForm');
    const feedback = $('#formFeedback');
    if (!form) return;

    const showFeedback = (msg, type) => {
      if (!feedback) return;
      feedback.textContent = msg;
      feedback.classList.remove('is-success', 'is-error');
      if (type) feedback.classList.add(`is-${type}`);
    };

    const setInvalid = (field, invalid) => {
      field.classList.toggle('is-invalid', invalid);
    };

    // Máscara simples de telefone
    const phoneInput = $('#telefone');
    if (phoneInput) {
      phoneInput.addEventListener('input', () => {
        let v = phoneInput.value.replace(/\D/g, '').slice(0, 11);
        if (v.length > 6) {
          v = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
        } else if (v.length > 2) {
          v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
        } else if (v.length > 0) {
          v = `(${v}`;
        }
        phoneInput.value = v;
      });
    }

    const validate = () => {
      const nome = $('#nome');
      const telefone = $('#telefone');
      const email = $('#email');
      const mensagem = $('#mensagem');

      let ok = true;

      // Nome
      const nomeOk = nome.value.trim().length >= 3;
      setInvalid(nome, !nomeOk);
      if (!nomeOk) ok = false;

      // Telefone (mínimo 10 dígitos)
      const telDigits = telefone.value.replace(/\D/g, '');
      const telOk = telDigits.length >= 10;
      setInvalid(telefone, !telOk);
      if (!telOk) ok = false;

      // E-mail (opcional, mas se preenchido precisa ser válido)
      const emailVal = email.value.trim();
      const emailOk =
        emailVal === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
      setInvalid(email, !emailOk);
      if (!emailOk) ok = false;

      // Mensagem
      const msgOk = mensagem.value.trim().length >= 5;
      setInvalid(mensagem, !msgOk);
      if (!msgOk) ok = false;

      return ok;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!validate()) {
        showFeedback(
          'Por favor, corrija os campos destacados antes de enviar.',
          'error'
        );
        return;
      }

      const nome = $('#nome').value.trim();
      const telefone = $('#telefone').value.trim();
      const email = $('#email').value.trim();
      const mensagem = $('#mensagem').value.trim();

      const lines = [
        'Olá! Vim pelo site da Eletric Power e gostaria de um orçamento.',
        '',
        `*Nome:* ${nome}`,
        `*Telefone:* ${telefone}`,
      ];
      if (email) lines.push(`*E-mail:* ${email}`);
      lines.push('', `*Mensagem:* ${mensagem}`);

      const text = encodeURIComponent(lines.join('\n'));
      const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${text}`;

      showFeedback('Tudo certo! Abrindo o WhatsApp...', 'success');

      setTimeout(() => {
        window.open(url, '_blank', 'noopener');
        form.reset();
        showFeedback(
          'Mensagem enviada! Continue a conversa no WhatsApp.',
          'success'
        );
      }, 500);
    });

    // Limpa erro ao digitar
    $$('input, textarea', form).forEach((field) => {
      field.addEventListener('input', () => setInvalid(field, false));
    });
  }

  /* ---------------------------------------------------------
     11. BOTÃO WHATSAPP FLUTUANTE — esconde quando footer visível
     (evita sobreposição visual no rodapé)
     --------------------------------------------------------- */
  function initFloatVisibility() {
    const float = $('.whatsapp-float');
    const footer = $('.footer');
    if (!float || !footer) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const visible = entry.isIntersecting;
          float.style.opacity = visible ? '0' : '1';
          float.style.pointerEvents = visible ? 'none' : 'auto';
        });
      },
      { threshold: 0.05 }
    );

    observer.observe(footer);
  }

  /* ---------------------------------------------------------
     12. BOTÃO "VOLTAR AO TOPO" (opcional — criado via JS)
     --------------------------------------------------------- */
  function initBackToTop() {
    const btn = document.createElement('button');
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Voltar ao topo');
    btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';

    // Estilos inline p/ não depender do CSS
    Object.assign(btn.style, {
      position: 'fixed',
      right: '22px',
      bottom: '96px',
      zIndex: '899',
      width: '46px',
      height: '46px',
      borderRadius: '50%',
      background: 'linear-gradient(135deg, #FFC107, #FF6B00)',
      color: '#0B2545',
      fontSize: '1rem',
      display: 'grid',
      placeItems: 'center',
      boxShadow: '0 8px 24px rgba(255,107,0,.4)',
      opacity: '0',
      pointerEvents: 'none',
      transition: 'opacity .25s ease, transform .25s ease',
      transform: 'translateY(10px)',
      cursor: 'pointer',
    });

    document.body.appendChild(btn);

    const onScroll = () => {
      const show = window.scrollY > 600;
      btn.style.opacity = show ? '1' : '0';
      btn.style.pointerEvents = show ? 'auto' : 'none';
      btn.style.transform = show ? 'translateY(0)' : 'translateY(10px)';
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    btn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    });

    // Ajuste mobile: sobe um pouco p/ não colidir com WhatsApp
    const adjustMobile = () => {
      if (window.innerWidth <= 640) {
        btn.style.right = '16px';
        btn.style.bottom = '78px';
      } else {
        btn.style.right = '22px';
        btn.style.bottom = '96px';
      }
    };
    window.addEventListener('resize', debounce(adjustMobile, 200));
    adjustMobile();
  }

  /* ---------------------------------------------------------
     13. LAZY LOAD DE IMAGENS (caso adicione depois)
     --------------------------------------------------------- */
  function initLazyImages() {
    const imgs = $$('img[data-src]');
    if (!imgs.length) return;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          obs.unobserve(img);
        });
      },
      { rootMargin: '200px' }
    );

    imgs.forEach((img) => observer.observe(img));
  }

  /* ---------------------------------------------------------
     BOOT — executa tudo quando o DOM estiver pronto
     --------------------------------------------------------- */
  function boot() {
    initYear();
    initHeaderScroll();
    initMobileMenu();
    initSmoothScroll();
    initActiveNav();
    initProductFilter();
    initCounters();
    initReveal();
    initPrivacyModal();
    initContactForm();
    initFloatVisibility();
    initBackToTop();
    initLazyImages();

    // Log discreto p/ confirmar carregamento em produção
    // (remova em produção se não quiser nada no console)
    // console.log('%c⚡ Eletric Power — site carregado', 'color:#FFC107;font-weight:bold');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
