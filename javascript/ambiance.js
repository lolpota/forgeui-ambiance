/**
 * ForgeUI Ambiance — JavaScript Engine
 * Ambient orbs, ripple effects, smooth transitions,
 * theme controls, and UI micro-interactions.
 */

(function () {
  'use strict';

  const LOG = '[Ambiance]';
  const PREFIX = 'amb';
  const STORAGE_KEY = 'forgeui-ambiance-config';

  // ─────────────────────────────────────────────────────────────
  //  DEFAULT CONFIG  (overridden by settings saved in Python)
  // ─────────────────────────────────────────────────────────────
  const DEFAULT_CONFIG = {
    accentColor: '#7c3aed',
    accentLight: '#a78bfa',
    accentGlow: 'rgba(124,58,237,0.30)',
    blurIntensity: 14,     // px
    orbsEnabled: true,
    animationsEnabled: true,
    rippleEnabled: true,
    glowOnHover: true,
    compactMode: false,
  };

  let config = { ...DEFAULT_CONFIG };

  // ─────────────────────────────────────────────────────────────
  //  UTILITY
  // ─────────────────────────────────────────────────────────────
  function log(...args) {
    console.log(LOG, ...args);
  }

  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        config = { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
        log('Config loaded from storage:', config);
      }
    } catch (e) {
      log('Could not load config, using defaults.');
    }
  }

  function saveConfig(updates) {
    config = { ...config, ...updates };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (e) { /* storage unavailable */ }
    applyConfig();
  }

  // Expose config API for the Python settings tab to call
  window.AmbianceConfig = { load: loadConfig, save: saveConfig, get: () => config };

  // ─────────────────────────────────────────────────────────────
  //  APPLY DESIGN TOKENS FROM CONFIG
  // ─────────────────────────────────────────────────────────────
  function applyConfig() {
    const root = document.documentElement;

    // Accent color
    root.style.setProperty('--amb-accent', config.accentColor);
    root.style.setProperty('--amb-violet', config.accentColor);
    root.style.setProperty('--amb-accent-light', config.accentLight);
    root.style.setProperty('--amb-violet-light', config.accentLight);
    root.style.setProperty('--amb-accent-glow', config.accentGlow);

    // Blur intensity
    const blurPx = Math.max(4, Math.min(32, config.blurIntensity));
    root.style.setProperty('--amb-blur-md', `blur(${blurPx}px) saturate(180%)`);
    root.style.setProperty('--amb-blur-lg', `blur(${blurPx * 1.7}px) saturate(220%)`);

    // Compact mode
    if (config.compactMode) {
      document.body.classList.add('amb-compact');
    } else {
      document.body.classList.remove('amb-compact');
    }

    // Orbs
    if (!config.orbsEnabled) {
      document.querySelectorAll('.amb-orb').forEach(o => o.remove());
    } else if (!document.querySelector('.amb-orb')) {
      createOrbs();
    }

    // Animations
    if (!config.animationsEnabled) {
      document.body.classList.add('amb-no-animations');
    } else {
      document.body.classList.remove('amb-no-animations');
    }
  }

  // ─────────────────────────────────────────────────────────────
  //  AMBIENT BACKGROUND ORBS
  // ─────────────────────────────────────────────────────────────
  const ORB_DEFS = [
    {
      size: 580, opacity: 0.55,
      color: 'rgba(124, 58, 237, 0.12)',
      top: '-80px', left: '-80px',
      duration: '14s', delay: '0s',
      x1: '40px', y1: '-25px', x2: '-20px', y2: '35px',
    },
    {
      size: 460, opacity: 0.45,
      color: 'rgba(56, 189, 248, 0.09)',
      bottom: '-60px', right: '-60px',
      duration: '18s', delay: '-6s',
      x1: '-35px', y1: '20px', x2: '25px', y2: '-30px',
    },
    {
      size: 340, opacity: 0.35,
      color: 'rgba(240, 171, 252, 0.07)',
      top: '45%', left: '55%',
      duration: '22s', delay: '-11s',
      x1: '20px', y1: '30px', x2: '-30px', y2: '-20px',
    },
    {
      size: 250, opacity: 0.25,
      color: 'rgba(52, 211, 153, 0.06)',
      top: '70%', left: '10%',
      duration: '16s', delay: '-4s',
      x1: '15px', y1: '-20px', x2: '-10px', y2: '25px',
    },
  ];

  function createOrbs() {
    if (!config.orbsEnabled) return;
    if (document.querySelector('.amb-orb')) return;

    ORB_DEFS.forEach((def, i) => {
      const orb = document.createElement('div');
      orb.className = 'amb-orb';
      orb.setAttribute('aria-hidden', 'true');

      Object.assign(orb.style, {
        width: `${def.size}px`,
        height: `${def.size}px`,
        background: `radial-gradient(circle, ${def.color} 0%, transparent 70%)`,
        top: def.top || 'auto',
        left: def.left || 'auto',
        bottom: def.bottom || 'auto',
        right: def.right || 'auto',
        '--orb-opacity': def.opacity,
        '--orb-duration': def.duration,
        '--orb-x1': def.x1,
        '--orb-y1': def.y1,
        '--orb-x2': def.x2,
        '--orb-y2': def.y2,
        animationDelay: def.delay,
      });

      document.body.appendChild(orb);
    });

    log('Ambient orbs created.');
  }

  // ─────────────────────────────────────────────────────────────
  //  RIPPLE EFFECT ON BUTTONS
  // ─────────────────────────────────────────────────────────────
  function setupRipples() {
    if (!config.rippleEnabled) return;

    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('button, .gr-button');
      if (!btn) return;

      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      const ripple = document.createElement('span');
      ripple.className = 'amb-ripple';
      Object.assign(ripple.style, {
        width: `${size}px`,
        height: `${size}px`,
        left: `${x}px`,
        top: `${y}px`,
      });

      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });

    log('Ripple effects enabled.');
  }

  // ─────────────────────────────────────────────────────────────
  //  SCROLL PROGRESS INDICATOR
  // ─────────────────────────────────────────────────────────────
  function createScrollProgress() {
    const bar = document.createElement('div');
    bar.id = 'amb-scroll-bar';
    Object.assign(bar.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      height: '2px',
      width: '0%',
      background: 'linear-gradient(90deg, #7c3aed, #38bdf8)',
      boxShadow: '0 0 8px rgba(124,58,237,0.6)',
      zIndex: '99999',
      transition: 'width 0.1s linear',
      pointerEvents: 'none',
    });
    document.body.appendChild(bar);

    window.addEventListener('scroll', () => {
      const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      bar.style.width = `${pct}%`;
    }, { passive: true });
  }

  // ─────────────────────────────────────────────────────────────
  //  FADE-IN OBSERVER — cards and blocks animate into view
  // ─────────────────────────────────────────────────────────────
  function setupIntersectionObserver() {
    if (!config.animationsEnabled || !('IntersectionObserver' in window)) return;

    const style = document.createElement('style');
    style.textContent = `
      .amb-reveal {
        opacity: 0;
        transform: translateY(12px);
        transition: opacity 0.4s cubic-bezier(0.4,0,0.2,1),
                    transform 0.4s cubic-bezier(0.4,0,0.2,1);
      }
      .amb-reveal.amb-visible {
        opacity: 1;
        transform: translateY(0);
      }
      .amb-no-animations * {
        animation: none !important;
        transition: none !important;
      }
      .amb-compact .block,
      .amb-compact .panel {
        padding: 8px !important;
      }
      .amb-compact .tab-nav button {
        padding: 6px 12px !important;
        font-size: 11px !important;
      }
    `;
    document.head.appendChild(style);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('amb-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    // Observe blocks added after initial load too
    const mutationObs = new MutationObserver((mutations) => {
      mutations.forEach(m => {
        m.addedNodes.forEach(node => {
          if (node.nodeType !== 1) return;
          const blocks = node.matches?.('.block, .panel, .gr-block')
            ? [node]
            : [...(node.querySelectorAll?.('.block, .panel, .gr-block') ?? [])];
          blocks.forEach(b => {
            b.classList.add('amb-reveal');
            observer.observe(b);
          });
        });
      });
    });

    setTimeout(() => {
      document.querySelectorAll('.block, .panel, .gr-block').forEach((el, i) => {
        el.classList.add('amb-reveal');
        // Stagger initial items slightly
        el.style.transitionDelay = `${Math.min(i * 0.03, 0.3)}s`;
        observer.observe(el);
      });

      mutationObs.observe(document.body, { childList: true, subtree: true });
    }, 300);

    log('Intersection observer set up.');
  }

  // ─────────────────────────────────────────────────────────────
  //  ENHANCED SLIDER FILL (visual progress fill on range inputs)
  // ─────────────────────────────────────────────────────────────
  function updateSliderFill(slider) {
    const min = parseFloat(slider.min) || 0;
    const max = parseFloat(slider.max) || 100;
    const val = parseFloat(slider.value) || 0;
    const pct = ((val - min) / (max - min)) * 100;

    slider.style.background = `linear-gradient(
      to right,
      var(--amb-violet) 0%,
      var(--amb-violet-light) ${pct}%,
      var(--amb-glass-3) ${pct}%,
      var(--amb-glass-3) 100%
    )`;
  }

  function setupSliders() {
    document.addEventListener('input', (e) => {
      if (e.target.type === 'range') {
        updateSliderFill(e.target);
      }
    });

    // Initialize existing sliders
    setTimeout(() => {
      document.querySelectorAll('input[type="range"]').forEach(updateSliderFill);
    }, 1000);

    // Re-initialize when new sliders appear
    const sliderObs = new MutationObserver(() => {
      document.querySelectorAll('input[type="range"]:not([data-amb-init])').forEach(s => {
        s.setAttribute('data-amb-init', '1');
        updateSliderFill(s);
      });
    });
    sliderObs.observe(document.body, { childList: true, subtree: true });
  }

  // ─────────────────────────────────────────────────────────────
  //  GENERATE BUTTON — PULSING GLOW WHEN ACTIVE
  // ─────────────────────────────────────────────────────────────
  function watchGenerateState() {
    const selectors = ['#txt2img_generate', '#img2img_generate', 'button[id$="_generate"]'];

    function findButtons() {
      return selectors.flatMap(s => [...document.querySelectorAll(s)]);
    }

    function startGenerating() {
      findButtons().forEach(btn => btn.classList.add('amb-generating'));
    }

    function stopGenerating() {
      findButtons().forEach(btn => btn.classList.remove('amb-generating'));
    }

    // Detect generation via interrupt button visibility
    const interruptObs = new MutationObserver(() => {
      const interrupt = document.querySelector('#txt2img_interrupt, #img2img_interrupt, button[id$="_interrupt"]');
      if (interrupt) {
        const visible = interrupt.style.display !== 'none' && !interrupt.disabled;
        visible ? startGenerating() : stopGenerating();
      }
    });
    interruptObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'disabled'] });

    // Add pulse animation style
    const style = document.createElement('style');
    style.textContent = `
      @keyframes amb-gen-pulse {
        0%, 100% { box-shadow: 0 0 32px rgba(124,58,237,0.55), 0 4px 20px rgba(0,0,0,0.45); }
        50%       { box-shadow: 0 0 64px rgba(124,58,237,0.80), 0 8px 32px rgba(0,0,0,0.55); }
      }
      button.amb-generating {
        animation: amb-gen-pulse 1.6s ease-in-out infinite,
                   amb-gradient-shift 6s ease infinite !important;
      }
    `;
    document.head.appendChild(style);
  }

  // ─────────────────────────────────────────────────────────────
  //  KEYBOARD SHORTCUT — TOGGLE COMPACT MODE
  //  Alt + Shift + C = toggle compact
  // ─────────────────────────────────────────────────────────────
  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.altKey && e.shiftKey && e.key === 'C') {
        e.preventDefault();
        saveConfig({ compactMode: !config.compactMode });
        showToast(config.compactMode ? 'Compact mode on' : 'Compact mode off');
      }
      // Alt+Shift+O = toggle orbs
      if (e.altKey && e.shiftKey && e.key === 'O') {
        e.preventDefault();
        saveConfig({ orbsEnabled: !config.orbsEnabled });
        showToast(config.orbsEnabled ? 'Ambient orbs on' : 'Ambient orbs off');
      }
    });
  }

  // ─────────────────────────────────────────────────────────────
  //  IN-APP TOAST NOTIFICATION
  // ─────────────────────────────────────────────────────────────
  function showToast(msg, duration = 2500) {
    // Remove existing
    document.querySelectorAll('.amb-toast').forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = 'amb-toast';
    toast.textContent = msg;
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '24px',
      left: '50%',
      transform: 'translateX(-50%) translateY(0)',
      background: 'rgba(13,13,26,0.92)',
      backdropFilter: 'blur(14px) saturate(180%)',
      border: '1px solid rgba(167,139,250,0.35)',
      borderRadius: '24px',
      padding: '10px 20px',
      color: '#a78bfa',
      fontSize: '13px',
      fontWeight: '500',
      fontFamily: 'Inter, sans-serif',
      boxShadow: '0 4px 24px rgba(0,0,0,0.5), 0 0 16px rgba(124,58,237,0.25)',
      zIndex: '999999',
      pointerEvents: 'none',
      animation: 'amb-toast-in 0.3s ease forwards',
    });

    const toastStyle = document.createElement('style');
    toastStyle.textContent = `
      @keyframes amb-toast-in {
        from { opacity:0; transform:translateX(-50%) translateY(16px); }
        to   { opacity:1; transform:translateX(-50%) translateY(0); }
      }
      @keyframes amb-toast-out {
        from { opacity:1; transform:translateX(-50%) translateY(0); }
        to   { opacity:0; transform:translateX(-50%) translateY(16px); }
      }
    `;
    if (!document.getElementById('amb-toast-style')) {
      toastStyle.id = 'amb-toast-style';
      document.head.appendChild(toastStyle);
    }

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'amb-toast-out 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // Expose globally so settings tab can call it
  window.AmbianceToast = showToast;

  // ─────────────────────────────────────────────────────────────
  //  SETTINGS TAB — LIVE PREVIEW
  //  Called from the Gradio settings tab via JS eval
  // ─────────────────────────────────────────────────────────────
  window.AmbianceApplyPreview = function (settings) {
    try {
      const parsed = typeof settings === 'string' ? JSON.parse(settings) : settings;
      saveConfig(parsed);
      showToast('Preview applied!');
    } catch (e) {
      log('ApplyPreview error:', e);
    }
  };

  // ─────────────────────────────────────────────────────────────
  //  PROMPT ENHANCEMENTS
  // ─────────────────────────────────────────────────────────────
  function enhancePrompts() {
    const promptSelector = 'textarea[id*="prompt"], textarea[data-testid*="prompt"]';

    function addCharCounter(textarea) {
      if (textarea.dataset.ambCounter) return;
      textarea.dataset.ambCounter = '1';

      const counter = document.createElement('span');
      counter.className = 'amb-char-counter';
      Object.assign(counter.style, {
        position: 'absolute',
        bottom: '6px',
        right: '10px',
        fontSize: '10px',
        color: 'rgba(148,163,184,0.5)',
        fontFamily: 'Inter, sans-serif',
        pointerEvents: 'none',
        userSelect: 'none',
      });

      const wrapper = textarea.parentElement;
      if (wrapper) {
        const wStyle = window.getComputedStyle(wrapper);
        if (wStyle.position === 'static') wrapper.style.position = 'relative';
        wrapper.appendChild(counter);

        const update = () => {
          const len = textarea.value.length;
          counter.textContent = len > 0 ? `${len} chars` : '';
          counter.style.color = len > 900 ? 'rgba(239,68,68,0.7)' : 'rgba(148,163,184,0.5)';
        };
        textarea.addEventListener('input', update);
        update();
      }
    }

    setTimeout(() => {
      document.querySelectorAll(promptSelector).forEach(addCharCounter);
    }, 1500);

    new MutationObserver(() => {
      document.querySelectorAll(`${promptSelector}:not([data-amb-counter])`).forEach(addCharCounter);
    }).observe(document.body, { childList: true, subtree: true });
  }

  // ─────────────────────────────────────────────────────────────
  //  INIT
  // ─────────────────────────────────────────────────────────────
  function init() {
    log('Initializing...');

    loadConfig();
    applyConfig();
    createOrbs();
    setupRipples();
    createScrollProgress();
    setupIntersectionObserver();
    setupSliders();
    watchGenerateState();
    setupKeyboardShortcuts();
    enhancePrompts();

    log('Initialized. Config:', config);
    log('Keyboard shortcuts: Alt+Shift+C = compact mode | Alt+Shift+O = toggle orbs');
  }

  // ─────────────────────────────────────────────────────────────
  //  BOOT
  // ─────────────────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(init, 400));
  } else {
    setTimeout(init, 400);
  }

})();
