const GAME_PROGRESS_KEY = "adventure04_games";

const academicKeys = [
  { id: "sat", title: "SAT Key", detail: "SAT 1530", x: 3, y: 2 },
  { id: "mathematics", title: "Mathematics Key", detail: "Mathematics A* · Further Mathematics A*", x: 7, y: 2 },
  { id: "science", title: "Science Key", detail: "Chemistry A* · Physics A", x: 3, y: 5 },
  { id: "step", title: "STEP Key", detail: "STEP SS", x: 7, y: 5 },
  { id: "tmua", title: "TMUA Key", detail: "TMUA 9", x: 5, y: 3 },
  { id: "distinction", title: "Distinction Key", detail: "Music Diploma — Distinction · High School Diploma — Gold Medal", x: 5, y: 5 }
];

const projects = [
  { id: "tomorrow", title: "Tomorrow’s Scientists 2025", x: 3, y: 2, target: .28, accent: "#67e5b3", icon: "pulse" },
  { id: "prague", title: "Prague Conference", x: 7, y: 2, target: .72, accent: "#64d7db", icon: "mic" },
  { id: "cambridge", title: "Cambridge Programme", x: 3, y: 5, target: .43, accent: "#79e5ca", icon: "book" },
  { id: "proposal", title: "Research Proposal", x: 7, y: 5, target: .84, accent: "#8bd5ef", icon: "flask" }
];

const collections = [
  { id: "number-theory", title: "Number Theory & Cryptography", x: 3, y: 2, accent: "#c69aff" },
  { id: "calculus", title: "Calculus & Optimization", x: 7, y: 2, accent: "#df9fff" },
  { id: "artificial-intelligence", title: "Artificial Intelligence", x: 4, y: 3, accent: "#a89bff" },
  { id: "computer-vision", title: "Computer Vision & Learning Models", x: 7, y: 4, accent: "#e5a0e9" },
  { id: "asking-why", title: "The Art of Asking Why", x: 5, y: 6, accent: "#b69aff" }
];

const objectPaths = {
  key: '<path d="M29 12a10 10 0 1 0-5.8 9.1L27 25h5v5h5v-6l-9-9a10 10 0 0 0 1-3ZM12 12h.1"/>',
  book: '<path d="M6 9c6-3 12-2 18 2v27c-6-4-12-5-18-2V9Zm36 0c-6-3-12-2-18 2v27c6-4 12-5 18-2V9Z"/><path d="M12 15c3-1 6 0 9 2m15-2c-3-1-6 0-9 2"/>',
  chip: '<rect x="12" y="12" width="24" height="24" rx="3"/><path d="M18 5v7m6-7v7m6-7v7m-12 24v7m6-7v7m6-7v7M5 18h7m-7 6h7m-7 6h7m24-12h7m-7 6h7m-7 6h7M18 18h12v12H18z"/>',
  note: '<path d="M29 8v24.5a7 7 0 1 1-4-6.3V14l17-4v18.5a7 7 0 1 1-4-6.3V6l-9 2Z"/>',
  molecule: '<circle cx="11" cy="25" r="5"/><circle cx="34" cy="12" r="5"/><circle cx="35" cy="36" r="5"/><path d="m15 22 14-8m-14 14 15 6m4-17 1 14"/>',
  trophy: '<path d="M14 7h20v10a10 10 0 0 1-20 0V7Zm0 4H7v3a9 9 0 0 0 9 9m18-12h7v3a9 9 0 0 1-9 9m-8 3v7m-8 6h24m-20-6h16"/>',
  gear: '<path d="m20 5 2-3h5l2 3 4 2 4-1 3 4-2 4 1 4 3 3v5l-3 2-1 4 2 4-3 4-4-1-4 2-2 3h-5l-2-3-4-2-4 1-3-4 2-4-1-4-3-2v-5l3-3 1-4-2-4 3-4 4 1 4-2Z"/><circle cx="24" cy="20" r="7"/>',
  atom: '<circle cx="24" cy="24" r="3" fill="currentColor"/><ellipse cx="24" cy="24" rx="18" ry="7"/><ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(120 24 24)"/>'
};

const labIcons = {
  pulse: '<path d="M3 24h9l5-13 9 27 6-14h13"/>',
  mic: '<rect x="18" y="5" width="12" height="24" rx="6"/><path d="M12 22a12 12 0 0 0 24 0m-12 12v8m-8 0h16"/>',
  book: objectPaths.book,
  flask: '<path d="M18 5h12m-9 0v13L10 36a4 4 0 0 0 3 6h22a4 4 0 0 0 3-6L27 18V5m-13 27h22"/>'
};

const keyTargets = [
  [.32, .34], [.68, .34], [.34, .68], [.69, .65], [.5, .3], [.51, .7]
];
const shadowObjects = [
  ["book", "chip", "gear", "note", "atom"],
  ["molecule", "trophy", "book", "key", "chip", "gear"],
  ["note", "atom", "book", "trophy", "molecule"],
  ["gear", "key", "chip", "note", "book", "atom"],
  ["trophy", "molecule", "gear", "book", "chip"],
  ["atom", "note", "key", "molecule", "trophy", "book"]
];
const keyPoints = [[.29, .5], [.34, .39], [.34, .61], [.43, .5], [.54, .5], [.69, .5]];

function svgIcon(path, className = "") {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 48 48");
  icon.setAttribute("aria-hidden", "true");
  if (className) icon.setAttribute("class", className);
  icon.innerHTML = path;
  return icon;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function readSavedGame() {
  if (new URLSearchParams(location.search).get("restart") === "1") {
    try {
      localStorage.removeItem(GAME_PROGRESS_KEY);
    } catch (error) {
      console.error("Could not reset Adventure 04 game progress.", error);
    }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(GAME_PROGRESS_KEY) || "{}");
    return {
      keys: new Set(Array.isArray(saved.keys) ? saved.keys.filter((id) => academicKeys.some((key) => key.id === id)) : []),
      projects: new Set(Array.isArray(saved.projects) ? saved.projects.filter((id) => projects.some((project) => project.id === id)) : []),
      collections: new Set(Array.isArray(saved.collections) ? saved.collections.filter((id) => collections.some((collection) => collection.id === id)) : [])
    };
  } catch (error) {
    console.error("Could not load Adventure 04 game progress.", error);
    return { keys: new Set(), projects: new Set(), collections: new Set() };
  }
}

function initializeGames() {
  const stage = document.querySelector("[data-quest-stage]");
  const startButton = document.querySelector("[data-quest-start]");
  const map = stage?.querySelector("[data-campus-map]");
  const inventory = stage?.querySelector("[data-quest-inventory]");
  const completionDialog = document.querySelector("[data-quest-completion]");
  const researchDialog = document.querySelector("[data-research-dialog]");
  const collectionDialog = document.querySelector("[data-collection-dialog]");
  if (!stage || !startButton || !map || !inventory || !completionDialog || !researchDialog || !collectionDialog) return;

  const researchChecklist = stage.querySelector("[data-research-checklist]");
  const collectionChecklist = stage.querySelector("[data-collection-checklist]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progressState = readSavedGame();
  let gameStarted = false;
  let activeStage = 1;
  let currentProjectId = null;
  let currentCollectionId = null;
  let skipping = false;
  let stopProgrammaticResearchNavigation = false;
  let rafId = 0;
  let keyAdvanceAt = 0;
  let stationGoodSince = null;
  let stationLocked = false;
  let currentDial = null;
  let currentWave = null;
  let currentScope = null;
  let tubes = [];
  let tubeMisses = new Map();
  let tubeShakeUntil = new Map();
  let keyMotion = null;
  let keyWall = null;
  let keyLamp = null;
  let keyObjectsLayer = null;
  let keyTargetSvg = null;
  let keyStamp = null;
  let keyClue = null;

  const gameLayer = document.createElement("section");
  gameLayer.className = "a04-games";
  gameLayer.setAttribute("aria-label", "Adventure 04 game stages");
  gameLayer.hidden = true;
  gameLayer.innerHTML = `
    <ol class="a04-stage-nav" aria-label="Adventure stages">
      <li data-stage-number="1" aria-label="1 Keys">Keys</li>
      <li data-stage-number="2" aria-label="2 Laboratory">Laboratory</li>
      <li data-stage-number="3" aria-label="3 Knowledge Lab">Knowledge Lab</li>
      <li data-stage-number="4" aria-label="4 Final Archive">Final Archive</li>
    </ol>
    <div class="a04-game-viewport"></div>
  `;
  stage.querySelector(".quest-objective").after(gameLayer);
  const viewport = gameLayer.querySelector(".a04-game-viewport");
  const stageItems = [...gameLayer.querySelectorAll(".a04-stage-nav li")];
  const savedProgress = () => ({
    version: 1,
    keys: [...progressState.keys],
    projects: [...progressState.projects],
    collections: [...progressState.collections],
    stage: stageForProgress()
  });

  function setStatus(message) {
    const status = viewport.querySelector(".a04-game-status");
    if (status) status.textContent = message;
  }

  function saveProgress() {
    try {
      localStorage.setItem(GAME_PROGRESS_KEY, JSON.stringify(savedProgress()));
    } catch (error) {
      console.error("Could not save Adventure 04 game progress.", error);
      setStatus("The stage is complete, but game progress could not be saved in this browser.");
    }
  }

  function foundKeysFromPage() {
    const found = new Set();
    inventory.querySelectorAll("li.is-found").forEach((item) => {
      const key = academicKeys.find((entry) => item.textContent.includes(entry.title));
      if (key) found.add(key.id);
    });
    return found;
  }

  function foundProjectsFromPage() {
    const found = new Set();
    researchChecklist?.querySelectorAll("li.is-found").forEach((item) => {
      if (projects.some((project) => project.id === item.dataset.checklistProject)) found.add(item.dataset.checklistProject);
    });
    return found;
  }

  function foundCollectionsFromPage() {
    const found = new Set();
    collectionChecklist?.querySelectorAll("li.is-found").forEach((item) => {
      const collection = collections.find((entry) => item.textContent.includes(entry.title));
      if (collection) found.add(collection.id);
    });
    return found;
  }

  function syncProgressFromPage(reconcile = false) {
    let changed = false;
    [
      [progressState.keys, foundKeysFromPage()],
      [progressState.projects, foundProjectsFromPage()],
      [progressState.collections, foundCollectionsFromPage()]
    ].forEach(([saved, current]) => {
      if (reconcile) {
        saved.forEach((id) => {
          if (!current.has(id)) {
            saved.delete(id);
            changed = true;
          }
        });
      }
      current.forEach((id) => {
        if (!saved.has(id)) {
          saved.add(id);
          changed = true;
        }
      });
    });
    if (changed) saveProgress();
    return changed;
  }

  function stageForProgress() {
    if (progressState.keys.size < academicKeys.length) return 1;
    if (progressState.projects.size < projects.length) return 2;
    if (progressState.collections.size < collections.length) return 3;
    return 4;
  }

  function updateStageBar() {
    const next = stageForProgress();
    gameLayer.dataset.stage = String(activeStage);
    stageItems.forEach((item, index) => {
      const stageNumber = index + 1;
      item.classList.toggle("is-current", stageNumber === activeStage);
      item.classList.toggle("is-done", stageNumber < next);
    });
  }

  function makeHeading(eyebrow, title, description, countText) {
    const header = element("header", "a04-game-heading");
    const textGroup = element("div");
    textGroup.append(element("p", "eyebrow", eyebrow), element("h2", "", title), element("p", "", description));
    header.append(textGroup);
    if (countText) header.append(element("span", "a04-game-count", countText));
    return header;
  }

  function makeProgressBar(max, value) {
    const progress = element("div", "a04-progress");
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", String(max));
    progress.setAttribute("aria-valuenow", String(value));
    progress.setAttribute("aria-label", "Stage progress");
    progress.style.setProperty("--progress", `${Math.min(100, (value / max) * 100)}%`);
    progress.append(element("span"));
    return progress;
  }

  function makeStatus(text) {
    const status = element("p", "a04-game-status", text);
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    return status;
  }

  function makeControls(options = {}) {
    const controls = element("div", "a04-game-controls");
    const left = element("div");
    if (options.clue) {
      const clue = element("button", "button button--ghost", "Need a clue?");
      clue.type = "button";
      clue.dataset.gameClue = "";
      left.append(clue);
    }
    if (reducedMotion) {
      const complete = element("button", "button", "Complete");
      complete.type = "button";
      complete.dataset.gameComplete = "";
      left.append(complete);
    }
    const skip = element("a", "", "Skip stage");
    skip.href = "#missing-researcher";
    skip.dataset.skipStage = "";
    controls.append(left, skip);
    return controls;
  }

  function updateStageView() {
    syncProgressFromPage();
    activeStage = stageForProgress();
    updateStageBar();
    viewport.replaceChildren();
    if (activeStage === 1) renderKeyStage();
    else if (activeStage === 2) renderLabStage();
    else if (activeStage === 3) renderKnowledgeStage();
    else renderFinalStage();
  }

  function transitionTo(nextStage) {
    const targetStage = Math.max(activeStage, Math.min(4, nextStage));
    if (targetStage === activeStage) {
      updateStageView();
      return;
    }
    gameLayer.classList.add("is-transitioning");
    const finish = () => {
      gameLayer.classList.remove("is-transitioning");
      activeStage = targetStage;
      updateStageView();
      startAnimation();
    };
    if (reducedMotion) finish();
    else window.setTimeout(finish, 580);
  }

  function afterStageAction() {
    syncProgressFromPage();
    const nextStage = stageForProgress();
    if (nextStage > activeStage) transitionTo(nextStage);
    else updateStageView();
  }

  function keyPathForRound(index) {
    const patterns = [
      "M120 75 H330 V94 H305 V75 H278 V103 H252 V75 H120",
      "M120 75 H330 V103 H302 V75 H276 V95 H250 V75 H120",
      "M120 75 H330 V91 H312 V75 H280 V104 H254 V75 H120",
      "M120 75 H330 V104 H305 V75 H270 V91 H245 V75 H120",
      "M120 75 H330 V92 H302 V75 H264 V101 H238 V75 H120",
      "M120 75 H330 V101 H312 V75 H280 V92 H252 V75 H120"
    ];
    return patterns[index];
  }

  function clearKeyObjects() {
    if (keyObjectsLayer) keyObjectsLayer.replaceChildren();
  }

  function buildKeyObjects(roundIndex, rect) {
    clearKeyObjects();
    const target = keyTargets[roundIndex];
    const width = rect.width || 700;
    const height = rect.height || 350;
    const list = shadowObjects[roundIndex];
    list.forEach((name, index) => {
      const silhouettePoint = keyPoints[index];
      const depth = .36 + (index % 3) * .1;
      const factor = .56;
      const projection = depth * factor;
      const x = (silhouettePoint[0] - target[0] * projection) / (1 - projection);
      const y = (silhouettePoint[1] - target[1] * projection) / (1 - projection);
      const object = element("span", "a04-key-object");
      object.style.left = `${x * 100}%`;
      object.style.top = `${y * 100}%`;
      object.style.setProperty("--float-delay", `${index * -.5}s`);
      object.style.setProperty("--depth-scale", String(.72 + depth * .62));
      object.dataset.x = String(x);
      object.dataset.y = String(y);
      object.dataset.depth = String(depth);
      object.dataset.factor = String(factor);
      const icon = svgIcon(objectPaths[name], "a04-key-object__icon");
      const shadow = svgIcon(objectPaths[name], "a04-key-object__shadow");
      object.append(icon, shadow);
      keyObjectsLayer.append(object);
    });
  }

  function missingKey() {
    return academicKeys.find((key) => !progressState.keys.has(key.id));
  }

  function renderKeyStage() {
    const key = missingKey();
    if (!key) {
      transitionTo(2);
      return;
    }
    const roundIndex = academicKeys.findIndex((entry) => entry.id === key.id);
    const screen = element("section", "a04-game-screen");
    screen.append(
      makeHeading("STAGE 1 · SHADOW ARCHIVE", "Shadow Archive", "Drag the lamp until the shadows form a clear key silhouette.", `Key ${roundIndex + 1} / 6`),
      makeProgressBar(6, progressState.keys.size)
    );
    const slots = element("ol", "a04-key-slots");
    slots.setAttribute("aria-label", "Academic key progress");
    academicKeys.forEach((entry, index) => {
      const slot = element("li");
      slot.setAttribute("aria-label", `${entry.title}: ${progressState.keys.has(entry.id) ? "recovered" : "locked"}`);
      slot.classList.toggle("is-done", progressState.keys.has(entry.id));
      slot.append(svgIcon(objectPaths.key), document.createTextNode(String(index + 1)));
      slots.append(slot);
    });
    const wall = element("div", "a04-key-wall");
    wall.setAttribute("aria-label", "Shadow wall. Move the lamp with pointer or arrow keys.");
    wall.tabIndex = 0;
    const targetSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    targetSvg.setAttribute("viewBox", "0 0 400 150");
    targetSvg.classList.add("a04-key-target");
    targetSvg.setAttribute("aria-hidden", "true");
    const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    ring.setAttribute("cx", "82");
    ring.setAttribute("cy", "75");
    ring.setAttribute("r", "38");
    const shaft = document.createElementNS("http://www.w3.org/2000/svg", "path");
    shaft.setAttribute("d", keyPathForRound(roundIndex));
    targetSvg.append(ring, shaft);
    const objects = element("div", "a04-key-objects");
    objects.setAttribute("aria-hidden", "true");
    const clue = element("span", "a04-key-clue");
    clue.setAttribute("aria-hidden", "true");
    const lamp = element("button", "a04-key-lamp");
    lamp.type = "button";
    lamp.setAttribute("aria-label", `${key.title}. Drag or use arrow keys to position the light.`);
    const stamp = element("span", "a04-key-stamp", "KEY RECOVERED");
    stamp.setAttribute("aria-hidden", "true");
    wall.append(targetSvg, objects, clue, lamp, stamp);
    screen.append(slots, wall, makeControls({ clue: true }), makeStatus(`Round ${roundIndex + 1} of 6 · Use the lamp to find the hidden key.`));
    viewport.replaceChildren(screen);
    bindCommonControls();
    keyWall = wall;
    keyLamp = lamp;
    keyObjectsLayer = objects;
    keyTargetSvg = targetSvg;
    keyStamp = stamp;
    keyClue = clue;
    keyMotion = {
      index: roundIndex,
      key,
      target: keyTargets[roundIndex],
      position: { x: .5, y: .5 },
      destination: { x: .5, y: .5 },
      nearSince: null,
      snapped: false,
      clueVisible: false
    };
    buildKeyObjects(roundIndex, wall.getBoundingClientRect());
    bindKeyInputs();
    startAnimation();
  }

  function setKeyDestination(clientX, clientY) {
    if (!keyWall || !keyMotion) return;
    const rect = keyWall.getBoundingClientRect();
    keyMotion.destination.x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    keyMotion.destination.y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    keyMotion.clueVisible = false;
    keyClue?.classList.remove("is-visible");
  }

  function bindKeyInputs() {
    let dragging = false;
    keyLamp.addEventListener("pointerdown", (event) => {
      dragging = true;
      keyLamp.setPointerCapture(event.pointerId);
      setKeyDestination(event.clientX, event.clientY);
    });
    keyLamp.addEventListener("pointermove", (event) => {
      if (dragging) setKeyDestination(event.clientX, event.clientY);
    });
    keyLamp.addEventListener("pointerup", () => { dragging = false; });
    keyLamp.addEventListener("pointercancel", () => { dragging = false; });
    keyLamp.addEventListener("keydown", (event) => {
      const delta = {
        ArrowUp: [0, -.025],
        ArrowRight: [.025, 0],
        ArrowDown: [0, .025],
        ArrowLeft: [-.025, 0]
      }[event.key];
      if (!delta || !keyMotion) return;
      event.preventDefault();
      event.stopPropagation();
      keyMotion.destination.x = Math.min(1, Math.max(0, keyMotion.destination.x + delta[0]));
      keyMotion.destination.y = Math.min(1, Math.max(0, keyMotion.destination.y + delta[1]));
      keyMotion.clueVisible = false;
      keyClue.classList.remove("is-visible");
    });
    keyLamp.addEventListener("click", (event) => {
      if (reducedMotion && event.detail === 0 && keyMotion) {
        keyMotion.destination = { ...keyMotion.target };
      }
    });
  }

  function bindCommonControls() {
    viewport.querySelector("[data-skip-stage]")?.addEventListener("click", skipStage);
    viewport.querySelector("[data-game-clue]")?.addEventListener("click", () => {
      if (activeStage === 1 && keyMotion) {
        keyMotion.clueVisible = true;
        keyClue.classList.add("is-visible");
      } else {
        viewport.querySelector(".a04-station-info")?.classList.add("is-clued");
      }
    });
    viewport.querySelector("[data-game-complete]")?.addEventListener("click", completeCurrentRound);
  }

  function pageHasKey(key) {
    return [...inventory.querySelectorAll("li.is-found")].some((item) => item.textContent.includes(key.title));
  }

  function playerRoom() {
    return map.querySelector(".quest-room.is-current");
  }

  function tilesIn(grid) {
    return [...grid.querySelectorAll("[data-tile]")].map((tile) => ({
      tile,
      x: Number(tile.dataset.x),
      y: Number(tile.dataset.y)
    }));
  }

  function routeToTile(grid, goals) {
    const tiles = tilesIn(grid);
    const available = new Map(tiles.map((cell) => [`${cell.x},${cell.y}`, cell]));
    const player = grid.querySelector(".quest-player");
    if (!player) return null;
    const x = Number.parseInt(player.style.gridColumn, 10);
    const y = Number.parseInt(player.style.gridRow, 10);
    const queue = [{ x, y, path: [] }];
    const visited = new Set([`${x},${y}`]);
    while (queue.length) {
      const current = queue.shift();
      if (goals.some((goal) => goal.x === current.x && goal.y === current.y)) return current.path;
      [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => {
        const nextX = current.x + dx;
        const nextY = current.y + dy;
        const id = `${nextX},${nextY}`;
        if (visited.has(id) || !available.has(id)) return;
        visited.add(id);
        queue.push({ x: nextX, y: nextY, path: [...current.path, available.get(id).tile] });
      });
    }
    return null;
  }

  function moveNextTo(grid, x, y) {
    const goals = tilesIn(grid)
      .filter((cell) => Math.abs(cell.x - x) + Math.abs(cell.y - y) <= 1);
    const path = routeToTile(grid, goals);
    if (!path) return false;
    path.forEach((tile) => tile.click());
    return true;
  }

  function routeBetweenRooms(destination) {
    const startRoom = playerRoom();
    if (!startRoom) return false;
    if (startRoom.dataset.roomId === destination) return true;
    const queue = [{ id: startRoom.dataset.roomId, path: [] }];
    const visited = new Set([startRoom.dataset.roomId]);
    let result = null;
    while (queue.length) {
      const current = queue.shift();
      if (current.id === destination) {
        result = current.path;
        break;
      }
      const room = map.querySelector(`.quest-room[data-room-id="${current.id}"]`);
      room?.querySelectorAll(".quest-door.is-open").forEach((door) => {
        const next = door.dataset.doorTo;
        if (visited.has(next)) return;
        visited.add(next);
        queue.push({ id: next, path: [...current.path, next] });
      });
    }
    if (!result) return false;
    for (const nextRoom of result) {
      const active = playerRoom();
      const door = active?.querySelector(`.quest-door[data-door-to="${nextRoom}"]`);
      const grid = active?.querySelector(".quest-room__grid");
      if (!door || !grid || !moveNextTo(grid, Number(door.dataset.x), Number(door.dataset.y))) return false;
      door.click();
    }
    return playerRoom()?.dataset.roomId === destination;
  }

  function interactWithMapObject(roomId, objectId) {
    if (!routeBetweenRooms(roomId)) return false;
    const room = playerRoom();
    const grid = room?.querySelector(".quest-room__grid");
    const object = map.querySelector(`[data-object-id="${objectId}"]`);
    if (!room || !grid || !object || object.disabled) return false;
    const x = Number.parseInt(object.style.gridColumn, 10);
    const y = Number.parseInt(object.style.gridRow, 10);
    if (!moveNextTo(grid, x, y)) return false;
    if (object.isConnected && !object.disabled) object.click();
    return true;
  }

  function collectKeyNormally(key) {
    if (pageHasKey(key)) return true;
    return interactWithMapObject("exam", `key-${key.id}`) && pageHasKey(key);
  }

  function openProjectNormally(project) {
    return interactWithMapObject("lab", `research-${project.id}`) && researchDialog.open;
  }

  function openCollectionNormally(collection) {
    return interactWithMapObject("library", `collection-${collection.id}`) && collectionDialog.open;
  }

  function markProjectUsingExistingControl(project) {
    const link = researchDialog.querySelector("[data-research-project-link]");
    if (!link || link.dataset.researchProjectLink !== project.id) return false;
    stopProgrammaticResearchNavigation = true;
    link.click();
    stopProgrammaticResearchNavigation = false;
    syncProgressFromPage();
    const marked = foundProjectsFromPage().has(project.id);
    if (marked) {
      progressState.projects.add(project.id);
      saveProgress();
    }
    return marked;
  }

  document.addEventListener("click", (event) => {
    if (!stopProgrammaticResearchNavigation || !(event.target instanceof Element)) return;
    if (event.target.closest("[data-research-project-link]")) event.preventDefault();
  });

  function completeKeyRound(key) {
    if (!key || keyMotion?.snapped) return;
    if (!collectKeyNormally(key)) {
      setStatus(`Return to the Exam Hall to recover the ${key.title}, then try again.`);
      return;
    }
    keyMotion.snapped = true;
    keyWall.classList.add("is-snapped");
    keyStamp.classList.add("is-visible");
    keyLamp.classList.add("is-warm");
    progressState.keys.add(key.id);
    syncProgressFromPage();
    saveProgress();
    setStatus(`Key ${progressState.keys.size} of 6 recovered`);
    if (progressState.keys.size === academicKeys.length) {
      window.setTimeout(() => transitionTo(2), reducedMotion ? 0 : 680);
    } else {
      keyAdvanceAt = performance.now() + (reducedMotion ? 0 : 720);
    }
  }

  function stageOneComplete() {
    const key = missingKey();
    if (key) completeKeyRound(key);
  }

  function renderLabStage() {
    const project = projects.find((entry) => !progressState.projects.has(entry.id));
    if (!project) {
      transitionTo(3);
      return;
    }
    currentProjectId = null;
    stationLocked = false;
    const ordinal = projects.findIndex((entry) => entry.id === project.id) + 1;
    const screen = element("section", "a04-game-screen");
    screen.dataset.stageScreen = "laboratory";
    screen.append(
      makeHeading("STAGE 2 · RESEARCH LABORATORY", "Tune the Signal", "Set the dial until the noisy trace settles into a clean sine wave.", `Station ${ordinal} / 4`),
      makeProgressBar(4, progressState.projects.size)
    );
    const bench = element("div", "a04-lab-bench");
    const scope = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    scope.setAttribute("viewBox", "0 0 700 220");
    scope.classList.add("a04-scope");
    scope.setAttribute("role", "img");
    scope.setAttribute("aria-label", "Oscilloscope signal; it smooths as the dial approaches the target.");
    scope.style.setProperty("--station-accent", project.accent);
    const grid = document.createElementNS("http://www.w3.org/2000/svg", "path");
    grid.setAttribute("d", "M0 55H700 M0 110H700 M0 165H700 M70 0V220 M140 0V220 M210 0V220 M280 0V220 M350 0V220 M420 0V220 M490 0V220 M560 0V220 M630 0V220");
    grid.classList.add("a04-scope-grid");
    const wave = document.createElementNS("http://www.w3.org/2000/svg", "path");
    wave.classList.add("a04-scope-wave");
    scope.append(grid, wave);

    const info = element("div", "a04-station-info");
    info.style.setProperty("--station-accent", project.accent);
    const icon = element("span", "a04-station-icon");
    icon.append(svgIcon(labIcons[project.icon]));
    const name = element("h3", "", project.title);
    const hint = element("p", "", "Adjust the signal until its trace is steady.");
    const dialWrap = element("div", "a04-dial-wrap");
    const dial = element("input", "a04-lab-dial");
    dial.type = "range";
    dial.min = "0";
    dial.max = "1";
    dial.step = ".001";
    dial.value = "0.5";
    dial.setAttribute("aria-label", `Tune signal for ${project.title}`);
    const marker = element("span", "a04-dial-marker");
    marker.style.left = `${project.target * 100}%`;
    marker.setAttribute("aria-hidden", "true");
    dialWrap.append(dial, marker);
    const labels = element("div", "a04-dial-labels");
    labels.append(element("span", "", "NOISY"), element("span", "", "SIGNAL"));
    const tick = element("span", "a04-station-tick", `STATION ${ordinal} · OFFLINE`);
    info.append(icon, name, hint, dialWrap, labels, tick);
    bench.append(scope, info);
    screen.append(bench, makeControls({ clue: true }), makeStatus(`Station ${ordinal} of 4 · Tune the signal, then review the project record.`));
    viewport.replaceChildren(screen);
    bindCommonControls();
    currentDial = dial;
    currentWave = wave;
    currentScope = scope;
    stationLocked = false;
    stationGoodSince = null;
    dial.addEventListener("input", () => {
      stationGoodSince = null;
      updateWave(performance.now());
    });
    updateWave(performance.now());
    startAnimation();
  }

  function updateWave(timestamp) {
    if (!currentDial || !currentWave || !currentScope || stationLocked) return;
    const project = projects.find((entry) => entry.id === projects.find((item) => !progressState.projects.has(item.id))?.id);
    if (!project) return;
    const dialValue = Number(currentDial.value);
    const distance = Math.abs(dialValue - project.target);
    const quality = Math.max(0, 1 - distance / .24);
    const noise = (1 - quality) * 19;
    const frequency = 1.15 + dialValue * 2.1;
    const phase = reducedMotion ? 0 : timestamp / 450;
    const points = [];
    for (let x = 0; x <= 700; x += 5) {
      const clean = Math.sin((x / 700) * Math.PI * 2 * frequency + phase) * 52;
      const jitter = Math.sin(x * .21 + phase * 3.2) * noise * .42
        + Math.sin(x * .071 - phase * 1.8) * noise * .36
        + Math.cos(x * .43 + phase * 2.1) * noise * .22;
      points.push(`${x === 0 ? "M" : "L"}${x.toFixed(1)} ${(110 - clean - jitter).toFixed(1)}`);
    }
    currentWave.setAttribute("d", points.join(" "));
    currentScope.classList.toggle("is-clean", quality > .82);
    if (quality > .94) {
      stationGoodSince ??= timestamp;
      if (reducedMotion || timestamp - stationGoodSince >= 500) onlineStation(project);
    } else {
      stationGoodSince = null;
    }
  }

  function onlineStation(project) {
    if (stationLocked || !project) return;
    stationLocked = true;
    const tick = viewport.querySelector(".a04-station-tick");
    if (tick) tick.textContent = `STATION ${projects.findIndex((item) => item.id === project.id) + 1} · ONLINE`;
    setStatus(`Station ${projects.findIndex((item) => item.id === project.id) + 1} online`);
    if (!openProjectNormally(project)) {
      stationLocked = false;
      setStatus("The Research Laboratory must be unlocked before this station can open.");
      return;
    }
    currentProjectId = project.id;
    if (markProjectUsingExistingControl(project)) {
      syncProgressFromPage();
      saveProgress();
    }
  }

  function renderKnowledgeStage() {
    const screen = element("section", "a04-game-screen");
    const doneCount = progressState.collections.size;
    screen.append(
      makeHeading("STAGE 3 · KNOWLEDGE LAB", "Catch the Idea", "Tap a tube when its glowing idea orb crosses the bright band.", `Collections ${doneCount} / 5`),
      makeProgressBar(5, doneCount)
    );
    const tubeRow = element("div", "a04-collection-tubes");
    tubeRow.setAttribute("role", "group");
    tubeRow.setAttribute("aria-label", "Five idea tubes. Use number keys one to five or tap a tube.");
    tubes = [];
    tubeMisses = new Map();
    collections.forEach((collection, index) => {
      const tube = element("button", "a04-tube");
      tube.type = "button";
      tube.style.setProperty("--tube-accent", collection.accent);
      tube.dataset.collectionId = collection.id;
      tube.setAttribute("aria-label", `Tube ${index + 1}: ${collection.title}`);
      const glass = element("span", "a04-tube__glass");
      const orb = element("span", "a04-tube__orb");
      orb.setAttribute("aria-hidden", "true");
      const flask = element("span", "a04-tube__flask");
      flask.setAttribute("aria-hidden", "true");
      const number = element("span", "a04-tube__number", String(index + 1));
      const label = element("span", "a04-tube__label", collection.title);
      const misses = element("span", "a04-tube__misses", "");
      glass.append(orb, flask);
      tube.append(glass, number, label, misses);
      if (progressState.collections.has(collection.id)) {
        tube.classList.add("is-done");
        tube.setAttribute("aria-label", `Tube ${index + 1}: ${collection.title}, caught`);
      } else {
        tube.addEventListener("click", () => tryCatchCollection(index));
      }
      tubeRow.append(tube);
      tubes.push({ button: tube, orb, collection, index });
      tubeMisses.set(collection.id, 0);
    });
    screen.append(tubeRow, makeControls(), makeStatus("The idea floats through the catch zone. A miss has no penalty."));
    viewport.replaceChildren(screen);
    bindCommonControls();
    if (reducedMotion) {
      tubes.forEach((tube) => { tube.orb.style.transform = "translate(-50%, -50%)"; });
    }
    startAnimation();
  }

  function renderFinalStage() {
    const screen = element("section", "a04-game-screen");
    screen.append(
      makeHeading("STAGE 4", "Final Archive", "All three investigations are complete. The original archive records are opening."),
      makeStatus("FINAL ARCHIVE OPEN")
    );
    viewport.replaceChildren(screen);
  }

  function currentCollectionIndex() {
    return collections.findIndex((entry) => !progressState.collections.has(entry.id));
  }

  function tryCatchCollection(index) {
    const tube = tubes[index];
    if (!tube || progressState.collections.has(tube.collection.id) || currentCollectionId) return;
    const phase = reducedMotion ? Math.PI / 2 : performance.now() / 1000.4 + index * 1.13;
    const orbPosition = reducedMotion ? .5 : .5 + .34 * Math.sin(phase);
    const misses = tubeMisses.get(tube.collection.id) || 0;
    const zoneHalfHeight = misses >= 3 ? .19 : .115;
    if (Math.abs(orbPosition - .5) > zoneHalfHeight) {
      const nextMisses = misses + 1;
      tubeMisses.set(tube.collection.id, nextMisses);
      tube.button.classList.toggle("is-wide", nextMisses >= 3);
      const missLabel = tube.button.querySelector(".a04-tube__misses");
      if (missLabel) missLabel.textContent = nextMisses >= 3 ? "WIDE ZONE" : `${nextMisses} miss${nextMisses === 1 ? "" : "es"}`;
      tube.button.classList.add("is-miss");
      tubeShakeUntil.set(tube.collection.id, performance.now() + 260);
      setStatus(`Collection ${index + 1} missed. Let the orb float back into the band.`);
      return;
    }
    currentCollectionId = tube.collection.id;
    tube.button.classList.add("is-caught");
    setStatus(`Collection ${index + 1} caught`);
    if (!openCollectionNormally(tube.collection)) {
      currentCollectionId = null;
      tube.button.classList.remove("is-caught");
      setStatus("The Knowledge Library must be unlocked before this tube can open.");
    }
  }

  function updateKeyAnimation(timestamp) {
    if (keyAdvanceAt && timestamp >= keyAdvanceAt) {
      keyAdvanceAt = 0;
      renderKeyStage();
      return;
    }
    if (!keyMotion || keyMotion.snapped || !keyWall) return;
    keyMotion.position.x += (keyMotion.destination.x - keyMotion.position.x) * .19;
    keyMotion.position.y += (keyMotion.destination.y - keyMotion.position.y) * .19;
    const rect = keyWall.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const lampDx = (keyMotion.position.x - .5) * width;
    const lampDy = (keyMotion.position.y - .5) * height;
    keyLamp.style.transform = `translate3d(${lampDx}px, ${lampDy}px, 0) translate(-50%, -50%)`;
    const distance = Math.hypot(
      (keyMotion.position.x - keyMotion.target[0]) * width,
      (keyMotion.position.y - keyMotion.target[1]) * height
    );
    const clarity = Math.max(0, 1 - distance / (Math.min(width, height) * .64));
    keyWall.style.setProperty("--key-clarity", String(clarity));
    keyWall.dataset.clarity = String(Math.min(4, Math.floor(clarity * 5)));
    keyWall.style.setProperty("--lamp-glow", `${22 + clarity * 34}px`);
    keyLamp.classList.toggle("is-warm", clarity > .72);
    keyObjectsLayer.querySelectorAll(".a04-key-object").forEach((object) => {
      const x = Number(object.dataset.x);
      const y = Number(object.dataset.y);
      const depth = Number(object.dataset.depth);
      const factor = Number(object.dataset.factor);
      const sx = (keyMotion.position.x - x) * depth * factor * width;
      const sy = (keyMotion.position.y - y) * depth * factor * height;
      const shadow = object.querySelector(".a04-key-object__shadow");
      shadow.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) scale(${1 + clarity * .35}, ${1 + clarity * depth * .7})`;
      const band = Math.round(clarity * 4);
      if (object.dataset.band !== String(band)) {
        object.dataset.band = String(band);
        shadow.style.filter = `blur(${Math.max(1, 8 - band * 1.7)}px)`;
        shadow.style.opacity = String(.18 + band * .14);
      }
    });
    if (keyMotion.clueVisible) {
      const dx = (keyMotion.target[0] - keyMotion.position.x) * width;
      const dy = (keyMotion.target[1] - keyMotion.position.y) * height;
      keyClue.style.left = `${keyMotion.position.x * 100}%`;
      keyClue.style.top = `${keyMotion.position.y * 100}%`;
      keyClue.style.width = `${Math.hypot(dx, dy)}px`;
      keyClue.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    }
    if (distance <= 24) {
      if (reducedMotion) {
        completeKeyRound(keyMotion.key);
      } else {
        keyMotion.nearSince ??= timestamp;
        if (timestamp - keyMotion.nearSince >= 400) completeKeyRound(keyMotion.key);
      }
    } else {
      keyMotion.nearSince = null;
    }
  }

  function updateLabAnimation(timestamp) {
    if (currentDial && currentWave && !stationLocked) updateWave(timestamp);
  }

  function updateTubeAnimation(timestamp) {
    if (!tubes.length) return;
    tubes.forEach(({ button, orb, collection, index }) => {
      if (progressState.collections.has(collection.id) || reducedMotion) return;
      const phase = timestamp / 1000.4 + index * 1.13;
      const y = .5 + .34 * Math.sin(phase);
      const topOffset = (y - .5) * (button.clientHeight * .74);
      orb.style.transform = `translate3d(-50%, calc(-50% + ${topOffset}px), 0)`;
      if (tubeShakeUntil.has(collection.id) && timestamp >= tubeShakeUntil.get(collection.id)) {
        button.classList.remove("is-miss");
        tubeShakeUntil.delete(collection.id);
      }
    });
  }

  function animationFrame(timestamp) {
    rafId = 0;
    if (document.hidden || !gameStarted) return;
    if (activeStage === 1) updateKeyAnimation(timestamp);
    else if (activeStage === 2) updateLabAnimation(timestamp);
    else if (activeStage === 3) updateTubeAnimation(timestamp);
    startAnimation();
  }

  function startAnimation() {
    if (reducedMotion || document.hidden || !gameStarted || rafId) return;
    rafId = window.requestAnimationFrame(animationFrame);
  }

  function completeCurrentRound() {
    if (activeStage === 1) stageOneComplete();
    else if (activeStage === 2) {
      const project = projects.find((entry) => !progressState.projects.has(entry.id));
      if (project) onlineStation(project);
    } else if (activeStage === 3) {
      const index = currentCollectionIndex();
      if (index >= 0) tryCatchCollection(index);
    }
  }

  function skipStage(event) {
    event?.preventDefault();
    if (skipping || activeStage > 3) return;
    skipping = true;
    let complete = true;
    if (activeStage === 1) {
      for (const key of academicKeys) {
        if (progressState.keys.has(key.id)) continue;
        if (!collectKeyNormally(key)) {
          complete = false;
          setStatus(`Return to the Exam Hall to recover ${key.title}, then skip the stage again.`);
          break;
        }
        progressState.keys.add(key.id);
        saveProgress();
      }
    } else if (activeStage === 2) {
      for (const project of projects) {
        if (progressState.projects.has(project.id)) continue;
        if (!openProjectNormally(project) || !markProjectUsingExistingControl(project)) {
          complete = false;
          setStatus(`Return to the Research Laboratory to complete ${project.title}, then skip the stage again.`);
          break;
        }
        progressState.projects.add(project.id);
        researchDialog.close();
        saveProgress();
      }
    } else if (activeStage === 3) {
      for (const collection of collections) {
        if (progressState.collections.has(collection.id)) continue;
        if (!openCollectionNormally(collection)) {
          complete = false;
          setStatus(`Return to the Knowledge Library to open ${collection.title}, then skip the stage again.`);
          break;
        }
        const exploreButton = collectionDialog.querySelector("[data-collection-explore]");
        if (!exploreButton || exploreButton.disabled) {
          complete = false;
          break;
        }
        exploreButton.click();
        syncProgressFromPage();
        if (!foundCollectionsFromPage().has(collection.id)) {
          complete = false;
          break;
        }
        progressState.collections.add(collection.id);
        saveProgress();
      }
    }
    skipping = false;
    if (complete) {
      syncProgressFromPage();
      transitionTo(stageForProgress());
    }
  }

  function onResearchDialogClose() {
    if (skipping || !gameStarted || activeStage !== 2 || !currentProjectId) return;
    const projectId = currentProjectId;
    currentProjectId = null;
    if (progressState.projects.has(projectId)) {
      afterStageAction();
    } else {
      stationLocked = false;
      renderLabStage();
    }
  }

  function onCollectionDialogClose() {
    if (skipping || !gameStarted || activeStage !== 3 || !currentCollectionId) return;
    const collectionId = currentCollectionId;
    currentCollectionId = null;
    syncProgressFromPage();
    if (progressState.collections.has(collectionId)) {
      afterStageAction();
    } else {
      tubes.find((tube) => tube.collection.id === collectionId)?.button.classList.remove("is-caught");
      setStatus("Collection not marked explored yet. Catch its orb again to reopen the notebook.");
    }
  }

  function showGame() {
    if (gameStarted) return;
    gameStarted = true;
    gameLayer.hidden = false;
    syncProgressFromPage(true);
    activeStage = stageForProgress();
    updateStageView();
    startAnimation();
  }

  startButton.addEventListener("click", showGame);
  researchDialog.addEventListener("close", onResearchDialogClose);
  collectionDialog.addEventListener("close", onCollectionDialogClose);

  document.addEventListener("keydown", (event) => {
    if (!gameStarted || activeStage !== 3 || researchDialog.open || collectionDialog.open || completionDialog.open) return;
    const index = Number(event.key) - 1;
    if (index >= 0 && index < collections.length) {
      event.preventDefault();
      tryCatchCollection(index);
    }
  });

  const nativeProgressObserver = new MutationObserver(() => {
    const changed = syncProgressFromPage();
    if (!changed || !gameStarted || skipping) return;
    const nextStage = stageForProgress();
    if (nextStage > activeStage && !researchDialog.open && !collectionDialog.open) transitionTo(nextStage);
    else updateStageBar();
  });
  nativeProgressObserver.observe(stage, {
    attributes: true,
    attributeFilter: ["class"],
    childList: true,
    subtree: true
  });

  syncProgressFromPage();
  if (!stage.hidden) showGame();
}

document.addEventListener("DOMContentLoaded", initializeGames, { once: true });
