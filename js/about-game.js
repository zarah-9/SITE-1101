(function () {
  const canvas = document.querySelector("[data-world-canvas]");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  const explorer = window.CuriosityExplorer;
  const saveKey = "curiosity-about-world-v1";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sections = [...document.querySelectorAll("[data-world-sector]")];
  const panels = [...document.querySelectorAll("[data-world-panel]")];
  const progressDots = [...document.querySelectorAll("[data-progress-dot]")];
  const counter = document.querySelector("[data-world-counter]");
  const progressFill = document.querySelector("[data-world-progress-fill]");
  const hint = document.querySelector("[data-world-hint]");
  const probeButton = document.querySelector("[data-world-probe]");
  const hintButton = document.querySelector("[data-world-hint-button]");
  const skipButton = document.querySelector("[data-world-skip]");
  const soundButton = document.querySelector("[data-world-sound]");
  const finale = document.querySelector("[data-world-finale]");
  const status = document.querySelector("[data-world-status]");
  const palettes = [
    ["#071824", "#124348", "#d9c18d"],
    ["#17142c", "#49305e", "#dc9690"],
    ["#07172c", "#174c83", "#d079c0"],
    ["#08132a", "#243a65", "#f0c58c"]
  ];
  const sectors = [
    {
      angle: -.34, power: .98,
      bodies: [{ type: "planet", x: .70, y: .83, radius: .064, mass: .9, color: "#bca478" }]
    },
    {
      angle: -.31, power: 1.02,
      bodies: [
        { type: "planet", x: .54, y: .84, radius: .065, mass: 1.05, color: "#9b82af" },
        { type: "planet", x: .84, y: .24, radius: .047, mass: .65, color: "#df9a85" }
      ]
    },
    {
      angle: -.38, power: .96,
      bodies: [{ type: "blackhole", x: .72, y: .54, radius: .06, mass: 2.8, color: "#d279c9" }]
    },
    {
      angle: -.27, power: 1.04,
      bodies: [
        { type: "planet", x: .76, y: .84, radius: .072, mass: 1.1, color: "#d8aa79" },
        { type: "planet", x: .51, y: .24, radius: .042, mass: .5, color: "#9ab8e0" }
      ]
    }
  ];
  const fixedStep = 1 / 60;
  const anchor = { x: .15, y: .76 };
  const isMobile = window.innerWidth < 700;
  const particleLimit = isMobile ? 90 : 180;
  const starCount = isMobile ? 126 : 220;
  const stars = Array.from({ length: starCount }, (_, index) => {
    const seed = index + 1;
    return {
      x: (Math.sin(seed * 12.9898) * 43758.5453) % 1,
      y: (Math.sin(seed * 78.233) * 12345.6789) % 1,
      size: .5 + (index % 4) * .42,
      phase: seed * .71,
      layer: index < starCount * .5 ? 0 : index < starCount * .82 ? 1 : 2
    };
    keyboardAim = false;
    dragPath = [];
  }).map((star) => ({ ...star, x: (star.x + 1) % 1, y: (star.y + 1) % 1 }));
  const dust = Array.from({ length: 34 }, (_, index) => ({
    x: (index * 127.1 % 991) / 991,
    y: (index * 83.7 % 997) / 997,
    speed: .006 + (index % 5) * .001
  }));
  const particles = [];
  const trailPoints = [];
  let state = loadState();
  let width = 0;
  let height = 0;
  let dpr = 1;
  let elapsed = 0;
  let previousFrame = 0;
  let accumulator = 0;
  let currentSector = 0;
  let scrollTarget = 0;
  let scrollMood = 0;
  let targetPoint = { x: 0, y: 0 };
  let shot = null;
  let respawnTime = 0;
  let dragging = false;
  let dragPoint = null;
  let aim = { angle: sectors[0].angle, power: sectors[0].power };
  let keyboardAim = false;
  let hintOn = false;
  let hintPath = [];
  let dragPath = [];
  let gameDisabled = reducedMotion;
  let finaleProgress = 0;
  let soundOn = false;
  let audioContext = null;
  let scrollFrame = 0;

  function freshState() {
    return { unlocked: [], misses: [0, 0, 0, 0], positions: [], complete: false };
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey) || "null");
      if (!saved || typeof saved !== "object") return freshState();
      const unlocked = Array.isArray(saved.unlocked)
        ? [...new Set(saved.unlocked.filter((index) => Number.isInteger(index) && index >= 0 && index < 4))]
        : [];
      const misses = Array.isArray(saved.misses)
        ? Array.from({ length: 4 }, (_, index) => Math.max(0, Number(saved.misses[index]) || 0))
        : [0, 0, 0, 0];
      const positions = Array.isArray(saved.positions)
        ? saved.positions.slice(0, 4).map((point) => (
          Array.isArray(point) && point.length === 2 &&
          point.every((value) => Number.isFinite(value) && value >= 0 && value <= 1)
            ? point : null
        ))
        : [];
      const complete = Boolean(saved.complete) && unlocked.length === 4;
      return { unlocked, misses, positions, complete };
    } catch (error) {
      announce("Saved journey data could not be read. A new journey has started.");
      return freshState();
    }
  }

  function persist() {
    try {
      localStorage.setItem(saveKey, JSON.stringify(state));
    } catch (error) {
      announce("Your progress is active, but this browser could not save it.");
    }
  }

  function announce(message) {
    status.textContent = message;
  }

  function paletteAt(progress) {
    const index = Math.min(3, Math.floor(progress));
    const mix = Math.max(0, Math.min(1, progress - index));
    const next = palettes[Math.min(3, index + 1)];
    return palettes[index].map((color, channel) => mixColor(color, next[channel], mix));
  }

  function mixColor(left, right, amount) {
    const a = left.match(/[a-f\d]{2}/gi).map((part) => parseInt(part, 16));
    const b = right.match(/[a-f\d]{2}/gi).map((part) => parseInt(part, 16));
    return `rgb(${a.map((value, index) => Math.round(value + (b[index] - value) * amount)).join(",")})`;
  }

  function cssColor(color, alpha) {
    if (color.startsWith("rgb")) return color.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
    const channels = color.slice(1).match(/.{2}/g).map((part) => parseInt(part, 16));
    return `rgba(${channels.join(",")}, ${alpha})`;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateTarget();
    positionProbe();
  }

  function scrollProgress() {
    const viewportCenter = window.scrollY + window.innerHeight * .54;
    const centers = sections.map((section) => {
      const rect = section.getBoundingClientRect();
      return window.scrollY + rect.top + rect.height / 2;
    });
    let nearest = 0;
    let nearestDistance = Infinity;
    centers.forEach((center, index) => {
      const distance = Math.abs(center - viewportCenter);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = index;
      }
    });
    if (!shot && !dragging && nearest !== currentSector) {
      currentSector = nearest;
      aim = { angle: sectors[currentSector].angle, power: sectors[currentSector].power };
      hintOn = false;
    }
    let progress = nearest;
    if (nearest < centers.length - 1) {
      const start = centers[nearest];
      const end = centers[nearest + 1];
      progress += Math.max(0, Math.min(1, (viewportCenter - start) / Math.max(1, end - start)));
    }
    scrollTarget = progress;
    updateInterface();
    if (!shot && !dragging) {
      updateTarget();
      positionProbe();
    }
  }

  function updateInterface() {
    const completeCount = state.unlocked.length;
    counter.textContent = `${completeCount} / 4 stars`;
    progressDots.forEach((dot, index) => {
      if (index === currentSector) dot.setAttribute("aria-current", "step");
      else dot.removeAttribute("aria-current");
      dot.classList.toggle("is-collected", state.unlocked.includes(index));
    });
    progressFill.style.height = `${Math.max(0, Math.min(100, scrollTarget / 3 * 100))}%`;
    const activeMisses = state.misses[currentSector] || 0;
    const canPlay = !gameDisabled && !state.unlocked.includes(currentSector) && !state.complete;
    probeButton.hidden = !canPlay || Boolean(shot);
    hintButton.hidden = !canPlay || activeMisses < 3;
    skipButton.hidden = !canPlay || activeMisses < 5;
    hintButton.textContent = hintOn ? "Hide hint" : "Hint";
  }

  function updateTarget() {
    if (!width || !height || state.unlocked.includes(currentSector) || state.complete) return;
    const path = trace(currentSector, solutionVelocity(currentSector), 220, true);
    hintPath = path;
    const point = path[Math.max(0, Math.min(path.length - 1, Math.floor((path.length - 1) * .78)))]
      || { x: width * .74, y: height * .32 };
    targetPoint = point;
  }

  function scale() {
    return Math.min(width, height);
  }

  function launchAnchor() {
    return { x: width * anchor.x, y: height * anchor.y };
  }

  function solutionVelocity(index) {
    const config = sectors[index];
    const speed = scale() * 1.35 * config.power;
    return { x: Math.cos(config.angle) * speed, y: Math.sin(config.angle) * speed };
  }

  function bodyPosition(body, time) {
    return { x: body.x * width, y: body.y * height };
  }

  function gravityAt(x, y, index, time) {
    let ax = 0;
    let ay = 0;
    sectors[index].bodies.forEach((body) => {
      const center = bodyPosition(body, time);
      const dx = center.x - x;
      const dy = center.y - y;
      const softening = Math.max(14, body.radius * scale() * .55);
      const distanceSquared = dx * dx + dy * dy + softening * softening;
      const strength = body.mass * 1100 * scale();
      const factor = strength / Math.pow(distanceSquared, 1.5);
      ax += dx * factor;
      ay += dy * factor;
    });
    return { x: ax, y: ay };
  }

  function collidingBody(x, y, index, time) {
    return sectors[index].bodies.some((body) => {
      const center = bodyPosition(body, time);
      return Math.hypot(center.x - x, center.y - y) < body.radius * scale() + 8;
    });
  }

  function trace(index, velocity, maxSteps = 240, stopAtBody = true) {
    const start = launchAnchor();
    const points = [];
    let x = start.x;
    let y = start.y;
    let vx = velocity.x;
    let vy = velocity.y;
    for (let step = 0; step < maxSteps; step += 1) {
      const time = elapsed + step * fixedStep;
      const acceleration = gravityAt(x, y, index, time);
      vx += acceleration.x * fixedStep;
      vy += acceleration.y * fixedStep;
      x += vx * fixedStep;
      y += vy * fixedStep;
      points.push({ x, y });
      if (stopAtBody && collidingBody(x, y, index, time)) break;
      if (x < -25 || x > width + 25 || y < -45 || y > height + 45) break;
    }
    return points;
  }

  function positionProbe(point = launchAnchor()) {
    probeButton.style.left = `${point.x}px`;
    probeButton.style.top = `${point.y}px`;
  }

  function worldPoint(event) {
    return { x: event.clientX, y: event.clientY };
  }

  function startDrag(event) {
    if (gameDisabled || shot || respawnTime > 0 || state.unlocked.includes(currentSector) || state.complete) return;
    event.preventDefault();
    dragging = true;
    keyboardAim = false;
    hintOn = false;
    dragPoint = worldPoint(event);
    dragPath = [];
    probeButton.setPointerCapture?.(event.pointerId);
  }

  function moveDrag(event) {
    if (!dragging) return;
    dragPoint = worldPoint(event);
    positionProbe(dragPoint);
    const start = launchAnchor();
    dragPath = trace(currentSector, {
      x: (start.x - dragPoint.x) * 4.1,
      y: (start.y - dragPoint.y) * 4.1
    });
  }

  function endDrag(event) {
    if (!dragging) return;
    dragging = false;
    const point = worldPoint(event);
    const start = launchAnchor();
    const pullX = start.x - point.x;
    const pullY = start.y - point.y;
    const length = Math.hypot(pullX, pullY);
    dragPoint = null;
    dragPath = [];
    if (length < 12) {
      positionProbe();
      return;
    }
    const maxLength = scale() * .34;
    const ratio = Math.min(1, maxLength / length);
    startShot({ x: pullX * 4.1 * ratio, y: pullY * 4.1 * ratio });
  }

  function startShot(velocity) {
    if (gameDisabled || state.complete || state.unlocked.includes(currentSector) || shot || respawnTime > 0) return;
    shot = {
      x: launchAnchor().x,
      y: launchAnchor().y,
      vx: velocity.x,
      vy: velocity.y,
      age: 0
    };
    hintOn = false;
    updateInterface();
    announce(`Curiosity is travelling through sector ${currentSector + 1}.`);
    hint.classList.add("is-faded");
  }

  function keyboardControl(event) {
    if (event.target !== probeButton || gameDisabled || respawnTime > 0) return;
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown"].includes(key)) {
      event.preventDefault();
      if (key === "arrowleft") aim.angle = Math.max(-1.25, aim.angle - .04);
      if (key === "arrowright") aim.angle = Math.min(-.06, aim.angle + .04);
      if (key === "arrowup") aim.power = Math.min(1.38, aim.power + .04);
      if (key === "arrowdown") aim.power = Math.max(.45, aim.power - .04);
      keyboardAim = true;
      const speed = scale() * 1.35 * aim.power;
      dragPath = trace(currentSector, { x: Math.cos(aim.angle) * speed, y: Math.sin(aim.angle) * speed });
      return;
    }
    if (key === "enter" && !event.repeat) {
      event.preventDefault();
      keyboardAim = false;
      dragPath = [];
      const speed = scale() * 1.35 * aim.power;
      startShot({ x: Math.cos(aim.angle) * speed, y: Math.sin(aim.angle) * speed });
    }
  }

  function registerMiss(reason) {
    shot = null;
    respawnTime = .32;
    probeButton.classList.add("is-fading");
    keyboardAim = false;
    dragPath = [];
    const misses = Math.min(99, (state.misses[currentSector] || 0) + 1);
    state.misses[currentSector] = misses;
    hintOn = false;
    updateInterface();
    positionProbe();
    announce(reason === "planet"
      ? `A planet softly reset Curiosity. ${misses} attempts in this sector.`
      : `Curiosity drifted off course. ${misses} attempts in this sector.`);
    persist();
  }

  function unlockSector(index, skip = false) {
    if (state.unlocked.includes(index)) return;
    state.unlocked.push(index);
    state.unlocked.sort((a, b) => a - b);
    state.positions[index] = [targetPoint.x / width, targetPoint.y / height];
    panels[index].classList.remove("is-sealed");
    panels[index].classList.add("is-unlocked");
    progressDots[index].classList.add("is-collected");
    hint.classList.add("is-faded");
    award(`about-world-star-${index + 1}`, 50, `Sector ${index + 1} profile revealed`);
    burst(targetPoint.x, targetPoint.y);
    chime(470 + index * 75);
    shot = null;
    hintOn = false;
    finaleProgress = 0;
    updateInterface();
    persist();
    announce(skip
      ? `Sector ${index + 1} revealed.`
      : `Sector ${index + 1} star found. The profile panel is open.`);
    if (state.unlocked.length === 4) {
      completeJourney();
    } else if (!reducedMotion && !skip) {
      window.setTimeout(() => {
        if (!gameDisabled) {
          const next = sections.findIndex((section, sectorIndex) => !state.unlocked.includes(sectorIndex));
          if (next >= 0 && next !== index) {
            sections[next].scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }
      }, 800);
    }
  }

  function skipSector() {
    if ((state.misses[currentSector] || 0) < 5) return;
    unlockSector(currentSector, true);
  }

  function completeJourney() {
    state.complete = true;
    award("about-world-finale", 100, "Profile complete");
    finale.hidden = false;
    document.querySelector("[data-world-total-xp]").textContent = `${journeyXp()} XP`;
    updateInterface();
    persist();
    announce("Profile complete. All four sector stars are connected.");
    if (currentSector !== 3) {
      sections[3].scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    }
  }

  function journeyXp() {
    return state.unlocked.length * 50 + (state.complete ? 100 : 0);
  }

  function applySavedPanels() {
    panels.forEach((panel, index) => {
      const unlocked = state.unlocked.includes(index);
      panel.classList.toggle("is-unlocked", unlocked);
      panel.classList.toggle("is-sealed", !unlocked);
    });
    if (state.complete) {
      finale.hidden = false;
      document.querySelector("[data-world-total-xp]").textContent = `${journeyXp()} XP`;
    }
  }

  function resetJourney(reload = false) {
    try {
      localStorage.removeItem(saveKey);
    } catch (error) {
      announce("Game progress could not be reset in this browser.");
      return;
    }
    if (reload) {
      state = freshState();
      persist();
      window.history.scrollRestoration = "manual";
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      window.location.reload();
      return;
    }
    state = freshState();
    shot = null;
    respawnTime = 0;
    probeButton.classList.remove("is-fading");
    particles.length = 0;
    trailPoints.length = 0;
    finaleProgress = 0;
    finale.hidden = true;
    hintOn = false;
    hint.classList.remove("is-faded");
    panels.forEach((panel) => {
      panel.classList.remove("is-unlocked");
      panel.classList.add("is-sealed");
    });
    document.body.classList.remove("world-readable");
    gameDisabled = reducedMotion;
    if (reducedMotion) unlockForReading("world-reduced");
    currentSector = 0;
    aim = { angle: sectors[0].angle, power: sectors[0].power };
    scrollTarget = 0;
    scrollMood = 0;
    updateTarget();
    updateInterface();
    persist();
    window.history.scrollRestoration = "manual";
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    window.scrollTo({ top: 0, behavior: "auto" });
    scrollProgress();
    announce("Journey progress reset. Site-wide XP is kept.");
  }

  function unlockForReading(className) {
    document.body.classList.add(className);
    panels.forEach((panel) => {
      panel.classList.remove("is-sealed");
      panel.classList.add("is-unlocked");
    });
  }

  function setReadableMode() {
    gameDisabled = true;
    shot = null;
    dragging = false;
    document.body.classList.add("world-readable");
    unlockForReading("world-readable");
    updateInterface();
    document.querySelector("#sector-intro").scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start"
    });
    announce("The full About profile is open. Game progress is unchanged.");
  }

  function award(mission, xp, title) {
    if (!explorer) {
      announce("The profile is open, but the shared XP system is unavailable.");
      return;
    }
    if (explorer.state.completed.includes(mission)) return;
    const previousLevel = explorer.levelIndex();
    explorer.state.completed.push(mission);
    explorer.state.xp += xp;
    if (!explorer.state.achievements.includes(title)) explorer.state.achievements.push(title);
    try {
      explorer.save();
    } catch (error) {
      announce("XP was added for this visit, but the shared total could not be saved.");
    }
    explorer.render();
    const nextLevel = explorer.levelIndex();
    const toast = document.createElement("div");
    toast.className = "xp-toast";
    toast.setAttribute("role", "status");
    toast.innerHTML = nextLevel > previousLevel
      ? `<span>+${xp} XP · LEVEL UP</span><strong>LV ${String(nextLevel + 1).padStart(2, "0")} · ${explorer.levels[nextLevel][1]}</strong>`
      : `<span>+${xp} XP</span><strong>${title}</strong>`;
    document.body.append(toast);
    window.setTimeout(() => toast.remove(), 3500);
  }

  function updateShot(dt) {
    if (!shot) return;
    const acceleration = gravityAt(shot.x, shot.y, currentSector, elapsed);
    shot.vx += acceleration.x * dt;
    shot.vy += acceleration.y * dt;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.age += dt;
    trailPoints.push({ x: shot.x, y: shot.y, life: 1 });
    if (trailPoints.length > (isMobile ? 110 : 180)) trailPoints.shift();

    if (Math.hypot(shot.x - targetPoint.x, shot.y - targetPoint.y) < Math.max(15, scale() * .024)) {
      unlockSector(currentSector);
      return;
    }
    if (collidingBody(shot.x, shot.y, currentSector, elapsed)) {
      registerMiss("planet");
      return;
    }
    if (shot.age > 4 || shot.x < -40 || shot.x > width + 40 || shot.y < -50 || shot.y > height + 50) {
      registerMiss("space");
    }
  }

  function burst(x, y) {
    const count = Math.min(particleLimit, 44);
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 28 + Math.random() * 180;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: .45 + Math.random() * .8,
        maxLife: .45 + Math.random() * .8,
        size: 1 + Math.random() * 2.5
      });
    }
    while (particles.length > particleLimit) particles.shift();
  }

  function update(dt) {
    if (document.hidden) return;
    elapsed += dt;
    if (respawnTime > 0) {
      respawnTime = Math.max(0, respawnTime - dt);
      if (respawnTime === 0) probeButton.classList.remove("is-fading");
    }
    scrollMood += (scrollTarget - scrollMood) * Math.min(1, dt * 3.2);
    updateShot(dt);
    particles.forEach((particle) => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= .985;
      particle.vy *= .985;
      particle.life -= dt;
    });
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      if (particles[index].life <= 0) particles.splice(index, 1);
    }
    trailPoints.forEach((point) => { point.life -= dt * .48; });
    for (let index = trailPoints.length - 1; index >= 0; index -= 1) {
      if (trailPoints[index].life <= 0) trailPoints.splice(index, 1);
    }
    dust.forEach((particle) => {
      if (!reducedMotion) particle.y -= particle.speed * dt;
      if (particle.y < -.02) particle.y = 1.02;
    });
    if (state.complete) finaleProgress = Math.min(1, finaleProgress + dt * .38);
  }

  function drawBackground() {
    const colors = paletteAt(scrollMood);
    const gradient = context.createLinearGradient(0, 0, width * .18, height);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(.58, colors[1]);
    gradient.addColorStop(1, "#07101e");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    context.globalCompositeOperation = "lighter";
    const clouds = isMobile
      ? [[.2, .34, .27, colors[1], .23]]
      : [[.2, .34, .27, colors[1], .23], [.78, .68, .34, colors[2], .16]];
    clouds.forEach((cloud, index) => {
      const x = width * cloud[0] + (reducedMotion ? 0 : Math.sin(elapsed * .05 + index) * 24);
      const y = height * cloud[1] + (reducedMotion ? 0 : Math.sin(scrollMood * .8 + index * 2) * height * .08);
      const radius = scale() * cloud[2];
      const nebula = context.createRadialGradient(x, y, 0, x, y, radius);
      nebula.addColorStop(0, cssColor(cloud[3], cloud[4]));
      nebula.addColorStop(1, cssColor(cloud[3], 0));
      context.fillStyle = nebula;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    });

    const depth = [.02, .055, .105];
    const lensX = width * .83;
    const lensY = height * (.2 + (reducedMotion ? 0 : .12 * Math.sin(scrollMood * .8)));
    const lensRadius = scale() * .16;
    stars.forEach((star, index) => {
      const layer = star.layer;
      const parallax = reducedMotion ? 0 : scrollMood * height * depth[layer];
      let x = star.x * width;
      let y = ((star.y * height + parallax) % height + height) % height;
      const dx = x - lensX;
      const dy = y - lensY;
      const distance = Math.hypot(dx, dy);
      if (distance < lensRadius) {
        const bend = ((lensRadius - distance) / lensRadius) ** 2 * scale() * .045;
        x += dx / (distance || 1) * bend;
        y += dy / (distance || 1) * bend;
      }
      const twinkle = reducedMotion ? .65 : .45 + (Math.sin(elapsed * (1.1 + layer * .5) + star.phase) + 1) * .25;
      context.globalAlpha = twinkle * [.34, .58, .86][layer];
      context.fillStyle = layer === 2 ? "#fff5dd" : "#cfe5fb";
      context.beginPath();
      context.arc(x, y, star.size * (layer === 2 ? 1.2 : 1), 0, Math.PI * 2);
      context.fill();
      if (layer === 2 && index % 17 === 0) {
        context.strokeStyle = `rgba(225, 238, 255, ${twinkle * .34})`;
        context.lineWidth = .7;
        context.beginPath();
        context.moveTo(x - 4, y);
        context.lineTo(x + 4, y);
        context.moveTo(x, y - 4);
        context.lineTo(x, y + 4);
        context.stroke();
      }
    });
    context.globalAlpha = 1;

    dust.forEach((particle, index) => {
      const y = ((particle.y * height + scrollMood * height * .12) % height + height) % height;
      context.fillStyle = `rgba(214, 230, 242, ${.1 + (index % 3) * .045})`;
      context.fillRect(particle.x * width, y, 1.2, 1.2);
    });
    context.globalCompositeOperation = "source-over";
    drawBlackHole(colors[2]);
    drawDistantPlanets(colors[2]);
  }

  function drawBlackHole(color) {
    const x = width * .83;
    const y = height * (.2 + (reducedMotion ? 0 : .12 * Math.sin(scrollMood * .8)));
    const pulse = state.complete && !reducedMotion ? 1 + Math.sin(elapsed * 2.8) * .035 : 1;
    const radius = scale() * .06 * pulse;
    context.save();
    context.translate(x, y);
    const lens = context.createRadialGradient(0, 0, radius * .55, 0, 0, radius * 2.2);
    lens.addColorStop(0, "rgba(0, 0, 0, .98)");
    lens.addColorStop(.45, "rgba(3, 8, 19, .9)");
    lens.addColorStop(.62, cssColor(color, .13));
    lens.addColorStop(1, "rgba(3, 8, 19, 0)");
    context.fillStyle = lens;
    context.beginPath();
    context.arc(0, 0, radius * 2.2, 0, Math.PI * 2);
    context.fill();
    context.rotate(reducedMotion ? .3 : elapsed * .12);
    context.scale(1, .32);
    context.strokeStyle = cssColor(color, .7);
    context.lineWidth = Math.max(2, radius * .09);
    context.shadowColor = color;
    context.shadowBlur = 20;
    context.beginPath();
    context.ellipse(0, 0, radius * 1.75, radius * 1.75, 0, .12, Math.PI * 1.92);
    context.stroke();
    context.shadowBlur = 0;
    context.fillStyle = "#01040b";
    context.beginPath();
    context.arc(0, 0, radius * .72, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawDistantPlanets(color) {
    const count = window.innerWidth < 700 ? 1 : 2;
    for (let offset = 0; offset < count; offset += 1) {
      const index = (currentSector + offset) % 4;
      const body = sectors[index].bodies.find((item) => item.type === "planet");
      if (!body) continue;
      const alpha = offset === 0 ? .8 : .24;
      const drift = reducedMotion ? 0 : Math.sin(elapsed * .1 + index) * 12;
      const x = width * (offset === 0 ? body.x : .2 + index * .12) + drift;
      const y = height * (offset === 0 ? body.y : .72 - index * .08);
      const radius = body.radius * scale() * (offset === 0 ? 1 : .52);
      context.save();
      context.globalAlpha = alpha;
      const atmosphere = context.createRadialGradient(x, y, radius * .55, x, y, radius * 2.6);
      atmosphere.addColorStop(0, cssColor(body.color || color, .3));
      atmosphere.addColorStop(1, cssColor(body.color || color, 0));
      context.fillStyle = atmosphere;
      context.beginPath();
      context.arc(x, y, radius * 2.6, 0, Math.PI * 2);
      context.fill();
      const sphere = context.createRadialGradient(x - radius * .35, y - radius * .38, 0, x, y, radius);
      sphere.addColorStop(0, "#e5d6c1");
      sphere.addColorStop(.45, body.color || color);
      sphere.addColorStop(1, "#11192a");
      context.fillStyle = sphere;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  function drawTrajectory(points, ghost = false) {
    context.save();
    context.globalCompositeOperation = "lighter";
    const step = ghost ? 4 : 5;
    for (let index = 0; index < points.length; index += step) {
      const point = points[index];
      const alpha = (1 - index / points.length) * (ghost ? .32 : .65);
      context.fillStyle = `rgba(198, 239, 255, ${alpha})`;
      context.beginPath();
      context.arc(point.x, point.y, ghost ? 1.7 : 2, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function drawTargets() {
    if (state.complete) return;
    const index = currentSector;
    const point = state.positions[index]
      ? { x: state.positions[index][0] * width, y: state.positions[index][1] * height }
      : targetPoint;
    const lit = state.unlocked.includes(index);
    const radius = Math.max(10, scale() * .021);
    context.save();
    context.globalCompositeOperation = "lighter";
    const glow = context.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius * 3.5);
    glow.addColorStop(0, lit ? "rgba(255, 247, 217, .8)" : "rgba(148, 222, 255, .58)");
    glow.addColorStop(1, "rgba(105, 187, 240, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(point.x, point.y, radius * 3.5, 0, Math.PI * 2);
    context.fill();
    context.shadowColor = lit ? "#ffe9a8" : "#9deaff";
    context.shadowBlur = 20;
    context.fillStyle = lit ? "#fff0bc" : "#e5faff";
    context.beginPath();
    context.arc(point.x, point.y, radius * (lit ? .55 : .4), 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(223, 245, 255, .75)";
    context.lineWidth = 1;
    context.beginPath();
    context.arc(point.x, point.y, radius * (1.05 + Math.sin(elapsed * 2) * .08), 0, Math.PI * 2);
    context.stroke();
    context.restore();

    if (shot) {
      context.save();
      context.globalCompositeOperation = "lighter";
      context.shadowColor = "#b8efff";
      context.shadowBlur = 18;
      context.fillStyle = "#f4ffff";
      context.beginPath();
      context.arc(shot.x, shot.y, 5, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
    if (hintOn && !state.unlocked.includes(index)) {
      drawTrajectory(hintPath, true);
    }
    if (dragging && dragPoint) {
      const start = launchAnchor();
      context.strokeStyle = "rgba(203, 239, 255, .72)";
      context.setLineDash([2, 8]);
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(dragPoint.x, dragPoint.y);
      context.stroke();
      context.setLineDash([]);
      drawTrajectory(dragPath, false);
    } else if (keyboardAim && !shot) {
      drawTrajectory(dragPath, false);
    }
    if (!state.complete) drawConstellation();
  }

  function drawTrail() {
    context.save();
    context.globalCompositeOperation = "lighter";
    trailPoints.forEach((point) => {
      context.globalAlpha = Math.max(0, point.life) * .48;
      context.fillStyle = "#b8ecff";
      context.beginPath();
      context.arc(point.x, point.y, 2.2 + point.life * 1.4, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
    context.restore();
  }

  function drawConstellation() {
    const lit = state.positions
      .map((point, index) => point ? { x: point[0] * width, y: point[1] * height, index } : null)
      .filter(Boolean);
    if (!lit.length) return;
    context.save();
    context.globalCompositeOperation = "lighter";
    context.strokeStyle = "rgba(208, 235, 255, .42)";
    context.lineWidth = 1;
    context.shadowColor = "#8cdff9";
    context.shadowBlur = 9;
    context.beginPath();
    lit.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.stroke();
    context.restore();
  }

  function drawFinale() {
    if (!state.complete) return;
    const icon = [
      [.57, .16], [.45, .34], [.5, .55], [.42, .78]
    ].map(([x, y]) => ({ x: x * width, y: y * height }));
    const stars = state.positions.map((point) => point
      ? { x: point[0] * width, y: point[1] * height } : null).filter(Boolean);
    const path = stars.map((point, index) => ({
      x: point.x + (icon[index].x - point.x) * finaleProgress,
      y: point.y + (icon[index].y - point.y) * finaleProgress
    }));
    context.save();
    context.globalCompositeOperation = "lighter";
    context.strokeStyle = `rgba(255, 227, 163, ${.5 + finaleProgress * .3})`;
    context.lineWidth = 2;
    context.shadowColor = "#ffe4a3";
    context.shadowBlur = 18 + finaleProgress * 12;
    context.beginPath();
    path.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.stroke();
    context.fillStyle = "#fff4d4";
    path.forEach((point) => {
      context.beginPath();
      context.arc(point.x, point.y, 4.5, 0, Math.PI * 2);
      context.fill();
    });
    if (!reducedMotion) {
      const shimmer = .012 + (Math.sin(elapsed * 2.1) + 1) * .014 * finaleProgress;
      context.globalCompositeOperation = "screen";
      context.fillStyle = `rgba(174, 217, 255, ${shimmer})`;
      context.fillRect(0, 0, width, height);
    }
    context.restore();
  }

  function drawParticles() {
    context.save();
    context.globalCompositeOperation = "lighter";
    particles.forEach((particle) => {
      context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      context.fillStyle = "#f5e5b7";
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
    context.restore();
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    drawBackground();
    drawTargets();
    drawTrail();
    drawFinale();
    drawParticles();
  }

  function animate(now) {
    if (!previousFrame) previousFrame = now;
    if (document.hidden) {
      previousFrame = now;
      window.requestAnimationFrame(animate);
      return;
    }
    accumulator += Math.min(.1, (now - previousFrame) / 1000);
    previousFrame = now;
    while (accumulator >= fixedStep) {
      update(fixedStep);
      accumulator -= fixedStep;
    }
    draw();
    window.requestAnimationFrame(animate);
  }

  function chime(frequency) {
    if (!soundOn) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(.055, audioContext.currentTime + .025);
      gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + .55);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + .56);
    } catch (error) {
      announce("Sound could not be started in this browser.");
    }
  }

  function awardCountUp(element) {
    if (reducedMotion || element.dataset.counted === "true") return;
    const target = Number(element.dataset.countUp);
    if (!Number.isFinite(target)) return;
    element.dataset.counted = "true";
    const start = performance.now();
    const duration = 950;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      element.textContent = Math.round(target * eased).toLocaleString();
      if (progress < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  }

  function updateReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in-view");
        const counterElement = entry.target.matches("[data-count-up]")
          ? entry.target : entry.target.querySelector("[data-count-up]");
        if (counterElement) awardCountUp(counterElement);
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll("[data-reveal], [data-count-up]").forEach((element) => observer.observe(element));
  }

  function updateScroll() {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      scrollProgress();
    });
  }

  function init() {
    document.body.classList.add("world-js-ready");
    state.unlocked.forEach((index) => {
      panels[index].classList.add("is-unlocked");
    });
    applySavedPanels();
    resize();
    scrollProgress();
    if (reducedMotion) {
      gameDisabled = true;
      unlockForReading("world-reduced");
      probeButton.hidden = true;
    }
    updateReveal();
    window.requestAnimationFrame(animate);
  }

  probeButton.addEventListener("pointerdown", startDrag);
  window.addEventListener("pointermove", moveDrag);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", () => {
    dragging = false;
    dragPoint = null;
    positionProbe();
  });
  probeButton.addEventListener("keydown", keyboardControl);
  document.querySelector("[data-about-skip]").addEventListener("click", setReadableMode);
  hintButton.addEventListener("click", () => {
    hintOn = !hintOn;
    if (hintOn) hintPath = trace(currentSector, solutionVelocity(currentSector));
    updateInterface();
    announce(hintOn ? "A ghost trajectory marks the solution path." : "Hint hidden.");
  });
  skipButton.addEventListener("click", skipSector);
  document.querySelector("[data-world-replay]").addEventListener("click", () => resetJourney(true));
  document.querySelector("[data-world-reset]").addEventListener("click", () => resetJourney(false));
  soundButton.addEventListener("click", () => {
    soundOn = !soundOn;
    soundButton.textContent = soundOn ? "♫" : "♪";
    soundButton.setAttribute("aria-label", soundOn ? "Mute sound" : "Unmute sound");
    soundButton.setAttribute("aria-pressed", String(soundOn));
    if (soundOn) chime(520);
  });
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", updateScroll, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) previousFrame = performance.now();
  });
  window.addEventListener("beforeunload", persist);
  init();
})();
