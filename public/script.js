// ==========================================================================
// Direction 2 Interactive Studio Workbench + Dossier Deck
// ==========================================================================
(function () {
  'use strict';

  const root = document.documentElement;
  const THEME_KEY = 'portfolio-theme-v4';

  // --------------------------------------------------------------------------
  // Theme Switcher (Default: Light Warm Paper #faf6ee)
  // --------------------------------------------------------------------------
  const themeButtons = document.querySelectorAll('.theme-toggle');

  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', resolved);
    themeButtons.forEach((btn) => {
      btn.textContent = resolved === 'dark' ? '☀' : '☾';
      btn.setAttribute(
        'aria-label',
        resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    });
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolved === 'dark' ? '#101216' : '#faf6ee');
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme || 'light');

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  });

  // --------------------------------------------------------------------------
  // Scroll Progress Bar
  // --------------------------------------------------------------------------
  const scrollProgress = document.getElementById('scroll-progress');
  function updateScrollProgress() {
    if (!scrollProgress) return;
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
    scrollProgress.style.width = `${pct.toFixed(1)}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // --------------------------------------------------------------------------
  // Mobile Menu (Outside click/tap closes + background click/scroll lock)
  // --------------------------------------------------------------------------
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const menuBackdrop = document.getElementById('menu-backdrop');
  const backgroundRegions = document.querySelectorAll('main, footer');

  if (menuToggle && mobileNav) {
    let blockGhostClicksUntil = 0;

    const isInsideMenuOrToggle = (target) =>
      Boolean(target && (mobileNav.contains(target) || menuToggle.contains(target)));

    const preventBgScroll = (e) => {
      if (!mobileNav.classList.contains('open')) return;
      if (!mobileNav.contains(e.target) && e.cancelable) {
        e.preventDefault();
      }
    };

    const setMenuOpen = (open) => {
      const currentlyOpen = mobileNav.classList.contains('open');
      if (open === currentlyOpen) return;

      mobileNav.classList.toggle('open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.textContent = open ? 'Close' : 'Menu';

      if (menuBackdrop) {
        menuBackdrop.hidden = !open;
      }

      backgroundRegions.forEach((region) => {
        region.inert = open;
      });

      root.classList.toggle('menu-open', open);
      document.body.classList.toggle('menu-open', open);
    };

    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenuOpen(!mobileNav.classList.contains('open'));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    // Block background pointer/touch/click interactions while menu is open,
    // and swallow delayed synthetic clicks so nothing underneath gets triggered.
    const guardOutsideInteraction = (e) => {
      if (!mobileNav.classList.contains('open')) return;
      if (!isInsideMenuOrToggle(e.target)) {
        e.stopPropagation();
      }
    };

    document.addEventListener('pointerdown', guardOutsideInteraction, true);
    document.addEventListener('mousedown', guardOutsideInteraction, true);
    document.addEventListener('touchstart', guardOutsideInteraction, true);

    document.addEventListener(
      'click',
      (e) => {
        if (Date.now() < blockGhostClicksUntil) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (mobileNav.classList.contains('open') && !isInsideMenuOrToggle(e.target)) {
          e.preventDefault();
          e.stopPropagation();
          blockGhostClicksUntil = Date.now() + 350;
          setMenuOpen(false);
        }
      },
      true
    );

    if (menuBackdrop) {
      menuBackdrop.addEventListener('touchend', (e) => {
        if (!mobileNav.classList.contains('open')) return;
        if (e.cancelable) e.preventDefault();
        blockGhostClicksUntil = Date.now() + 350;
        setMenuOpen(false);
      });
    }

    window.addEventListener('touchmove', preventBgScroll, { passive: false });
    window.addEventListener('wheel', preventBgScroll, { passive: false });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && mobileNav.classList.contains('open')) {
        setMenuOpen(false);
      }
    });
  }

  // --------------------------------------------------------------------------
  // Copy Email Button
  // --------------------------------------------------------------------------
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    const defaultLabel = copyEmailBtn.textContent.trim();
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || 'paragilad@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'Copied paragilad@gmail.com ✓';
        setTimeout(() => {
          copyEmailBtn.textContent = defaultLabel;
        }, 2200);
      } catch (_) {
        copyEmailBtn.textContent = email;
      }
    });
  }

  // --------------------------------------------------------------------------
  // 3-Tab Hero Workbench
  // --------------------------------------------------------------------------
  let resizePipelineCanvas = () => {};
  let resizePhysicsCanvas = () => {};

  const wbTabs = document.querySelectorAll('.wb-tab');
  const wbPanes = document.querySelectorAll('.wb-pane');

  wbTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.wb;
      wbTabs.forEach((t) => {
        const active = t.dataset.wb === target;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      wbPanes.forEach((pane) => {
        const match = pane.id === `wb-${target}`;
        pane.classList.toggle('active', match);
        pane.hidden = !match;
      });
      if (target === 'pipeline') {
        requestAnimationFrame(() => resizePipelineCanvas());
        setTimeout(() => resizePipelineCanvas(), 50);
      } else if (target === 'physics') {
        requestAnimationFrame(() => resizePhysicsCanvas());
        setTimeout(() => resizePhysicsCanvas(), 50);
      }
    });
  });

  // --------------------------------------------------------------------------
  // Interactive API Workflow Demo (Frontend Simulation — Tab 02)
  // --------------------------------------------------------------------------
  const runApiBtn = document.getElementById('run-api-btn');
  const apiOutput = document.getElementById('api-output');
  const apiPayloads = [
    {
      mode: 'frontend-simulation',
      sampleStatus: 200,
      service: 'nodejs-commerce-gateway',
      orderId: 'gid://shopify/Order/9042817',
      sync: { firebaseUid: 'usr_9821', airtableRecord: 'rec8Kp2mQz', idempotent: true },
      fulfilledAt: '2026-12-09T06:42:11Z',
    },
    {
      mode: 'frontend-simulation',
      sampleStatus: 200,
      service: 'shopify-storefront-graphql',
      cartToken: 'c1-7f4e90b2',
      inventoryLock: 'reserved',
      shippingEstimate: { carrier: 'Express Courier', days: 2 },
    },
    {
      mode: 'frontend-simulation',
      sampleStatus: 202,
      service: 'webhook-worker-queue',
      topic: 'orders/paid',
      hmacVerified: true,
      retryAttempt: 0,
      queuedJobs: ['erp_invoice_sync', 'transactional_receipt'],
    },
  ];
  let apiRunIndex = 0;

  if (runApiBtn && apiOutput) {
    const apiStatusLabel = apiOutput.querySelector('span');
    const apiPre = apiOutput.querySelector('pre');

    runApiBtn.addEventListener('click', () => {
      if (apiStatusLabel) apiStatusLabel.textContent = 'SIMULATING · Sample Webhook & GraphQL Flow';
      if (apiPre) apiPre.textContent = '// Generating sample workflow payload (frontend simulation)...';
      runApiBtn.disabled = true;
      setTimeout(() => {
        const payload = apiPayloads[apiRunIndex % apiPayloads.length];
        apiRunIndex += 1;
        if (apiStatusLabel) {
          apiStatusLabel.textContent = `SIMULATED OUTPUT · ${payload.sampleStatus} OK (SAMPLE PAYLOAD)`;
        }
        if (apiPre) {
          apiPre.textContent = JSON.stringify(payload, null, 2);
        } else {
          apiOutput.textContent = JSON.stringify(payload, null, 2);
        }
        runApiBtn.disabled = false;
      }, 220);
    });
  }

  // --------------------------------------------------------------------------
  // Folder-Tab Case Study Deck + Category Filter + Expand All
  // --------------------------------------------------------------------------
  const folderDeck = document.getElementById('folder-deck');
  const folderTabs = Array.from(document.querySelectorAll('.folder-tab'));
  const dossiers = Array.from(document.querySelectorAll('.dossier'));
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const toggleAllBtn = document.getElementById('toggle-all-deck');

  function activateDeck(deckId) {
    folderTabs.forEach((tab) => {
      const active = tab.dataset.deck === deckId;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    dossiers.forEach((panel) => {
      const match = panel.dataset.projectId === deckId;
      panel.classList.toggle('active', match);
    });
  }

  folderTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activateDeck(tab.dataset.deck);
    });
  });

  document.querySelectorAll('[data-next-deck]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (folderDeck && folderDeck.classList.contains('is-expanded')) {
        folderDeck.classList.remove('is-expanded');
        if (toggleAllBtn) {
          toggleAllBtn.textContent = 'Expand All';
          toggleAllBtn.setAttribute('aria-pressed', 'false');
        }
      }

      const preferredId = btn.dataset.nextDeck;
      const visibleDossiers = dossiers.filter((d) => !d.hidden);
      let targetId = preferredId;

      if (visibleDossiers.length > 0 && !visibleDossiers.some((d) => d.dataset.projectId === preferredId)) {
        const currentIdx = visibleDossiers.findIndex((d) => d.classList.contains('active'));
        const nextDossier = visibleDossiers[(currentIdx + 1) % visibleDossiers.length];
        targetId = nextDossier.dataset.projectId;
      }

      if (targetId) {
        activateDeck(targetId);
        if (folderDeck) {
          folderDeck.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });
  });

  if (toggleAllBtn && folderDeck) {
    toggleAllBtn.addEventListener('click', () => {
      const expanded = folderDeck.classList.toggle('is-expanded');
      toggleAllBtn.textContent = expanded ? 'Folder View' : 'Expand All';
      toggleAllBtn.setAttribute('aria-pressed', String(expanded));
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));

      let firstVisibleId = null;
      let activeStillVisible = false;
      const currentActive = dossiers.find((d) => d.classList.contains('active'));

      dossiers.forEach((panel) => {
        const categories = (panel.dataset.category || '').split(',').map((c) => c.trim());
        const matches = filter === 'all' || categories.includes(filter);
        panel.hidden = !matches;
        if (matches && !firstVisibleId) {
          firstVisibleId = panel.dataset.projectId;
        }
        if (matches && currentActive === panel) {
          activeStillVisible = true;
        }
      });

      folderTabs.forEach((tab) => {
        const panel = dossiers.find((d) => d.dataset.projectId === tab.dataset.deck);
        tab.hidden = panel ? panel.hidden : false;
      });

      if (!activeStillVisible && firstVisibleId) {
        activateDeck(firstVisibleId);
      }
    });
  });

  // --------------------------------------------------------------------------
  // Stack Matrix Category Filter
  // --------------------------------------------------------------------------
  const stackTabs = Array.from(document.querySelectorAll('.stack-tab'));
  const stackPanels = Array.from(document.querySelectorAll('.stack-panel'));

  stackTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const group = tab.dataset.stack || 'all';
      stackTabs.forEach((t) => t.classList.toggle('active', t === tab));
      stackPanels.forEach((panel) => {
        panel.hidden = !(group === 'all' || panel.dataset.stackGroup === group);
      });
    });
  });

  // --------------------------------------------------------------------------
  // Interactive Commerce Pipeline Canvas (Tab 01)
  // Arrival-triggered dual-branch green dots every 4s + mobile 4-row layout
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('pipeline-canvas');
  const consoleLog = document.getElementById('console-log');
  const consoleStatus = document.getElementById('console-status');
  const simCheckoutBtn = document.getElementById('sim-checkout-btn');
  const simWebhookBtn = document.getElementById('sim-webhook-btn');
  const simResetBtn = document.getElementById('sim-reset-btn');

  if (canvas) {
    const ctx = canvas.getContext('2d');
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let draggingNode = null;
    let dragOffset = { x: 0, y: 0 };
    let pulses = [];
    let autoFlowPausedUntil = 0;

    const nodes = [
      { id: 'storefront', label: 'Storefront', sub: 'Liquid & JS', rx: 0.14, ry: 0.5, mrx: 0.5, mry: 0.14, color: '#ff5a36' },
      { id: 'checkout', label: 'Checkout UI', sub: 'Validation', rx: 0.4, ry: 0.25, mrx: 0.26, mry: 0.39, color: '#f5b700' },
      { id: 'functions', label: 'Functions', sub: 'Cart Rules', rx: 0.4, ry: 0.75, mrx: 0.74, mry: 0.39, color: '#a78bfa' },
      { id: 'nodeapi', label: 'Node.js API', sub: 'REST & Auth', rx: 0.65, ry: 0.5, mrx: 0.5, mry: 0.63, color: '#2563eb' },
      { id: 'database', label: 'Firebase / Airtable', sub: 'Order Sync', rx: 0.86, ry: 0.5, mrx: 0.5, mry: 0.87, color: '#10b981' },
    ];

    const edges = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
    ];

    const fullPipelineFlow = [
      [0, 2, 4],
      [1, 3],
    ];

    function getNodeSize(n) {
      const compact = width < 640;
      const labelFont = `700 ${compact ? 11 : 12}px "Plus Jakarta Sans", sans-serif`;
      const subFont = `500 ${compact ? 9.5 : 10.5}px "IBM Plex Mono", monospace`;
      ctx.font = labelFont;
      const labelW = ctx.measureText(n.label).width;
      ctx.font = subFont;
      const subW = ctx.measureText(n.sub).width;
      const minW = compact ? 102 : 118;
      const maxW = compact ? Math.max(minW, width - 24) : 190;
      const boxW = Math.min(maxW, Math.max(minW, Math.ceil(Math.max(labelW, subW)) + 34));
      const boxH = compact ? 42 : 46;
      return { compact, boxW, boxH, labelFont, subFont };
    }

    function computePositions() {
      const mobile = width < 640;
      nodes.forEach((n) => {
        const { boxW, boxH } = getNodeSize(n);
        const padX = boxW / 2 + 8;
        const padY = boxH / 2 + 6;
        if (!n.customPos) {
          n.x = Math.max(padX, Math.min(width - padX, (mobile ? n.mrx : n.rx) * width));
          n.y = Math.max(padY, Math.min(height - padY, (mobile ? n.mry : n.ry) * height));
        } else {
          n.x = Math.max(padX, Math.min(width - padX, n.x));
          n.y = Math.max(padY, Math.min(height - padY, n.y));
        }
      });
    }

    resizePipelineCanvas = function () {
      const rect = canvas.parentElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      canvas.width = width * DPR;
      canvas.height = height * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      computePositions();
    };

    function spawnPulse(edgeIdx, color = '#10b981', chainedEdges = null, speed = 1.75) {
      pulses.push({ edgeIdx, t: 0, speed, color, chainedEdges });
    }

    function launchChain(chain, color = '#10b981') {
      if (!chain.length) return;
      spawnPulse(chain[0], color, chain.slice(1));
    }

    function logEvent(badge, message) {
      if (consoleStatus) consoleStatus.textContent = badge;
      if (consoleLog) consoleLog.textContent = message;
    }

    function triggerCheckoutFlow(isAuto = false) {
      fullPipelineFlow.forEach((chain) => launchChain(chain, '#10b981'));
      if (!isAuto) {
        logEvent('CHECKOUT', 'POST /cart/add.js -> Cart Validation -> Node.js Order Sync -> 200 OK (41ms)');
      }
    }

    function triggerWebhookFlow() {
      launchChain([4], '#f5b700');
      launchChain([3], '#ff5a36');
      logEvent('WEBHOOK', 'HMAC Verified: orders/paid -> Node.js Worker -> Firebase & Airtable Synced');
    }

    function drawNode(n) {
      const { compact, boxW, boxH, labelFont, subFont } = getNodeSize(n);
      const x = n.x - boxW / 2;
      const y = n.y - boxH / 2;

      ctx.fillStyle = '#090a0d';
      ctx.beginPath();
      ctx.roundRect(x + 3, y + 3, boxW, boxH, 8);
      ctx.fill();

      ctx.fillStyle = '#1e222d';
      ctx.strokeStyle = n.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, boxW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = n.color;
      ctx.beginPath();
      ctx.arc(x + 12, y + boxH / 2, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f5f2eb';
      ctx.font = labelFont;
      ctx.fillText(n.label, x + 22, y + (compact ? 17 : 19));

      ctx.fillStyle = '#a4abb8';
      ctx.font = subFont;
      ctx.fillText(n.sub, x + 22, y + (compact ? 32 : 35));
    }

    let lastTickTime = performance.now();

    function tick(now = performance.now()) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTickTime) / 1000));
      lastTickTime = now;

      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        // Subtle grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < width; gx += 32) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, height);
          ctx.stroke();
        }
        for (let gy = 0; gy < height; gy += 32) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(width, gy);
          ctx.stroke();
        }

        // Edges
        edges.forEach(([aIdx, bIdx]) => {
          const a = nodes[aIdx];
          const b = nodes[bIdx];
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);
        });

        // Pulses
        const nextPulses = [];
        pulses.forEach((p) => {
          p.t += p.speed * dt;
          if (p.t >= 1) {
            if (p.chainedEdges && p.chainedEdges.length > 0) {
              nextPulses.push({
                edgeIdx: p.chainedEdges[0],
                t: 0,
                speed: p.speed,
                color: p.color,
                chainedEdges: p.chainedEdges.slice(1),
              });
            }
            return;
          }
          const [aIdx, bIdx] = edges[p.edgeIdx];
          const a = nodes[aIdx];
          const b = nodes[bIdx];
          const px = a.x + (b.x - a.x) * p.t;
          const py = a.y + (b.y - a.y) * p.t;

          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          nextPulses.push(p);
        });
        pulses = nextPulses;

        nodes.forEach(drawNode);
      }

      requestAnimationFrame(tick);
    }

    function getPointerPos(e) {
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches && e.touches[0] ? e.touches[0] : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0] : null);
      const clientX = touch ? touch.clientX : e.clientX;
      const clientY = touch ? touch.clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    function handlePointerDown(e) {
      const pos = getPointerPos(e);
      const hitPad = e.touches ? 10 : 0;
      const hit = nodes.find((n) => {
        const { boxW, boxH } = getNodeSize(n);
        return (
          Math.abs(pos.x - n.x) < boxW / 2 + hitPad &&
          Math.abs(pos.y - n.y) < boxH / 2 + hitPad
        );
      });
      if (hit) {
        if (e.cancelable) e.preventDefault();
        draggingNode = hit;
        dragOffset = { x: pos.x - hit.x, y: pos.y - hit.y };
        autoFlowPausedUntil = Date.now() + 8000;
        logEvent('INSPECT', `Dragging node: ${hit.label} (${hit.sub})`);
      }
    }

    function handlePointerMove(e) {
      if (!draggingNode) return;
      if (e.cancelable) e.preventDefault();
      const pos = getPointerPos(e);
      const { boxW, boxH } = getNodeSize(draggingNode);
      const padX = boxW / 2 + 8;
      const padY = boxH / 2 + 6;
      draggingNode.customPos = true;
      draggingNode.x = Math.max(padX, Math.min(width - padX, pos.x - dragOffset.x));
      draggingNode.y = Math.max(padY, Math.min(height - padY, pos.y - dragOffset.y));
    }

    function handlePointerUp() {
      draggingNode = null;
    }

    canvas.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);
    canvas.addEventListener('touchstart', handlePointerDown, { passive: false });
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);
    window.addEventListener('touchcancel', handlePointerUp);

    if (simCheckoutBtn) {
      simCheckoutBtn.addEventListener('click', () => {
        autoFlowPausedUntil = Date.now() + 8000;
        triggerCheckoutFlow(false);
      });
    }
    if (simWebhookBtn) {
      simWebhookBtn.addEventListener('click', () => {
        autoFlowPausedUntil = Date.now() + 8000;
        triggerWebhookFlow();
      });
    }
    if (simResetBtn) {
      simResetBtn.addEventListener('click', () => {
        nodes.forEach((n) => {
          n.customPos = false;
        });
        computePositions();
        pulses = [];
        logEvent('RESET', 'Pipeline graph restored to default architecture.');
      });
    }

    resizePipelineCanvas();
    window.addEventListener('resize', resizePipelineCanvas);
    tick();
    triggerCheckoutFlow(true);

    setInterval(() => {
      if (!document.hidden && Date.now() >= autoFlowPausedUntil) {
        triggerCheckoutFlow(true);
      }
    }, 4000);
  }

  // --------------------------------------------------------------------------
  // 2D Physics Skill Toybox Canvas (Tab 03)
  // --------------------------------------------------------------------------
  const physicsCanvas = document.getElementById('physics-canvas');
  const physicsDropBtn = document.getElementById('physics-drop-btn');

  if (physicsCanvas) {
    const pCtx = physicsCanvas.getContext('2d');
    const pDPR = Math.min(window.devicePixelRatio || 1, 2);
    let pWidth = 0;
    let pHeight = 0;
    let bodies = [];
    let grabbedBody = null;
    let grabOffset = { x: 0, y: 0 };

    const skills = [
      { label: 'Node.js', bg: '#ff5a36', fg: '#141414' },
      { label: 'Express.js', bg: '#f5b700', fg: '#141414' },
      { label: 'Shopify Liquid', bg: '#10b981', fg: '#141414' },
      { label: 'GraphQL API', bg: '#2563eb', fg: '#ffffff' },
      { label: 'Firebase', bg: '#f5b700', fg: '#141414' },
      { label: 'Airtable Sync', bg: '#ff5a36', fg: '#141414' },
      { label: 'Webhooks', bg: '#10b981', fg: '#141414' },
      { label: 'MongoDB', bg: '#2563eb', fg: '#ffffff' },
      { label: 'REST APIs', bg: '#141414', fg: '#faf6ee' },
    ];

    function buildBodies() {
      if (!pWidth || !pHeight) return;
      pCtx.font = '700 12px "IBM Plex Mono", monospace';
      const padX = 12;
      let cursorX = padX;
      let cursorY = 18;
      const rowH = 44;

      bodies = skills.map((s) => {
        const w = Math.ceil(pCtx.measureText(s.label).width) + 26;
        const h = 34;
        if (cursorX + w > pWidth - padX && cursorX > padX) {
          cursorX = padX;
          cursorY += rowH;
        }
        const body = {
          ...s,
          w,
          h,
          x: Math.max(10, Math.min(pWidth - w - 10, cursorX)),
          y: Math.max(10, Math.min(pHeight - h - 10, cursorY)),
          vx: (Math.random() - 0.5) * 2.2,
          vy: 0,
        };
        cursorX += w + 10;
        return body;
      });
    }

    resizePhysicsCanvas = function () {
      const rect = physicsCanvas.parentElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pWidth = rect.width;
      pHeight = rect.height;
      physicsCanvas.width = pWidth * pDPR;
      physicsCanvas.height = pHeight * pDPR;
      pCtx.setTransform(pDPR, 0, 0, pDPR, 0, 0);
      if (bodies.length === 0) {
        buildBodies();
      } else {
        bodies.forEach((b) => {
          b.x = Math.max(10, Math.min(pWidth - b.w - 10, b.x));
          b.y = Math.max(10, Math.min(pHeight - b.h - 10, b.y));
        });
      }
    };

    function dropAll() {
      if (!pWidth || !pHeight || bodies.length === 0) {
        resizePhysicsCanvas();
      }
      bodies.forEach((b, i) => {
        b.y = 14 + (i % 3) * 32;
        b.vx = (Math.random() - 0.5) * 5;
        b.vy = -Math.random() * 2;
      });
    }

    let lastPhysTime = performance.now();

    function stepPhysics(now = performance.now()) {
      const dt = Math.min(2.2, Math.max(0.25, (now - lastPhysTime) / 16.67));
      lastPhysTime = now;

      if (pWidth > 0 && pHeight > 0 && bodies.length > 0) {
        pCtx.clearRect(0, 0, pWidth, pHeight);

        const gravity = 0.28 * dt;
        const bounce = 0.58;
        const friction = Math.pow(0.992, dt);

        bodies.forEach((b) => {
          if (b === grabbedBody) return;
          b.vy += gravity;
          b.vx *= friction;
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          if (b.x < 10) {
            b.x = 10;
            b.vx = Math.abs(b.vx) * bounce;
          } else if (b.x + b.w > pWidth - 10) {
            b.x = pWidth - 10 - b.w;
            b.vx = -Math.abs(b.vx) * bounce;
          }

          if (b.y + b.h > pHeight - 10) {
            b.y = pHeight - 10 - b.h;
            b.vy = -Math.abs(b.vy) * bounce;
            if (Math.abs(b.vy) < 0.45) b.vy = 0;
            b.vx *= 0.92;
          } else if (b.y < 10) {
            b.y = 10;
            b.vy = Math.abs(b.vy) * bounce;
          }
        });

        // Pairwise box separation
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i];
            const b = bodies[j];
            const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
            const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
            if (overlapX > 0 && overlapY > 0) {
              if (overlapX < overlapY) {
                const push = overlapX / 2;
                if (a.x < b.x) {
                  a.x -= push;
                  b.x += push;
                } else {
                  a.x += push;
                  b.x -= push;
                }
                const avg = (a.vx + b.vx) * 0.4;
                a.vx = -a.vx * 0.4 + avg;
                b.vx = -b.vx * 0.4 + avg;
              } else {
                const push = overlapY / 2;
                if (a.y < b.y) {
                  a.y -= push;
                  b.y += push;
                } else {
                  a.y += push;
                  b.y -= push;
                }
                const avgY = (a.vy + b.vy) * 0.35;
                a.vy = avgY;
                b.vy = avgY;
              }
            }
          }
        }

        // Draw pills
        bodies.forEach((b) => {
          pCtx.fillStyle = '#141414';
          pCtx.beginPath();
          pCtx.roundRect(b.x + 3, b.y + 3, b.w, b.h, 8);
          pCtx.fill();

          pCtx.fillStyle = b.bg;
          pCtx.strokeStyle = '#141414';
          pCtx.lineWidth = 2;
          pCtx.beginPath();
          pCtx.roundRect(b.x, b.y, b.w, b.h, 8);
          pCtx.fill();
          pCtx.stroke();

          pCtx.fillStyle = b.fg;
          pCtx.font = '700 12px "IBM Plex Mono", monospace';
          pCtx.fillText(b.label, b.x + 13, b.y + 21);
        });
      }

      requestAnimationFrame(stepPhysics);
    }

    function getPhysPointer(e) {
      const rect = physicsCanvas.getBoundingClientRect();
      const touch = e.touches && e.touches[0] ? e.touches[0] : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0] : null);
      const clientX = touch ? touch.clientX : e.clientX;
      const clientY = touch ? touch.clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    function handlePhysStart(e) {
      if (!pWidth || !pHeight || bodies.length === 0) {
        resizePhysicsCanvas();
      }
      const pos = getPhysPointer(e);
      const hitPad = e.touches ? 8 : 0;
      grabbedBody =
        bodies.find(
          (b) =>
            pos.x >= b.x - hitPad &&
            pos.x <= b.x + b.w + hitPad &&
            pos.y >= b.y - hitPad &&
            pos.y <= b.y + b.h + hitPad
        ) || null;

      if (grabbedBody) {
        if (e.cancelable) e.preventDefault();
        grabOffset = { x: pos.x - grabbedBody.x, y: pos.y - grabbedBody.y };
        grabbedBody.vx = 0;
        grabbedBody.vy = 0;
      } else {
        // Tap empty canvas to give pills a playful upward bounce
        bodies.forEach((b) => {
          const cx = b.x + b.w / 2;
          const cy = b.y + b.h / 2;
          const dx = cx - pos.x;
          const dy = cy - pos.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140) {
            b.vy = -5.5 - Math.random() * 2.5;
            b.vx += (dx === 0 ? (Math.random() - 0.5) : Math.sign(dx)) * 2.2;
          }
        });
      }
    }

    function handlePhysMove(e) {
      if (!grabbedBody) return;
      if (e.cancelable) e.preventDefault();
      const pos = getPhysPointer(e);
      const nextX = Math.max(10, Math.min(pWidth - grabbedBody.w - 10, pos.x - grabOffset.x));
      const nextY = Math.max(10, Math.min(pHeight - grabbedBody.h - 10, pos.y - grabOffset.y));
      grabbedBody.vx = Math.max(-18, Math.min(18, (nextX - grabbedBody.x) * 0.55));
      grabbedBody.vy = Math.max(-18, Math.min(18, (nextY - grabbedBody.y) * 0.55));
      grabbedBody.x = nextX;
      grabbedBody.y = nextY;
    }

    function handlePhysEnd() {
      grabbedBody = null;
    }

    physicsCanvas.addEventListener('mousedown', handlePhysStart);
    window.addEventListener('mousemove', handlePhysMove);
    window.addEventListener('mouseup', handlePhysEnd);
    physicsCanvas.addEventListener('touchstart', handlePhysStart, { passive: false });
    window.addEventListener('touchmove', handlePhysMove, { passive: false });
    window.addEventListener('touchend', handlePhysEnd);
    window.addEventListener('touchcancel', handlePhysEnd);

    if (physicsDropBtn) {
      physicsDropBtn.addEventListener('click', dropAll);
    }

    window.addEventListener('resize', resizePhysicsCanvas);
    stepPhysics();
  }

  // --------------------------------------------------------------------------
  // Contact Form -> POST /api/contact
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const data = Object.fromEntries(new FormData(contactForm).entries());

      formStatus.className = 'form-status';
      formStatus.textContent = 'Sending message...';
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const payload = await res.json();

        if (!res.ok || !payload.success) {
          throw new Error(payload.message || 'Unable to send message.');
        }

        formStatus.className = 'form-status success';
        formStatus.textContent = payload.message || 'Message received. Thank you!';
        contactForm.reset();
      } catch (err) {
        formStatus.className = 'form-status error';
        formStatus.textContent = err.message || 'Something went wrong. Please email paragilad@gmail.com.';
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // --------------------------------------------------------------------------
  // Technical Diagram Popup Modal (All Projects)
  // --------------------------------------------------------------------------
  const diagramTriggers = Array.from(document.querySelectorAll('[data-diagram-trigger]'));
  const diagramModal = document.getElementById('diagram-modal');
  const diagramModalTitle = document.getElementById('diagram-modal-title');
  const closeDiagramBtn = document.getElementById('close-diagram-modal');
  const diagramFrame = document.getElementById('diagram-modal-frame');
  const pageRegions = document.querySelectorAll('header, main, footer');

  if (diagramTriggers.length > 0 && diagramModal && closeDiagramBtn && diagramFrame) {
    let lastTriggerEl = null;

    const setDiagramOpen = (open, triggerEl = null) => {
      diagramModal.hidden = !open;
      root.classList.toggle('modal-open', open);
      document.body.classList.toggle('modal-open', open);
      pageRegions.forEach((el) => {
        el.inert = open;
      });

      if (open && triggerEl) {
        lastTriggerEl = triggerEl;
        const project = triggerEl.dataset.diagramProject || 'anya';
        const title = triggerEl.dataset.diagramTitle || 'Technical Architecture Diagram';
        if (diagramModalTitle) {
          diagramModalTitle.textContent = title;
        }
        const theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const nextSrc = `/technical-diagram.html?project=${encodeURIComponent(project)}&embed=1&theme=${theme}&v=32`;
        if (diagramFrame.getAttribute('src') !== nextSrc) {
          diagramFrame.setAttribute('src', nextSrc);
        }
        closeDiagramBtn.focus();
      } else if (!open && lastTriggerEl) {
        lastTriggerEl.focus();
      }
    };

    diagramTriggers.forEach((link) => {
      link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        setDiagramOpen(true, link);
      });
    });

    closeDiagramBtn.addEventListener('click', () => setDiagramOpen(false));

    diagramModal.addEventListener('click', (e) => {
      if (e.target === diagramModal) {
        setDiagramOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !diagramModal.hidden) {
        setDiagramOpen(false);
      }
    });
  }

  // --------------------------------------------------------------------------
  // Footer Year
  // --------------------------------------------------------------------------
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
