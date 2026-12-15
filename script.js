/* =========================================================
   AMRIT SAGAR — INTERACTIVE 3D & UI CONTROLLER
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  initThemeToggle();
  initMobileMenu();
  initScrollReveal();
  initCertificateModal();
  initCopyEmail();
  initYear();

  if (!prefersReducedMotion) {
    initCardTilt();
  }

  if (typeof window.THREE !== "undefined") {
    initThreeBackground(prefersReducedMotion);
    initHero3DObject(prefersReducedMotion);
  }
});

/* ---------------------------------------------------------
   1. Theme Toggle (Midnight Slate / Pearl Light)
   --------------------------------------------------------- */
function initThemeToggle() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("portfolio-theme");

  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
    window.dispatchEvent(new CustomEvent("portfolio:themechange", { detail: { theme: nextTheme } }));
  });
}

/* ---------------------------------------------------------
   2. Mobile Navigation Menu
   --------------------------------------------------------- */
function initMobileMenu() {
  const toggle = document.getElementById("mobileToggle");
  const navLinks = document.getElementById("navLinks");
  if (!toggle || !navLinks) return;

  toggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------------------------------------------------------
   3. Scroll Reveal Observer
   --------------------------------------------------------- */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  items.forEach((el) => observer.observe(el));
}

/* ---------------------------------------------------------
   4. Subtle 3D Perspective Tilt & Cursor Highlight on Cards
   --------------------------------------------------------- */
function initCardTilt() {
  const cards = document.querySelectorAll("[data-tilt]");
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  if (isTouch || !cards.length) return;

  cards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const rotateY = ((x / rect.width) - 0.5) * 7;
      const rotateX = ((y / rect.height) - 0.5) * -7;

      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/* ---------------------------------------------------------
   5. Certificate Lightbox Modal
   --------------------------------------------------------- */
function initCertificateModal() {
  const modal = document.getElementById("certModal");
  const modalImg = document.getElementById("certModalImg");
  const modalTitle = document.getElementById("certModalTitle");
  const closeBtn = document.getElementById("certModalClose");
  const triggers = document.querySelectorAll("[data-cert-src]");

  if (!modal || !modalImg || !modalTitle || !closeBtn) return;

  const closeModal = () => {
    modal.hidden = true;
    modalImg.src = "";
    document.body.style.overflow = "";
  };

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.getAttribute("data-cert-src");
      const title = btn.getAttribute("data-cert-title") || "Certificate";
      modalImg.src = src;
      modalImg.alt = title;
      modalTitle.textContent = title;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });
}

/* ---------------------------------------------------------
   6. Copy Email Button
   --------------------------------------------------------- */
function initCopyEmail() {
  const btn = document.getElementById("copyEmailBtn");
  if (!btn) return;

  btn.addEventListener("click", async () => {
    const email = btn.getAttribute("data-email");
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      const original = btn.textContent;
      btn.textContent = "Email Copied";
      setTimeout(() => {
        btn.textContent = original;
      }, 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
}

function initYear() {
  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

/* ---------------------------------------------------------
   7. Three.js Ambient 3D Coordinate Field (Full Background)
   --------------------------------------------------------- */
function initThreeBackground(prefersReducedMotion) {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 22;

  const count = 240;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 44;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 28;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 22;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const getDotColor = () =>
    document.documentElement.getAttribute("data-theme") === "light" ? 0x0284c7 : 0x38bdf8;

  const material = new THREE.PointsMaterial({
    color: getDotColor(),
    size: 0.11,
    transparent: true,
    opacity: 0.48
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  window.addEventListener("portfolio:themechange", () => {
    material.color.setHex(getDotColor());
  });

  let targetX = 0;
  let targetY = 0;

  window.addEventListener("mousemove", (event) => {
    targetX = ((event.clientX / window.innerWidth) - 0.5) * 1.4;
    targetY = ((event.clientY / window.innerHeight) - 0.5) * 1.0;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  if (prefersReducedMotion) {
    renderer.render(scene, camera);
    return;
  }

  const animate = () => {
    requestAnimationFrame(animate);
    const scrollShift = window.scrollY * 0.00025;

    points.rotation.y += 0.00055;
    points.rotation.x = scrollShift + (targetY * 0.08 - points.rotation.x) * 0.04;
    camera.position.x += (targetX - camera.position.x) * 0.03;
    camera.position.y += (-targetY - camera.position.y) * 0.03;

    renderer.render(scene, camera);
  };

  animate();
}

/* ---------------------------------------------------------
   8. Three.js Interactive 3D Geodesic Core (Hero Stage)
   --------------------------------------------------------- */
function initHero3DObject(prefersReducedMotion) {
  const canvas = document.getElementById("hero-3d-object");
  if (!canvas || !canvas.parentElement) return;

  const container = canvas.parentElement;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }

  const updateSize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    return { w, h };
  };

  const { w, h } = updateSize();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
  camera.position.set(0, 0.1, 6.2);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
  keyLight.position.set(4, 5, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x6366f1, 1.8);
  rimLight.position.set(-4, -3, 3);
  scene.add(rimLight);

  // Sculpted 3D Architectural Assembly
  const assembly = new THREE.Group();
  scene.add(assembly);

  // Inner smooth metallic icosahedron
  const coreGeo = new THREE.IcosahedronGeometry(1.18, 1);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.25,
    metalness: 0.78,
    flatShading: true
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  assembly.add(coreMesh);

  // Outer geodesic wireframe lattice
  const wireGeo = new THREE.IcosahedronGeometry(1.48, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.38
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  assembly.add(wireMesh);

  // Precision orbital rings
  const ring1Geo = new THREE.TorusGeometry(2.05, 0.018, 16, 96);
  const ring1Mat = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: 0.55
  });
  const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1.rotation.x = Math.PI * 0.36;
  ring1.rotation.y = Math.PI * 0.14;
  assembly.add(ring1);

  const ring2Geo = new THREE.TorusGeometry(2.38, 0.014, 16, 96);
  const ring2Mat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.35
  });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.x = -Math.PI * 0.28;
  ring2.rotation.y = -Math.PI * 0.22;
  assembly.add(ring2);

  // Orbiting satellite nodes
  const nodeGeo = new THREE.SphereGeometry(0.065, 16, 16);
  const nodeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const node1 = new THREE.Mesh(nodeGeo, nodeMat);
  const node2 = new THREE.Mesh(nodeGeo, new THREE.MeshBasicMaterial({ color: 0x6366f1 }));
  ring1.add(node1);
  ring2.add(node2);
  node1.position.set(2.05, 0, 0);
  node2.position.set(-2.38, 0, 0);

  const syncPalette = () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    coreMat.color.setHex(isLight ? 0xe2e8f0 : 0x1e293b);
    wireMat.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
    ring1Mat.color.setHex(isLight ? 0x4f46e5 : 0x6366f1);
    ring2Mat.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
  };
  syncPalette();
  window.addEventListener("portfolio:themechange", syncPalette);

  let pointerX = 0;
  let pointerY = 0;

  container.addEventListener("mousemove", (event) => {
    const rect = container.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  });

  container.addEventListener("mouseleave", () => {
    pointerX = 0;
    pointerY = 0;
  });

  window.addEventListener("resize", () => {
    const dims = updateSize();
    camera.aspect = dims.w / dims.h;
    camera.updateProjectionMatrix();
  });

  if (prefersReducedMotion) {
    renderer.render(scene, camera);
    return;
  }

  let t = 0;
  const animate = () => {
    requestAnimationFrame(animate);
    t += 0.008;

    coreMesh.rotation.y += 0.0045;
    coreMesh.rotation.x += 0.002;
    wireMesh.rotation.y -= 0.003;
    wireMesh.rotation.z += 0.0015;

    ring1.rotation.z += 0.006;
    ring2.rotation.z -= 0.0045;

    assembly.position.y = Math.sin(t * 1.4) * 0.09;
    assembly.rotation.y += (pointerX * 0.55 - assembly.rotation.y) * 0.05;
    assembly.rotation.x += (pointerY * 0.35 - assembly.rotation.x) * 0.05;

    renderer.render(scene, camera);
  };

  animate();
}
