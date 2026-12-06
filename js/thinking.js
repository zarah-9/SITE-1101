(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const scenes = Object.fromEntries($$("[data-scene]").map(scene => [scene.dataset.scene, scene]));
  const termPlatforms = $("[data-term-platforms]");
  const termTiles = $("[data-term-tiles]");
  const symbolTokens = $("[data-symbol-tokens]");
  const playerEls = {
    hub: $('[data-scene="hub"] [data-player]'),
    basel: $('[data-scene="basel"] [data-player]'),
    monty: $('[data-scene="monty"] [data-player]')
  };
  const world = {
    hub: $("[data-hub-world]"),
    hubViewport: $("[data-hub-viewport]"),
    basel: $("[data-basel-world]"),
    baselViewport: $("[data-basel-viewport]"),
    monty: $("[data-monty-stage]")
  };
  const actor = { x: 45, y: 0, vy: 0, grounded: true };
  const FLOOR = 36;
  const PLAYER_WIDTH = 34;
  const PLAYER_HEIGHT = 52;
  const BASEL_WIDTH = 1950;
  const BASEL_GATE_X = 1685;
  const BASEL_GRAVITY = 1100;
  const BASEL_JUMP = 520;
  const HUB_GRAVITY = 1100;
  const HUB_JUMP = 430;
  const BUFFON_NEEDLE_LENGTH = 2;
  const BUFFON_LINE_SPACING = 3;
  const BUFFON_PIXELS_PER_UNIT = 20;
  const BUFFON_TARGET_TRIALS = 500;
  const BUFFON_BATCH_SIZE = 100;
  const BUFFON_BATCH_DELAY_MS = 10;
  const termData = [];
  const platformData = [];
  const symbolData = [
    { key: "pi", label: "π", x: 1590 },
    { key: "square", label: "²", x: 1625 },
    { key: "sixth", label: "/6", x: 1660 }
  ];
  const state = {
    scene: "hub",
    hubX: 45,
    baselX: 32,
    baselY: 0,
    baselCheckpoint: { x: 32, y: 0 },
    montyX: 0,
    keys: new Set(),
    xp: 0,
    basel: { terms: 0, sum: 0, symbols: new Set(), slots: [null, null, null], selectedSlot: null },
    buffon: { trials: 0, crossings: 0, position: 50, angleOffset: 0, history: [], running: false, batchId: 0 },
    monty: {
      initialized: false, phase: "idle", prize: -1, firstChoice: -1, revealed: -1,
      rounds: 0, practiceRounds: 0, stayWins: 0, switchWins: 0, coins: 0,
      finalActive: false, finalAttempts: 0, finalWins: 0
    }
  };
  const heldKeys = new Set();
  let touchDirection = 0;
  let previousFrame = 0;
  let ambientAudio = null;
  let ambientGain = null;
  let ambientEnabled = false;

  function makeBaselCourse() {
    termPlatforms.replaceChildren();
    termTiles.replaceChildren();
    symbolTokens.replaceChildren();
    for (let index = 0; index < 12; index += 1) {
      const x = 95 + index * 135;
      const bottom = 55 + index * 24;
      platformData.push({ x, bottom, width: 96, height: 16 });
      const platform = document.createElement("div");
      platform.className = "term-platform";
      platform.style.left = `${x}px`;
      platform.style.bottom = `${FLOOR + bottom}px`;
      termPlatforms.append(platform);

      const term = document.createElement("button");
      term.type = "button";
      term.className = "term-tile";
      term.dataset.termIndex = String(index + 1);
      term.dataset.worldX = String(x + 48);
      term.dataset.worldBottom = String(bottom + 16 + 32);
      term.setAttribute("aria-label", `Collect term ${index + 1}: 1 over ${index + 1} squared`);
      term.innerHTML = `<small>TERM ${String(index + 1).padStart(2, "0")}</small>1/${index + 1}²`;
      term.style.left = `${x + 48}px`;
      term.style.bottom = `${FLOOR + bottom + 16 + 32}px`;
      term.addEventListener("click", () => {
        const closeEnough = Math.abs(actor.x + PLAYER_WIDTH / 2 - (x + 48)) <= 55
          && Math.abs(actor.y - (bottom + 16)) <= 70;
        if (state.scene !== "basel" || !closeEnough) {
          $("[data-basel-message]").textContent = "Move close to the glowing term and touch it to collect it.";
        } else if (index + 1 === state.basel.terms + 1) {
          collectTerm(index + 1);
        } else if (index + 1 > state.basel.terms + 1) {
          $("[data-basel-message]").textContent = `Collect term ${state.basel.terms + 1} before term ${index + 1}.`;
        }
      });
      termTiles.append(term);
      termData.push({ element: term, index: index + 1, x: x + 48, bottom: bottom + 16 + 32 });
    }

    symbolData.forEach(symbol => {
      const token = document.createElement("button");
      token.type = "button";
      token.className = "symbol-token";
      token.dataset.symbol = symbol.key;
      token.dataset.worldX = String(symbol.x);
      token.dataset.worldBottom = "365";
      token.textContent = symbol.label;
      token.setAttribute("aria-label", `Pick up ${symbol.label} equation symbol`);
      token.style.left = `${symbol.x}px`;
      token.style.bottom = `${FLOOR + 365}px`;
      token.addEventListener("click", () => {
        const closeEnough = Math.abs(actor.x + PLAYER_WIDTH / 2 - symbol.x) <= 65
          && Math.abs(actor.y + PLAYER_HEIGHT / 2 - 365) <= 75;
        if (state.scene !== "basel" || !closeEnough) {
          $("[data-basel-message]").textContent = "Climb to the summit and move close to the equation symbols.";
        } else {
          interactBasel();
        }
      });
      symbolTokens.append(token);
    });
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function currentPlayer() {
    return playerEls[state.scene] || null;
  }

  function setObjective(text) {
    $("[data-objective]").textContent = text;
  }

  function updateKeys() {
    $("[data-key-count]").textContent = `${state.keys.size} / 3`;
    const labels = {
      basel: $("[data-door-lock='basel']"),
      buffon: $("[data-door-lock='buffon']"),
      monty: $("[data-door-lock='monty']")
    };
    Object.values(labels).forEach(label => {
      label.textContent = state.keys.has(label.dataset.doorLock) ? "EXPLORED" : "OPEN";
    });
    for (const [room, element] of Object.entries(labels)) {
      const door = $(`[data-hub-door="${room}"]`);
      const explored = state.keys.has(room);
      door.classList.toggle("explored", explored);
      door.setAttribute("aria-label", `${door.querySelector("b").textContent}, ${explored ? "explored" : "open"}`);
    }
    $("[data-buffon-discovery]").hidden = !state.keys.has("buffon");
    $("[data-hub-hall]").hidden = state.keys.size !== 3;
    if (state.keys.size === 3) {
      $("[data-total-xp]").textContent = String(state.xp);
      $("[data-total-trials]").textContent = String(state.buffon.trials);
      $("[data-total-rounds]").textContent = String(state.monty.rounds);
    }
  }

  function roomUnlocked(room) {
    return ["basel", "buffon", "monty"].includes(room);
  }

  function showScene(name) {
    state.scene = name;
    Object.entries(scenes).forEach(([key, scene]) => {
      scene.hidden = key !== name;
    });
    const objectives = {
      hub: state.keys.size === 3
        ? "All three chambers are explored. Revisit any door or enter the Hall of Discovery."
        : "Choose any open door to begin or revisit a chamber.",
      basel: "Climb the staircase, collect all 12 terms in order, then assemble the exact limit.",
      buffon: `Run exactly ${BUFFON_TARGET_TRIALS.toLocaleString()} randomized drops and compare the experimental results with π.`,
      monty: "Play six three-door rounds to compare stay and switch outcomes, then review the probability conclusion. The five-round switching set is optional.",
      hall: "All three mathematical chambers are complete."
    };
    setObjective(objectives[name]);
    if (name === "hub") {
      actor.x = state.hubX;
      actor.y = 0;
      actor.vy = 0;
      actor.grounded = true;
      const exploredRooms = [
        ["basel", "The Sum Engine"],
        ["buffon", "The Needle Floor"],
        ["monty", "The Three Doors"]
      ].filter(([room]) => state.keys.has(room)).map(([, title]) => title);
      $("[data-hub-message]").textContent = exploredRooms.length === 0
        ? "All three doors are open. Walk to any one and press E."
        : state.keys.size === 3
          ? "All chambers explored: " + exploredRooms.join(", ") + ". Revisit any door or enter the Hall of Discovery."
          : "Explored: " + exploredRooms.join(", ") + ". Choose any open door.";
      updateHubCamera();
    } else if (name === "basel") {
      actor.x = state.baselX;
      actor.y = state.baselY;
      actor.vy = 0;
      actor.grounded = actor.y === 0;
      renderBasel();
      updateBaselCamera();
    } else if (name === "monty") {
      actor.x = state.montyX || Math.max(12, doorCenter(0) - PLAYER_WIDTH / 2);
      actor.y = 0;
      actor.vy = 0;
      actor.grounded = true;
      renderMonty();
      if (!state.monty.initialized) startMontyRound();
    } else if (name === "buffon") {
      renderBuffon();
    } else if (name === "hall") {
      updateKeys();
    }
    positionPlayer();
  }

  function awardKey(room) {
    if (state.keys.has(room)) return;
    state.keys.add(room);
    state.xp += 50;
    updateKeys();
    const completionMessages = {
      basel: "The Sum Key is yours. Return to the doors to choose another chamber.",
      buffon: "The final discovery: π ≈ 3.14159. Probability can reveal mathematical constants through random experiments.",
      monty: "The Decision Key is yours. Return to the doors to choose another chamber."
    };
    if (room === "basel") $("[data-basel-message]").textContent = completionMessages[room];
    if (room === "buffon") {
      $("[data-buffon-message]").textContent = completionMessages[room];
      renderBuffon();
      $("[data-drop-needle]").disabled = true;
      $("[data-batch-needles]").disabled = true;
      $("[data-batch-needles]").textContent = "Experiment complete";
    }
    if (room === "monty") $("[data-monty-message]").textContent = completionMessages[room];
  }

  function enterRoom(room, replay = false) {
    if (!replay && !roomUnlocked(room)) {
      $("[data-hub-message]").textContent = "Choose any of the three open doors.";
      return;
    }
    if (room === "basel") showScene("basel");
    if (room === "buffon") showScene("buffon");
    if (room === "monty") showScene("monty");
  }

  function nearestHubDoor() {
    const center = actor.x + PLAYER_WIDTH / 2;
    let nearest = null;
    let distance = Infinity;
    $$("[data-hub-door]").forEach(door => {
      const nextDistance = Math.abs(center - Number(door.dataset.x));
      if (nextDistance < distance) {
        nearest = door;
        distance = nextDistance;
      }
    });
    return distance <= 78 ? nearest : null;
  }

  function tryEnterDoor(room) {
    const door = $(`[data-hub-door="${room}"]`);
    if (state.scene !== "hub") return;
    if (!nearestHubDoor() || nearestHubDoor().dataset.hubDoor !== room) {
      $("[data-hub-message]").textContent = "Walk up to the arch before trying its door.";
      return;
    }
    enterRoom(room);
    if (door && !roomUnlocked(room)) door.focus();
  }

  function updateHubCamera() {
    const view = world.hubViewport;
    const target = clamp(actor.x + PLAYER_WIDTH / 2 - view.clientWidth / 2, 0, world.hub.scrollWidth - view.clientWidth);
    view.scrollLeft = target;
  }

  function updateBaselCamera() {
    const view = world.baselViewport;
    const target = clamp(actor.x + PLAYER_WIDTH / 2 - view.clientWidth / 2, 0, world.basel.scrollWidth - view.clientWidth);
    view.scrollLeft = target;
  }

  function positionPlayer() {
    const player = currentPlayer();
    if (!player) return;
    player.style.left = `${actor.x}px`;
    const base = state.scene === "hub" ? 35 : state.scene === "basel" ? FLOOR : 42;
    player.style.bottom = `${base + actor.y}px`;
    player.classList.toggle("airborne", !actor.grounded);
    if (state.scene === "hub") updateHubCamera();
    if (state.scene === "basel") updateBaselCamera();
  }

  function moveDirection() {
    const left = heldKeys.has("arrowleft") || heldKeys.has("a") || touchDirection < 0;
    const right = heldKeys.has("arrowright") || heldKeys.has("d") || touchDirection > 0;
    return (right ? 1 : 0) - (left ? 1 : 0);
  }

  function moveActor(deltaTime) {
    if (state.scene !== "hub" && state.scene !== "basel" && state.scene !== "monty") return;
    const direction = moveDirection();
    const speed = state.scene === "basel" ? 255 : 235;
    if (state.scene === "monty") {
      actor.x = clamp(actor.x + direction * speed * deltaTime, 0, world.monty.clientWidth - PLAYER_WIDTH);
      state.montyX = actor.x;
      positionPlayer();
      updateMontyProximity();
      return;
    }

    actor.x += direction * speed * deltaTime;
    const maxX = state.scene === "hub" ? world.hub.scrollWidth - PLAYER_WIDTH : BASEL_WIDTH - PLAYER_WIDTH;
    actor.x = clamp(actor.x, 0, maxX);
    const wasGrounded = actor.grounded;
    const oldY = actor.y;
    if (actor.vy !== 0 || !actor.grounded) actor.vy -= (state.scene === "basel" ? BASEL_GRAVITY : HUB_GRAVITY) * deltaTime;
    const nextY = actor.y + actor.vy * deltaTime;
    let landed = false;
    if (state.scene === "basel" && actor.vy <= 0) {
      for (const platform of platformData) {
        const top = platform.bottom + platform.height;
        const horizontalOverlap = actor.x + PLAYER_WIDTH > platform.x && actor.x < platform.x + platform.width;
        if (horizontalOverlap && oldY >= top && nextY <= top) {
          actor.y = top;
          actor.vy = 0;
          actor.grounded = true;
          landed = true;
          break;
        }
      }
      if (state.scene === "basel" && actor.grounded && actor.y > 0) {
        const supported = platformData.some(platform => {
          const horizontalOverlap = actor.x + PLAYER_WIDTH > platform.x && actor.x < platform.x + platform.width;
          return horizontalOverlap && Math.abs(actor.y - (platform.bottom + platform.height)) < 1;
        });
        if (!supported) {
          actor.grounded = false;
          actor.vy = 0;
        }
      }
    }
    if (!landed) {
      actor.y = Math.max(0, nextY);
      if (actor.y === 0) {
        actor.vy = 0;
        actor.grounded = true;
        landed = true;
      } else {
        actor.grounded = false;
      }
    }
    if (state.scene === "basel" && actor.grounded && actor.y > 0) {
      const platform = platformData.find(item => {
        const horizontalOverlap = actor.x + PLAYER_WIDTH > item.x && actor.x < item.x + item.width;
        return horizontalOverlap && Math.abs(actor.y - (item.bottom + item.height)) < 1;
      });
      if (platform) {
        state.baselCheckpoint = {
          x: platform.x + (platform.width - PLAYER_WIDTH) / 2,
          y: platform.bottom + platform.height
        };
      }
    }
    if (state.scene === "basel" && actor.y === 0 && state.baselCheckpoint.y > 0) {
      actor.x = state.baselCheckpoint.x;
      actor.y = state.baselCheckpoint.y;
      actor.vy = 0;
      actor.grounded = true;
      $("[data-basel-message]").textContent = "You slipped. Back on the last platform—keep climbing.";
    }
    if (wasGrounded && !actor.grounded && actor.y === 0) actor.grounded = true;
    if (state.scene === "hub") {
      state.hubX = actor.x;
      const near = nearestHubDoor();
      $$("[data-hub-door]").forEach(door => door.classList.toggle("nearby", door === near));
      if (near) $("[data-hub-message]").textContent = `${near.querySelector("b").textContent} is within reach. Press E to enter.`;
      else if (moveDirection()) $("[data-hub-message]").textContent = "Move to any open door. Press E when you reach its arch.";
    } else {
      state.baselX = actor.x;
      state.baselY = actor.y;
      collectOverlappedTerm();
    }
    positionPlayer();
  }

  function jump() {
    if (!actor.grounded || (state.scene !== "hub" && state.scene !== "basel")) return;
    actor.vy = state.scene === "basel" ? BASEL_JUMP : HUB_JUMP;
    actor.grounded = false;
  }

  function collectOverlappedTerm() {
    const actorLeft = actor.x;
    const actorRight = actor.x + PLAYER_WIDTH;
    const actorBottom = actor.y;
    const actorTop = actor.y + PLAYER_HEIGHT;
    for (const term of termData) {
      if (term.index <= state.basel.terms) continue;
      const horizontalOverlap = actorRight > term.x - 26 && actorLeft < term.x + 26;
      const verticalOverlap = actorTop > term.bottom && actorBottom < term.bottom + 53;
      if (!horizontalOverlap || !verticalOverlap) continue;
      if (term.index === state.basel.terms + 1) collectTerm(term.index);
      else $("[data-basel-message]").textContent = `Collect term ${state.basel.terms + 1} before term ${term.index}.`;
      break;
    }
  }

  function collectTerm(index) {
    if (index !== state.basel.terms + 1 || index > 12) return;
    state.basel.terms = index;
    state.basel.sum += 1 / (index * index);
    const limit = Math.PI ** 2 / 6;
    const progress = state.basel.sum / limit * 100;
    $("[data-term-count]").textContent = `${index} / 12`;
    $("[data-running-sum]").textContent = state.basel.sum.toFixed(6);
    $("[data-next-term]").textContent = index < 12 ? `1 / ${index + 1}²` : "Sequence complete";
    $("[data-limit-distance]").textContent = `${progress.toFixed(1)}%`;
    $("[data-convergence-bar]").style.width = `${Math.min(progress, 100)}%`;
    $$(".term-tile").forEach(tile => {
      const termIndex = Number(tile.dataset.termIndex);
      tile.classList.toggle("collected", termIndex <= index);
      tile.classList.toggle("next-term", termIndex === index + 1);
    });
    $("[data-basel-message]").textContent = `Term ${index}: 1/${index}² = ${(1 / (index * index)).toFixed(6)}. Running sum: ${state.basel.sum.toFixed(6)}.`;
    if (index === 12) {
      $("[data-equation-gate] small").textContent = "Reach the summit";
      $("[data-basel-message]").textContent = `All 12 terms collected. Their sum, ${state.basel.sum.toFixed(6)}, is approaching π²/6 ≈ ${limit.toFixed(6)}. Find the three symbols at the summit.`;
    }
    renderBasel();
  }

  function renderBasel() {
    $("[data-term-count]").textContent = `${state.basel.terms} / 12`;
    $("[data-running-sum]").textContent = state.basel.sum.toFixed(6);
    $("[data-next-term]").textContent = state.basel.terms < 12 ? `1 / ${state.basel.terms + 1}²` : "Sequence complete";
    const progress = state.basel.sum / (Math.PI ** 2 / 6) * 100;
    $("[data-limit-distance]").textContent = `${progress.toFixed(1)}%`;
    $("[data-convergence-bar]").style.width = `${Math.min(progress, 100)}%`;
    $$(".term-tile").forEach(tile => {
      const index = Number(tile.dataset.termIndex);
      tile.classList.toggle("collected", index <= state.basel.terms);
      tile.classList.toggle("next-term", index === state.basel.terms + 1);
    });
    $$(".symbol-token").forEach(token => token.classList.toggle("collected", state.basel.symbols.has(token.dataset.symbol)));
    renderSymbolInventory();
  }

  function nearestBaselSymbol() {
    let nearest = null;
    let distance = Infinity;
    $$(".symbol-token").forEach(token => {
      if (state.basel.symbols.has(token.dataset.symbol)) return;
      const horizontalDistance = Math.abs(actor.x + PLAYER_WIDTH / 2 - Number(token.dataset.worldX));
      const verticalDistance = Math.abs(actor.y + PLAYER_HEIGHT / 2 - Number(token.dataset.worldBottom));
      const nextDistance = Math.hypot(horizontalDistance, verticalDistance);
      if (nextDistance < distance) {
        nearest = token;
        distance = nextDistance;
      }
    });
    return distance <= 65 ? nearest : null;
  }

  function atBaselGate() {
    return Math.abs(actor.x + PLAYER_WIDTH / 2 - (BASEL_GATE_X + 56)) <= 100 && actor.y >= 260;
  }

  function interactBasel() {
    const symbol = nearestBaselSymbol();
    if (symbol) {
      const key = symbol.dataset.symbol;
      state.basel.symbols.add(key);
      const label = symbolData.find(item => item.key === key).label;
      symbol.classList.add("collected");
      $("[data-basel-message]").textContent = `Collected the ${label} symbol. Carry it to the final gate.`;
      renderSymbolInventory();
      return true;
    }
    if (atBaselGate()) {
      if (state.basel.terms < 12) {
        $("[data-basel-message]").textContent = "The gate needs all 12 staircase terms. Keep climbing.";
      } else if (state.basel.symbols.size < 3) {
        $("[data-basel-message]").textContent = "The gate is ready, but all three equation symbols must be collected.";
      } else {
        $("[data-equation-panel]").hidden = false;
        $("[data-equation-message]").textContent = "Choose a slot, then place a carried symbol. Arrange the exact limit.";
        $("[data-equation-panel]").scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      return true;
    }
    if (state.basel.terms < 12) {
      $("[data-basel-message]").textContent = `Touch term ${state.basel.terms + 1} on the next step.`;
      return false;
    }
    $("[data-basel-message]").textContent = "Climb to the summit to find the equation symbols and the gate.";
    return false;
  }

  function renderSymbolInventory() {
    const inventory = $("[data-symbol-inventory]");
    inventory.replaceChildren();
    symbolData.filter(symbol => state.basel.symbols.has(symbol.key)).forEach(symbol => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = symbol.label;
      button.title = `Place ${symbol.label} in the selected slot`;
      button.setAttribute("aria-label", `Place ${symbol.label} in the selected equation slot`);
      button.addEventListener("click", () => placeEquationSymbol(symbol.key));
      inventory.append(button);
    });
    $$("[data-equation-slot]").forEach((slot, index) => {
      slot.textContent = state.basel.slots[index] ? symbolData.find(symbol => symbol.key === state.basel.slots[index]).label : "?";
      slot.classList.toggle("selected", state.basel.selectedSlot === index);
    });
  }

  function placeEquationSymbol(symbolKey) {
    const slotIndex = state.basel.selectedSlot;
    if (slotIndex === null || !state.basel.symbols.has(symbolKey)) {
      $("[data-equation-message]").textContent = "Select one of the three slots first.";
      return;
    }
    state.basel.slots = state.basel.slots.map((value, index) => value === symbolKey && index !== slotIndex ? null : value);
    state.basel.slots[slotIndex] = symbolKey;
    state.basel.selectedSlot = null;
    renderSymbolInventory();
    if (state.basel.slots.every(Boolean)) {
      const solved = state.basel.slots.join(",") === "pi,square,sixth";
      if (solved) {
        $("[data-equation-message]").textContent = "π²/6 — the exact sum. The Sum Key is yours.";
        awardKey("basel");
      } else {
        $("[data-equation-message]").textContent = "The symbols are all here, but the limit is not assembled correctly. Rearrange them.";
      }
    } else {
      $("[data-equation-message]").textContent = "Symbol placed. Fill the remaining slots.";
    }
  }

  function renderBuffon() {
    const estimate = state.buffon.crossings
      ? (2 * BUFFON_NEEDLE_LENGTH * state.buffon.trials) / (BUFFON_LINE_SPACING * state.buffon.crossings)
      : null;
    const probability = state.buffon.trials ? state.buffon.crossings / state.buffon.trials : null;
    const theoreticalProbability = 2 * BUFFON_NEEDLE_LENGTH / (Math.PI * BUFFON_LINE_SPACING);
    $("[data-buffon-trials]").textContent = `${state.buffon.trials.toLocaleString()} / ${BUFFON_TARGET_TRIALS.toLocaleString()}`;
    $("[data-buffon-crossings]").textContent = String(state.buffon.crossings);
    $("[data-buffon-probability]").textContent = probability === null ? "—" : probability.toFixed(4);
    $("[data-buffon-theoretical-probability]").textContent = theoreticalProbability.toFixed(4);
    $("[data-pi-estimate]").textContent = estimate === null ? "—" : estimate.toFixed(4);
    $("[data-buffon-final-trials]").textContent = state.buffon.trials.toLocaleString();
    $("[data-buffon-final-crossings]").textContent = String(state.buffon.crossings);
    $("[data-buffon-final-probability]").textContent = probability === null ? "—" : probability.toFixed(4);
    $("[data-buffon-final-theoretical-probability]").textContent = theoreticalProbability.toFixed(4);
    $("[data-buffon-final-estimate]").textContent = estimate === null ? "—" : estimate.toFixed(4);
    $("[data-buffon-final-comparison]").textContent = estimate === null
      ? state.buffon.trials === BUFFON_TARGET_TRIALS
        ? "No crossings were observed, so this experiment has no finite π estimate."
        : "Run trials to calculate an experimental estimate of π."
      : `The experimental estimate is ${Math.abs(estimate - Math.PI).toFixed(4)} ${estimate > Math.PI ? "above" : "below"} the reference value of π.`;
    $("[data-launch-position]").value = String(state.buffon.position);
    $("[data-angle-offset]").value = String(state.buffon.angleOffset);
    $("[data-position-output]").textContent = `${state.buffon.position}%`;
    $("[data-angle-output]").textContent = `${state.buffon.angleOffset}°`;
    renderEstimateChart();
  }

  function renderEstimateChart() {
    const chart = $("[data-estimate-chart]");
    chart.replaceChildren();
    state.buffon.history.slice(-24).forEach(value => {
      const mark = document.createElement("i");
      mark.style.height = `${clamp(value / 4.5 * 100, 4, 100)}%`;
      mark.title = `π estimate ${value.toFixed(4)}`;
      chart.append(mark);
    });
  }

  function doNeedleTrial(randomizePosition = false) {
    if (state.buffon.trials >= BUFFON_TARGET_TRIALS || state.keys.has("buffon")) return;
    const lengthPx = BUFFON_NEEDLE_LENGTH * BUFFON_PIXELS_PER_UNIT;
    const spacingPx = BUFFON_LINE_SPACING * BUFFON_PIXELS_PER_UNIT;
    const offset = state.buffon.angleOffset * Math.PI / 180;
    const theta = ((Math.random() * Math.PI + offset) % Math.PI + Math.PI) % Math.PI;
    const distance = Math.random() * BUFFON_LINE_SPACING / 2;
    const side = Math.random() < 0.5 ? -1 : 1;
    const floor = $("[data-buffon-floor]");
    const floorWidth = floor.clientWidth || 1;
    const floorHeight = floor.clientHeight || 270;
    const safeEdge = Math.min(lengthPx / 2, floorWidth / 2);
    const dropX = randomizePosition
      ? safeEdge + Math.random() * (floorWidth - safeEdge * 2)
      : clamp(floorWidth * state.buffon.position / 100, safeEdge, floorWidth - safeEdge);
    const edgeMargin = lengthPx / 2 + 3;
    const firstLineY = 58;
    const firstLineIndex = Math.max(0, Math.ceil((edgeMargin + spacingPx / 2 - firstLineY) / spacingPx));
    const lastLineIndex = Math.floor((floorHeight - edgeMargin - spacingPx / 2 - firstLineY) / spacingPx);
    const lineCount = Math.max(1, lastLineIndex - firstLineIndex + 1);
    const lineIndex = firstLineIndex + Math.floor(Math.random() * lineCount);
    const landingY = firstLineY + lineIndex * spacingPx + side * distance * BUFFON_PIXELS_PER_UNIT;
    const crossed = distance <= (BUFFON_NEEDLE_LENGTH / 2) * Math.abs(Math.sin(theta));
    state.buffon.trials += 1;
    if (crossed) state.buffon.crossings += 1;
    const needle = document.createElement("div");
    needle.className = "needle";
    needle.setAttribute("aria-hidden", "true");
    needle.style.width = `${lengthPx}px`;
    needle.style.left = `${dropX / floorWidth * 100}%`;
    needle.style.top = `${landingY}px`;
    needle.style.setProperty("--needle-angle", `${theta * 180 / Math.PI}deg`);
    needle.style.setProperty("--needle-fall", `${Math.max(0, landingY - 12)}px`);
    needle.style.transform = `translate(-50%,-50%) rotate(${theta * 180 / Math.PI}deg)`;
    needle.classList.toggle("crossing", crossed);
    floor.append(needle);
    void needle.offsetWidth;
    needle.classList.add("dropping");
    if (state.buffon.trials % 10 === 0 || state.buffon.trials === 1) {
      const estimate = state.buffon.crossings
        ? (2 * BUFFON_NEEDLE_LENGTH * state.buffon.trials) / (BUFFON_LINE_SPACING * state.buffon.crossings)
        : null;
      if (estimate !== null) state.buffon.history.push(estimate);
    }
    renderBuffon();
    const result = crossed ? "crossed a line" : "did not cross a line";
    $("[data-buffon-message]").textContent = `Trial ${state.buffon.trials}: angle ${(theta * 180 / Math.PI).toFixed(1)}°, ${result}.`;
    if (state.buffon.trials === BUFFON_TARGET_TRIALS) {
      $("[data-buffon-message]").textContent = `The experiment is complete after exactly ${BUFFON_TARGET_TRIALS.toLocaleString()} trials. Review the experimental probability and π estimate below.`;
      awardKey("buffon");
    }
  }

  async function runNeedleBatch() {
    if (state.buffon.running || state.keys.has("buffon")) return;
    state.buffon.running = true;
    const batchId = ++state.buffon.batchId;
    const singleButton = $("[data-drop-needle]");
    const batchButton = $("[data-batch-needles]");
    singleButton.disabled = true;
    batchButton.disabled = true;
    const batchTrials = Math.min(BUFFON_BATCH_SIZE, BUFFON_TARGET_TRIALS - state.buffon.trials);
    for (let index = 0; index < batchTrials; index += 1) {
      if (batchId !== state.buffon.batchId || state.keys.has("buffon") || state.buffon.trials >= BUFFON_TARGET_TRIALS) break;
      doNeedleTrial(true);
      await new Promise(resolve => setTimeout(resolve, BUFFON_BATCH_DELAY_MS));
    }
    if (batchId === state.buffon.batchId) {
      state.buffon.running = false;
      singleButton.disabled = state.keys.has("buffon");
      batchButton.disabled = state.keys.has("buffon");
      if (state.keys.has("buffon")) {
        $("[data-buffon-message]").textContent = "The final discovery: π ≈ 3.14159. Probability can reveal mathematical constants through random experiments.";
      } else if (state.buffon.trials < BUFFON_TARGET_TRIALS) {
        const remaining = BUFFON_TARGET_TRIALS - state.buffon.trials;
        $("[data-buffon-message]").textContent = `Batch complete: ${state.buffon.trials.toLocaleString()} trials, ${state.buffon.crossings} crossings. Run ${remaining.toLocaleString()} more trials to reach the target.`;
      }
    }
  }

  function doorCenter(index) {
    return world.monty.clientWidth * [0.17, 0.5, 0.83][index];
  }

  function nearestMontyDoor() {
    const center = actor.x + PLAYER_WIDTH / 2;
    let nearest = -1;
    let distance = Infinity;
    [0, 1, 2].forEach(index => {
      const nextDistance = Math.abs(center - doorCenter(index));
      if (nextDistance < distance) {
        nearest = index;
        distance = nextDistance;
      }
    });
    return distance <= 75 ? nearest : -1;
  }

  function updateMontyProximity() {
    const near = nearestMontyDoor();
    $$("[data-monty-door]").forEach(door => door.classList.toggle("nearby", Number(door.dataset.montyDoor) === near));
    if (state.monty.phase === "choose" && near >= 0) {
      $("[data-monty-message]").textContent = `Door ${near + 1} is within reach. Press E to choose it.`;
    } else if (state.monty.phase === "decision" && near >= 0 && near !== state.monty.revealed) {
      $("[data-monty-message]").textContent = `Press E at Door ${near + 1} to stay or switch.`;
    }
  }

  function startMontyRound() {
    const game = state.monty;
    game.phase = "choose";
    game.prize = Math.floor(Math.random() * 3);
    game.firstChoice = -1;
    game.revealed = -1;
    game.initialized = true;
    actor.x = clamp(doorCenter(0) - PLAYER_WIDTH / 2, 0, world.monty.clientWidth - PLAYER_WIDTH);
    actor.y = 0;
    actor.vy = 0;
    actor.grounded = true;
    state.montyX = actor.x;
    $$("[data-monty-door]").forEach(door => {
      door.classList.remove("selected", "revealed", "prize");
      door.querySelector("i").textContent = "?";
      door.querySelector("small").textContent = "";
    });
    $("[data-host-message]").textContent = game.finalActive ? `Final sequence · round ${game.finalAttempts + 1} of 5` : "The host is ready.";
    $("[data-next-round]").hidden = true;
    $("[data-final-challenge]").hidden = game.practiceRounds < 6 || game.finalActive;
    positionPlayer();
    updateMontyProximity();
  }

  function montyInteract(index) {
    const game = state.monty;
    if (index < 0 || Math.abs(actor.x + PLAYER_WIDTH / 2 - doorCenter(index)) > 75) {
      $("[data-monty-message]").textContent = "Walk close to a door before choosing it.";
      return;
    }
    if (game.phase === "choose") {
      game.firstChoice = index;
      game.phase = "decision";
      const possible = [0, 1, 2].filter(door => door !== index && door !== game.prize);
      game.revealed = possible[Math.floor(Math.random() * possible.length)];
      const hostDoor = $(`[data-monty-door="${game.revealed}"]`);
      hostDoor.classList.add("revealed");
      hostDoor.querySelector("i").textContent = "○";
      hostDoor.querySelector("small").textContent = "EMPTY";
      $(`[data-monty-door="${index}"]`).classList.add("selected");
      $("[data-host-message]").textContent = "I know where the prize is. This door is empty.";
      $("[data-monty-message]").textContent = `You chose Door ${index + 1}. The host opened Door ${game.revealed + 1}. Move to your final door.`;
      return;
    }
    if (game.phase !== "decision" || index === game.revealed) return;
    const strategy = index === game.firstChoice ? "stay" : "switch";
    if (game.finalActive && strategy !== "switch") {
      $("[data-monty-message]").textContent = "The final sequence is a switching strategy run. Move to the other unopened door.";
      return;
    }
    const won = index === game.prize;
    game.rounds += 1;
    if (game.prize === game.firstChoice) game.stayWins += 1;
    else game.switchWins += 1;
    if (won) game.coins += 1;
    if (game.finalActive) {
      game.finalAttempts += 1;
      if (won) game.finalWins += 1;
    } else {
      game.practiceRounds += 1;
    }
    revealMontyOutcome(index);
    game.phase = "result";
    renderMonty();
    const outcome = won ? "You found the prize and earned a coin." : "No prize this round.";
    $("[data-monty-message]").textContent = `You ${strategy === "stay" ? "stayed" : "switched"} to Door ${index + 1}. ${outcome}`;
    if (game.finalActive) {
      if (game.finalAttempts >= 5) {
        game.finalActive = false;
        if (game.finalWins >= 3) {
          $("[data-monty-message]").textContent = `Five-round set complete: ${game.finalWins} wins out of 5 switches. Try another set to compare results with the 2/3 switching probability.`;
          $("[data-host-message]").textContent = "Set complete. Compare this sample with the probability conclusion.";
          $("[data-strategy-explanation]").hidden = false;
          $("[data-final-challenge]").textContent = "Try another five-round set";
          $("[data-final-challenge]").hidden = false;
          $("[data-strategy-explanation]").scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else {
          $("[data-monty-message]").textContent = `${game.finalWins} wins out of 5. Random samples vary; the Decision Key remains yours. Try another five-round set if you like.`;
          $("[data-host-message]").textContent = "Set complete. Compare this sample with the probability conclusion.";
          $("[data-final-challenge]").textContent = "Try another five-round set";
          $("[data-final-challenge]").hidden = false;
        }
      } else {
        $("[data-host-message]").textContent = `Final sequence · ${game.finalAttempts} of 5 complete`;
        $("[data-next-round]").hidden = false;
      }
    } else {
      $("[data-next-round]").hidden = false;
      $("[data-final-challenge]").hidden = game.practiceRounds < 6;
      if (game.practiceRounds >= 6) {
        $("[data-strategy-explanation]").hidden = false;
        if (game.practiceRounds === 6) {
          $("[data-monty-message]").textContent = "Six rounds complete. The prize appears 1/3 of the time behind your first choice; switching takes the other 2/3 probability. The Decision Key is yours.";
          awardKey("monty");
        }
      }
    }
  }

  function revealMontyOutcome(finalChoice) {
    $$("[data-monty-door]").forEach(door => {
      const index = Number(door.dataset.montyDoor);
      door.classList.toggle("prize", index === state.monty.prize);
      if (index !== state.monty.revealed) {
        door.querySelector("i").textContent = index === state.monty.prize ? "★" : "○";
        door.querySelector("small").textContent = index === state.monty.prize ? "PRIZE" : "EMPTY";
      }
      if (index === finalChoice) door.classList.add("selected");
    });
    $("[data-host-message]").textContent = finalChoice === state.monty.prize ? "A prize! The door opens." : "Empty. The host resets the doors.";
  }

  function renderMonty() {
    const game = state.monty;
    $("[data-monty-rounds]").textContent = String(game.rounds);
    $("[data-stay-wins]").textContent = String(game.stayWins);
    $("[data-switch-wins]").textContent = String(game.switchWins);
    $("[data-monty-coins]").textContent = String(game.coins);
    if (!game.finalActive && game.practiceRounds >= 6 && game.phase === "result") {
      $("[data-final-challenge]").textContent = game.finalAttempts ? "Try another five-round set" : "Try a five-round switching set";
      $("[data-final-challenge]").hidden = false;
    }
  }

  function beginFinalChallenge() {
    state.monty.finalActive = true;
    state.monty.finalAttempts = 0;
    state.monty.finalWins = 0;
    $("[data-final-challenge]").hidden = true;
    $("[data-monty-message]").textContent = "Switch in five consecutive rounds. The repeated outcomes will test the strategy, not your memory.";
    startMontyRound();
  }

  function interact() {
    if (state.scene === "hub") {
      const door = nearestHubDoor();
      if (!door) {
        $("[data-hub-message]").textContent = "Move up to an arch before pressing E.";
        return false;
      }
      tryEnterDoor(door.dataset.hubDoor);
      return true;
    }
    if (state.scene === "basel") return interactBasel();
    if (state.scene === "monty") {
      const door = nearestMontyDoor();
      if (door < 0) {
        $("[data-monty-message]").textContent = "Walk close to a door before pressing E.";
        return false;
      }
      montyInteract(door);
      return true;
    }
    return false;
  }

  function resetBasel() {
    state.basel = { terms: 0, sum: 0, symbols: new Set(), slots: [null, null, null], selectedSlot: null };
    state.baselX = 32;
    state.baselY = 0;
    state.baselCheckpoint = { x: 32, y: 0 };
    $("[data-equation-panel]").hidden = true;
    $("[data-equation-gate] small").textContent = "12 terms required";
    $("[data-basel-message]").textContent = "The staircase is built from the sequence 1/n².";
    renderBasel();
  }

  function resetBuffon() {
    state.buffon.batchId += 1;
    state.buffon = { trials: 0, crossings: 0, position: 50, angleOffset: 0, history: [], running: false, batchId: state.buffon.batchId };
    $("[data-buffon-message]").textContent = `Run exactly ${BUFFON_TARGET_TRIALS.toLocaleString()} randomized trials, then compare the experimental crossing probability and π estimate with their theoretical values.`;
    $("[data-buffon-floor]").querySelectorAll(".needle").forEach(needle => needle.remove());
    $("[data-drop-needle]").disabled = false;
    $("[data-batch-needles]").disabled = false;
    $("[data-batch-needles]").textContent = "Run 100-trial batch";
    renderBuffon();
  }

  function resetMonty() {
    state.monty = {
      initialized: false, phase: "idle", prize: -1, firstChoice: -1, revealed: -1,
      rounds: 0, practiceRounds: 0, stayWins: 0, switchWins: 0, coins: 0,
      finalActive: false, finalAttempts: 0, finalWins: 0
    };
    state.montyX = 0;
    $("[data-next-round]").hidden = true;
    $("[data-final-challenge]").hidden = true;
    $("[data-strategy-explanation]").hidden = true;
    renderMonty();
  }

  function replayRoom(room) {
    if (state.keys.has(room)) {
      state.keys.delete(room);
      state.xp = Math.max(0, state.xp - 50);
    }
    if (room === "basel") resetBasel();
    if (room === "buffon") resetBuffon();
    if (room === "monty") resetMonty();
    updateKeys();
    showScene(room);
  }

  function resetAll() {
    state.keys.clear();
    state.xp = 0;
    state.hubX = 45;
    state.baselX = 32;
    resetBasel();
    resetBuffon();
    resetMonty();
    updateKeys();
    showScene("hub");
  }

  async function toggleAmbient() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    const button = $("[data-ambient]");
    if (!AudioContextConstructor) {
      button.disabled = true;
      $("[data-objective]").textContent = "Ambient sound is unavailable in this browser; the game remains playable.";
      return;
    }
    if (!ambientAudio) {
      ambientAudio = new AudioContextConstructor();
      ambientGain = ambientAudio.createGain();
      ambientGain.gain.value = 0;
      ambientGain.connect(ambientAudio.destination);
      [110, 164.81, 220].forEach(frequency => {
        const oscillator = ambientAudio.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        oscillator.connect(ambientGain);
        oscillator.start();
      });
    }
    try {
      if (ambientAudio.state === "suspended") await ambientAudio.resume();
    } catch (error) {
      button.textContent = "Ambient tone: off";
      button.setAttribute("aria-pressed", "false");
      $("[data-objective]").textContent = "The ambient tone could not start; the game remains playable.";
      console.error("Could not start the Thinking Room ambient tone.", error);
      return;
    }
    ambientEnabled = !ambientEnabled;
    ambientGain.gain.setTargetAtTime(ambientEnabled ? 0.018 : 0, ambientAudio.currentTime, 0.35);
    button.textContent = `Ambient tone: ${ambientEnabled ? "on" : "off"}`;
    button.setAttribute("aria-pressed", String(ambientEnabled));
  }

  function bindControls() {
    document.addEventListener("keydown", event => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      const key = event.key.toLowerCase();
      if (event.repeat && ["e", "arrowup", " "].includes(key)) return;
      if (["arrowleft", "arrowright", "arrowup", " ", "a", "d", "e"].includes(key)) event.preventDefault();
      heldKeys.add(key);
      if (key === "e") interact();
      if (key === "arrowup") {
        if (!interact()) jump();
      }
      if (key === " ") jump();
    });
    document.addEventListener("keyup", event => heldKeys.delete(event.key.toLowerCase()));
    window.addEventListener("blur", () => {
      heldKeys.clear();
      touchDirection = 0;
    });
    $$("[data-move]").forEach(button => {
      const direction = Number(button.dataset.move);
      button.addEventListener("pointerdown", event => {
        event.preventDefault();
        touchDirection = direction;
        button.setPointerCapture(event.pointerId);
      });
      const stop = () => { touchDirection = 0; };
      button.addEventListener("pointerup", stop);
      button.addEventListener("pointercancel", stop);
      button.addEventListener("lostpointercapture", stop);
    });
    $$("[data-jump]").forEach(button => button.addEventListener("click", jump));
    $$("[data-interact]").forEach(button => button.addEventListener("click", interact));
    $$("[data-hub-door]").forEach(door => door.addEventListener("click", () => tryEnterDoor(door.dataset.hubDoor)));
    $$("[data-exit-chamber]").forEach(button => button.addEventListener("click", () => {
      const from = state.scene;
      if (from === "basel") {
        state.baselX = actor.x;
        state.baselY = actor.y;
      }
      if (from === "monty") state.montyX = actor.x;
      const hubDoor = { basel: 250, buffon: 650, monty: 1050 }[from];
      state.hubX = hubDoor - PLAYER_WIDTH / 2;
      showScene("hub");
    }));
    $$("[data-equation-slot]").forEach(slot => slot.addEventListener("click", () => {
      state.basel.selectedSlot = Number(slot.dataset.equationSlot);
      renderSymbolInventory();
      $("[data-equation-message]").textContent = `Slot ${state.basel.selectedSlot + 1} selected. Choose a carried symbol.`;
    }));
    $("[data-equation-gate]").addEventListener("click", () => {
      if (state.scene !== "basel" || !atBaselGate()) {
        $("[data-basel-message]").textContent = "Climb to the summit and stand beside the final gate.";
      } else {
        interactBasel();
      }
    });
    $("[data-clear-equation]").addEventListener("click", () => {
      state.basel.slots = [null, null, null];
      state.basel.selectedSlot = null;
      renderSymbolInventory();
      $("[data-equation-message]").textContent = "Slots cleared. Arrange the symbols again.";
    });
    $("[data-launch-position]").addEventListener("input", event => {
      state.buffon.position = Number(event.target.value);
      renderBuffon();
    });
    $("[data-angle-offset]").addEventListener("input", event => {
      state.buffon.angleOffset = Number(event.target.value);
      renderBuffon();
    });
    $("[data-drop-needle]").addEventListener("click", () => {
      if (!state.buffon.running && !state.keys.has("buffon")) doNeedleTrial();
    });
    $("[data-batch-needles]").addEventListener("click", runNeedleBatch);
    $$("[data-monty-door]").forEach(door => door.addEventListener("click", () => montyInteract(Number(door.dataset.montyDoor))));
    $("[data-continue-hall]").addEventListener("click", () => showScene("hall"));
    $("[data-hub-hall]").addEventListener("click", () => showScene("hall"));
    $("[data-buffon-return]").addEventListener("click", () => showScene("hub"));
    $("[data-next-round]").addEventListener("click", startMontyRound);
    $("[data-final-challenge]").addEventListener("click", beginFinalChallenge);
    $("[data-ambient]").addEventListener("click", toggleAmbient);
    $$("[data-replay-room]").forEach(button => button.addEventListener("click", () => replayRoom(button.dataset.replayRoom)));
    $$("[data-reset-all]").forEach(button => button.addEventListener("click", resetAll));
  }

  function frame(timestamp) {
    const deltaTime = Math.min((timestamp - previousFrame) / 1000 || 0, 0.04);
    previousFrame = timestamp;
    moveActor(deltaTime);
    requestAnimationFrame(frame);
  }

  makeBaselCourse();
  bindControls();
  updateKeys();
  renderBasel();
  renderBuffon();
  renderMonty();
  showScene("hub");
  requestAnimationFrame(frame);
})();
