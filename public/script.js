const root = document.documentElement;
const themeButtons = document.querySelectorAll(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  localStorage.setItem("portfolio-theme-v2", theme);
  if (themeMeta) {
    themeMeta.setAttribute("content", theme === "light" ? "#efede7" : "#0c0d0f");
  }
  themeButtons.forEach(btn => {
    btn.textContent = theme === "light" ? "☾" : "☀";
    btn.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
  });
}

const savedTheme = localStorage.getItem("portfolio-theme-v2");
if (savedTheme === "light" || savedTheme === "dark") {
  applyTheme(savedTheme);
} else {
  applyTheme("light");
}

themeButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
  });
});

// Subtle cursor spotlight aura on desktop
const cursorGlow = document.querySelector("#cursor-glow");
if (cursorGlow && window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener(
    "pointermove",
    event => {
      cursorGlow.style.setProperty("--mx", `${event.clientX}px`);
      cursorGlow.style.setProperty("--my", `${event.clientY}px`);
    },
    { passive: true }
  );
}

// Mobile menu toggle
const menuToggle = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector(".mobile-nav");
menuToggle?.addEventListener("click", () => {
  const isOpen = mobileNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
mobileNav?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

// Sticky rail scroll-spy
const railLinks = document.querySelectorAll(".rail-link");
const sections = document.querySelectorAll(".content-section");

if (railLinks.length && sections.length && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        railLinks.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-20% 0px -55% 0px", threshold: 0.01 }
  );

  sections.forEach(section => observer.observe(section));
}

// One-click email copy
const copyEmailBtn = document.querySelector("#copy-email-btn");
copyEmailBtn?.addEventListener("click", async () => {
  const email = copyEmailBtn.dataset.email || "paragilad@gmail.com";
  try {
    await navigator.clipboard.writeText(email);
    copyEmailBtn.textContent = "Email copied ✓";
  } catch {
    copyEmailBtn.textContent = email;
  }
  setTimeout(() => {
    copyEmailBtn.textContent = "Copy Email";
  }, 2000);
});

// Project category filtering
const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".case-card");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(item => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    projectCards.forEach(card => {
      const categories = (card.dataset.category || "").split(",").map(c => c.trim());
      const isHidden = filter !== "all" && !categories.includes(filter);
      card.hidden = isHidden;
      card.style.display = isHidden ? "none" : "";
    });
  });
});

// Project architecture modal
const projectDetails = {
  anya: {
    kicker: "PROFESSIONAL · E-COMMERCE & BACKEND",
    title: "Anya — Women's Health & Postpartum Care",
    summary:
      "Full-stack Shopify and Node.js engineering for a postpartum recovery D2C platform combining subscription workflows, custom bundles, Shopify Functions, OAuth custom apps, and Firebase/Airtable backend syncs.",
    highlights: [
      "Implemented subscription workflows, custom bundles, and storefront functionality using Shopify Liquid, Recharge, Klaviyo, and GraphQL.",
      "Created custom discount, shipping, and payment rules using Shopify Functions to support evolving business logic.",
      "Developed Node.js and Express.js backend services integrating Shopify with Firebase, Airtable, and third-party APIs via GraphQL and REST.",
      "Migrated REST Admin API calls to GraphQL and updated integrations for newer Shopify API versions.",
      "Used Storefront API and Customer Account API alongside a custom OAuth-authenticated app, and owned production debugging across releases."
    ],
    tags: [
      "Shopify",
      "Liquid",
      "Node.js",
      "Express.js",
      "GraphQL Admin API",
      "Storefront API",
      "Customer Account API",
      "Shopify Functions",
      "OAuth",
      "Firebase",
      "Airtable",
      "Recharge",
      "Klaviyo"
    ],
    link: "https://thisisanya.com"
  },
  stoga: {
    kicker: "PROFESSIONAL · ONLINE STORE 2.0",
    title: "Stoga Fitness — D2C Storefront",
    summary:
      "End-to-end Shopify theme customization and performance engineering for a D2C fitness brand launch.",
    highlights: [
      "Customized Shopify themes in Liquid and JavaScript to match design-team UI using Online Store 2.0 architecture (JSON templates, sections, blocks, metafields).",
      "Configured product collections, navigation hierarchies, store settings, and launch-critical Shopify apps.",
      "Improved page speed and Core Web Vitals through image optimization, lazy loading, and removal of unused third-party app scripts.",
      "Executed cross-device QA to resolve responsive layout, functional, and load-time issues prior to launch."
    ],
    tags: ["Shopify", "Liquid", "Online Store 2.0", "JavaScript", "Metafields", "Core Web Vitals"],
    link: "https://stoga.fit/?preview_theme_id=159610994906&pb=0"
  },
  "le-tien": {
    kicker: "PROFESSIONAL · CUSTOM STOREFRONT FLOW",
    title: "Le-Tien — Guided Jewellery Questionnaire",
    summary:
      "Custom interactive customer preference flow built on Shopify to guide shoppers and route structured product enquiries.",
    highlights: [
      "Designed and implemented a responsive multi-step questionnaire capturing customer jewellery preferences.",
      "Translated user selections into a structured enquiry payload integrated with the storefront experience.",
      "Built cleanly with semantic HTML5, CSS3, and modular vanilla JavaScript inside Shopify."
    ],
    tags: ["JavaScript", "Shopify", "HTML5", "CSS3"],
    link: ""
  },
  "task-manager": {
    kicker: "PERSONAL · BACKEND REST API",
    title: "Task Manager API",
    summary:
      "Backend REST service focused on account authentication, persistent data modeling, and clean API structure.",
    highlights: [
      "Designed RESTful endpoints for user accounts and task CRUD workflows using Node.js and Express.js.",
      "Modeled persistent user and task schemas in MongoDB with Mongoose.",
      "Implemented password hashing with bcrypt and structured error/validation handling."
    ],
    tags: ["Node.js", "Express.js", "MongoDB", "Mongoose", "bcrypt", "REST APIs"],
    link: ""
  }
};

const modal = document.querySelector("#project-modal");
const modalKicker = document.querySelector("#modal-kicker");
const modalTitle = document.querySelector("#modal-title");
const modalSummary = document.querySelector("#modal-summary");
const modalHighlights = document.querySelector("#modal-highlights");
const modalTags = document.querySelector("#modal-tags");
const modalFooter = document.querySelector("#modal-footer");
const modalCloseBtn = document.querySelector("#modal-close-btn");

document.querySelectorAll("[data-open-project]").forEach(button => {
  button.addEventListener("click", () => {
    const project = projectDetails[button.dataset.openProject];
    if (!project || !modal) return;

    modalKicker.textContent = project.kicker;
    modalTitle.textContent = project.title;
    modalSummary.textContent = project.summary;

    modalHighlights.innerHTML = "";
    project.highlights.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      modalHighlights.appendChild(li);
    });

    modalTags.innerHTML = "";
    project.tags.forEach(tag => {
      const li = document.createElement("li");
      li.textContent = tag;
      modalTags.appendChild(li);
    });

    modalFooter.innerHTML = "";
    if (project.link) {
      const link = document.createElement("a");
      link.className = "button button-accent";
      link.href = project.link;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Visit live store ↗";
      modalFooter.appendChild(link);
    }

    modal.showModal();
  });
});

modalCloseBtn?.addEventListener("click", () => modal?.close());
modal?.addEventListener("click", event => {
  if (event.target === modal) modal.close();
});

// Interactive Commerce & Webhook Pipeline Sandbox (Canvas)
const canvas = document.querySelector("#pipeline-canvas");
const consoleStatus = document.querySelector("#console-status");
const consoleLog = document.querySelector("#console-log");
const simCheckoutBtn = document.querySelector("#sim-checkout-btn");
const simWebhookBtn = document.querySelector("#sim-webhook-btn");
const simResetBtn = document.querySelector("#sim-reset-btn");

if (canvas && canvas.getContext) {
  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const nodeTemplates = [
    {
      id: "storefront",
      label: "Storefront",
      sub: "Online Store 2.0",
      rx: 0.14,
      ry: 0.5,
      mobileRx: 0.5,
      mobileRy: 0.14,
      log: "GET Storefront API → Liquid / OS 2.0 product & cart state rendered (LCP optimized)"
    },
    {
      id: "checkout",
      label: "Checkout UI",
      sub: "Extensibility",
      rx: 0.36,
      ry: 0.28,
      mobileRx: 0.27,
      mobileRy: 0.39,
      log: "Checkout UI Extension → Custom delivery & subscription options validated"
    },
    {
      id: "functions",
      label: "Functions",
      sub: "Discounts & Rules",
      rx: 0.36,
      ry: 0.72,
      mobileRx: 0.73,
      mobileRy: 0.39,
      log: "Shopify Function → Dynamic bundle discount & shipping rules applied (<5ms)"
    },
    {
      id: "node",
      label: "Node.js API",
      sub: "Express + OAuth",
      rx: 0.62,
      ry: 0.5,
      mobileRx: 0.5,
      mobileRy: 0.64,
      log: "POST /api/webhooks/orders → Express verified HMAC + ran GraphQL Admin mutation"
    },
    {
      id: "data",
      label: "Firebase / Airtable",
      sub: "CRM & Ops Sync",
      rx: 0.86,
      ry: 0.5,
      mobileRx: 0.5,
      mobileRy: 0.88,
      log: "Firestore & Airtable records updated → Customer Account API synced (200 OK)"
    }
  ];

  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
    [3, 4]
  ];

  let width = 0;
  let height = 0;
  let nodes = [];
  let packets = [];
  let draggedNode = null;
  let dragOffset = { x: 0, y: 0 };
  let activeNodeIndex = 3;

  function getCanvasMetrics() {
    const compact = width < 640;
    const boxW = compact ? Math.min(136, Math.floor(width * 0.41)) : 128;
    const boxH = compact ? 44 : 52;
    return { compact, boxW, boxH };
  }

  function getAnchor(item, compact) {
    return {
      x: (compact ? item.mobileRx : item.rx) * width,
      y: (compact ? item.mobileRy : item.ry) * height
    };
  }

  function initNodes() {
    const { compact } = getCanvasMetrics();
    nodes = nodeTemplates.map(item => {
      const anchor = getAnchor(item, compact);
      return {
        ...item,
        anchorX: anchor.x,
        anchorY: anchor.y,
        x: anchor.x,
        y: anchor.y,
        vx: 0,
        vy: 0
      };
    });
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!nodes.length) {
      initNodes();
    } else {
      const { compact } = getCanvasMetrics();
      nodes.forEach((node, idx) => {
        const anchor = getAnchor(nodeTemplates[idx], compact);
        node.anchorX = anchor.x;
        node.anchorY = anchor.y;
        if (draggedNode !== node) {
          node.x = node.anchorX;
          node.y = node.anchorY;
        }
      });
    }
  }

  function setConsole(badge, text) {
    if (consoleStatus) consoleStatus.textContent = badge;
    if (consoleLog) consoleLog.textContent = text;
  }

  function launchChain(edgeChain) {
    if (!edgeChain.length) return;
    const [firstEdge, ...remaining] = edgeChain;
    const [from, to] = edges[firstEdge];
    packets.push({ from, to, progress: 0, speed: 0.045, remaining });
  }

  function spawnFlow(chains, badgeText, logText, { updateConsole = true } = {}) {
    if (updateConsole) {
      setConsole(badgeText, logText);
    }
    const normalized = Array.isArray(chains[0]) ? chains : [chains];
    normalized.forEach(chain => launchChain(chain));
  }

  function getPalette() {
    const isLight = root.getAttribute("data-theme") === "light";
    return {
      card: isLight ? "#ffffff" : "#14161a",
      border: isLight ? "rgba(17,19,21,0.2)" : "rgba(244,245,246,0.16)",
      accent: isLight ? "#125843" : "#34d399",
      green: isLight ? "#059669" : "#34d399",
      text: isLight ? "#111315" : "#f4f5f6",
      sub: isLight ? "#525964" : "#a1a8b3",
      line: isLight ? "rgba(18,88,67,0.34)" : "rgba(52,211,153,0.28)"
    };
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    const pal = getPalette();
    const { compact, boxW, boxH } = getCanvasMetrics();

    // Spring physics toward anchors
    nodes.forEach(node => {
      if (node !== draggedNode) {
        const dx = node.anchorX - node.x;
        const dy = node.anchorY - node.y;
        node.vx = (node.vx + dx * 0.08) * 0.78;
        node.vy = (node.vy + dy * 0.08) * 0.78;
        node.x += node.vx;
        node.y += node.vy;
      }
    });

    // Draw connecting edges
    edges.forEach(([fromIdx, toIdx]) => {
      const a = nodes[fromIdx];
      const b = nodes[toIdx];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      if (compact) {
        const cy = (a.y + b.y) / 2;
        ctx.bezierCurveTo(a.x, cy, b.x, cy, b.x, b.y);
      } else {
        const cx = (a.x + b.x) / 2;
        ctx.bezierCurveTo(cx, a.y, cx, b.y, b.x, b.y);
      }
      ctx.strokeStyle = pal.line;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    });

    // Animate data packets
    const spawnedNext = [];
    packets = packets.filter(packet => {
      packet.progress += reducedMotion ? 0.12 : packet.speed;
      if (packet.progress >= 1) {
        activeNodeIndex = packet.to;
        if (packet.remaining && packet.remaining.length) {
          const [nextEdge, ...rest] = packet.remaining;
          const [from, to] = edges[nextEdge];
          spawnedNext.push({ from, to, progress: 0, speed: packet.speed, remaining: rest });
        }
        return false;
      }
      const a = nodes[packet.from];
      const b = nodes[packet.to];
      const t = packet.progress;
      let x;
      let y;
      if (compact) {
        const cy = (a.y + b.y) / 2;
        x =
          (1 - t) ** 3 * a.x +
          3 * (1 - t) ** 2 * t * a.x +
          3 * (1 - t) * t ** 2 * b.x +
          t ** 3 * b.x;
        y =
          (1 - t) ** 3 * a.y +
          3 * (1 - t) ** 2 * t * cy +
          3 * (1 - t) * t ** 2 * cy +
          t ** 3 * b.y;
      } else {
        const cx = (a.x + b.x) / 2;
        x =
          (1 - t) ** 3 * a.x +
          3 * (1 - t) ** 2 * t * cx +
          3 * (1 - t) * t ** 2 * cx +
          t ** 3 * b.x;
        y =
          (1 - t) ** 3 * a.y +
          3 * (1 - t) ** 2 * t * a.y +
          3 * (1 - t) * t ** 2 * b.y +
          t ** 3 * b.y;
      }

      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.green;
      ctx.fill();
      return true;
    });
    if (spawnedNext.length) {
      packets.push(...spawnedNext);
    }

    // Draw system nodes
    nodes.forEach((node, idx) => {
      const x = node.x - boxW / 2;
      const y = node.y - boxH / 2;
      const isSelected = idx === activeNodeIndex;

      drawRoundedRect(x, y, boxW, boxH, 10);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = isSelected ? 1.8 : 1;
      ctx.strokeStyle = isSelected ? pal.accent : pal.border;
      ctx.stroke();

      ctx.fillStyle = pal.text;
      ctx.font = compact ? '600 10.5px "Plus Jakarta Sans", sans-serif' : '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.label, node.x, node.y - (compact ? 6 : 8), boxW - 10);

      ctx.fillStyle = isSelected ? pal.accent : pal.sub;
      ctx.font = compact ? '500 8.5px "IBM Plex Mono", monospace' : '500 9.5px "IBM Plex Mono", monospace';
      ctx.fillText(node.sub, node.x, node.y + (compact ? 8 : 9), boxW - 10);
    });

    requestAnimationFrame(tick);
  }

  function findHitNode(px, py) {
    const { boxW, boxH } = getCanvasMetrics();
    const halfW = boxW / 2;
    const halfH = boxH / 2;
    return nodes.findIndex(
      n => px >= n.x - halfW && px <= n.x + halfW && py >= n.y - halfH && py <= n.y + halfH
    );
  }

  let lastManualInteractionAt = 0;

  canvas.addEventListener("pointerdown", event => {
    const rect = canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const hitIdx = findHitNode(px, py);
    if (hitIdx !== -1) {
      lastManualInteractionAt = Date.now();
      draggedNode = nodes[hitIdx];
      activeNodeIndex = hitIdx;
      dragOffset.x = draggedNode.x - px;
      dragOffset.y = draggedNode.y - py;
      canvas.setPointerCapture(event.pointerId);
      setConsole(draggedNode.label.toUpperCase(), draggedNode.log);
    }
  });

  canvas.addEventListener("pointermove", event => {
    if (!draggedNode) return;
    const rect = canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    draggedNode.x = Math.max(52, Math.min(width - 52, px + dragOffset.x));
    draggedNode.y = Math.max(30, Math.min(height - 30, py + dragOffset.y));
  });

  const endDrag = () => {
    draggedNode = null;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  simCheckoutBtn?.addEventListener("click", () => {
    lastManualInteractionAt = Date.now();
    spawnFlow(
      [
        [0, 2, 4],
        [1, 3]
      ],
      "CHECKOUT 200",
      "Checkout UI + Shopify Functions applied discount → Node.js processed order & synced Airtable"
    );
  });

  simWebhookBtn?.addEventListener("click", () => {
    lastManualInteractionAt = Date.now();
    spawnFlow(
      [4],
      "WEBHOOK SYNC",
      "orders/paid webhook → Express HMAC verified → GraphQL Admin API + Firebase Firestore updated"
    );
  });

  simResetBtn?.addEventListener("click", () => {
    lastManualInteractionAt = Date.now();
    packets = [];
    initNodes();
    activeNodeIndex = 3;
    setConsole("READY", "POST /webhooks/orders-create → Node.js Express → GraphQL Admin API + Firebase/Airtable sync (200 OK)");
  });

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  requestAnimationFrame(tick);

  if (!reducedMotion) {
    const fullPipelineFlow = [
      [0, 2, 4],
      [1, 3]
    ];

    setTimeout(() => {
      spawnFlow(
        fullPipelineFlow,
        "LIVE TRACE",
        "POST /webhooks/orders-create → Node.js Express → GraphQL Admin API + Firebase/Airtable sync (200 OK)"
      );
    }, 600);

    setInterval(() => {
      if (document.hidden || draggedNode || Date.now() - lastManualInteractionAt < 8000) {
        return;
      }
      spawnFlow(fullPipelineFlow, "", "", { updateConsole: false });
    }, 4000);
  }
}

// Contact form submission
const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
form?.addEventListener("submit", async event => {
  event.preventDefault();
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  formStatus.textContent = "Sending…";

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Unable to send your message.");
    form.reset();
    formStatus.textContent = result.message;
  } catch (error) {
    formStatus.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    submitButton.disabled = false;
  }
});

const yearEl = document.querySelector("#year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
