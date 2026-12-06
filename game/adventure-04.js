import { loadReturnSnapshot, preserveReturnSnapshot, registerReturnSnapshot } from "./js/storage.js";

const landing = document.querySelector("[data-quest-landing]");
const stage = document.querySelector("[data-quest-stage]");

if (landing && stage) {
  const startButton = document.querySelector("[data-quest-start]");
  const closeButton = stage.querySelector("[data-quest-close]");
  const map = stage.querySelector("[data-campus-map]");
  const objective = stage.querySelector("[data-quest-objective]");
  const roomLabel = stage.querySelector("[data-quest-room-label]");
  const inventoryCount = stage.querySelector("[data-quest-inventory-count]");
  const status = stage.querySelector("[data-quest-status]");
  const inventoryList = stage.querySelector("[data-quest-inventory]");
  const inventoryEmpty = stage.querySelector("[data-inventory-empty]");
  const keycardList = stage.querySelector("[data-quest-keycards]");
  const journalList = stage.querySelector("[data-quest-journal]");
  const journalEmpty = stage.querySelector("[data-journal-empty]");
  const researchChecklistPanel = stage.querySelector("[data-research-checklist-panel]");
  const researchChecklistCount = stage.querySelector("[data-research-checklist-count]");
  const researchChecklist = stage.querySelector("[data-research-checklist]");
  const collectionChecklistPanel = stage.querySelector("[data-collection-checklist-panel]");
  const collectionChecklistCount = stage.querySelector("[data-collection-checklist-count]");
  const collectionChecklist = stage.querySelector("[data-collection-checklist]");
  const researchDialog = document.querySelector("[data-research-dialog]");
  const researchDialogTitle = researchDialog.querySelector("[data-research-dialog-title]");
  const researchDialogDescription = researchDialog.querySelector("[data-research-dialog-description]");
  const researchDialogFeedback = researchDialog.querySelector("[data-research-dialog-feedback]");
  const researchDialogLink = researchDialog.querySelector("[data-research-project-link]");
  const collectionDialog = document.querySelector("[data-collection-dialog]");
  const collectionDialogTitle = collectionDialog.querySelector("[data-collection-dialog-title]");
  const collectionDialogDescription = collectionDialog.querySelector("[data-collection-dialog-description]");
  const collectionTopics = collectionDialog.querySelector("[data-collection-topics]");
  const collectionFeedback = collectionDialog.querySelector("[data-collection-feedback]");
  const collectionExploreButton = collectionDialog.querySelector("[data-collection-explore]");
  const completionDialog = document.querySelector("[data-quest-completion]");

  const keys = [
    { id: "sat", title: "SAT Key", detail: "SAT 1530", x: 3, y: 2 },
    { id: "mathematics", title: "Mathematics Key", detail: "Mathematics A* · Further Mathematics A*", x: 7, y: 2 },
    { id: "science", title: "Science Key", detail: "Chemistry A* · Physics A", x: 3, y: 5 },
    { id: "step", title: "STEP Key", detail: "STEP SS", x: 7, y: 5 },
    { id: "tmua", title: "TMUA Key", detail: "TMUA 9", x: 5, y: 3 },
    { id: "distinction", title: "Distinction Key", detail: "Music Diploma — Distinction · High School Diploma — Gold Medal", x: 5, y: 5 }
  ];

  const researchProjects = [
    {
      id: "tomorrow",
      title: "Tomorrow’s Scientists 2025",
      section: "tomorrow",
      description: "Explore the renewable-energy storage study, including its Kaggle dataset, Random Forest model and evaluation.",
      x: 3,
      y: 2
    },
    {
      id: "prague",
      title: "Prague Conference",
      section: "prague",
      description: "Review the International Conference on Engineering and Natural Sciences presentation and its renewable-energy research paper.",
      x: 7,
      y: 2
    },
    {
      id: "cambridge",
      title: "Cambridge Programme",
      section: "cambridge",
      description: "Explore the Advanced Research Programme in Computer Science and Artificial Intelligence.",
      x: 3,
      y: 5
    },
    {
      id: "proposal",
      title: "Research Proposal",
      section: "proposal",
      description: "Read the data-leakage proposal comparing model structures, leakage scenarios and diagnostic methods.",
      x: 7,
      y: 5
    }
  ];

  const collections = [
    {
      id: "number-theory",
      title: "Number Theory & Cryptography",
      description: "Topics I’ve explored: prime numbers, Fermat and Euler, modular arithmetic, and RSA.",
      topics: ["Fermat’s contributions to number theory", "Euler’s contributions", "Prime numbers", "Modular arithmetic", "RSA encryption", "Mathematical foundations of cryptography"],
      x: 3,
      y: 2
    },
    {
      id: "calculus",
      title: "Calculus & Optimization",
      description: "Things I’ve learned about: derivatives, gradients, optimisation, and local or global extrema.",
      topics: ["Derivatives and gradients", "Gradient-based optimisation", "Local and global extrema"],
      x: 7,
      y: 2
    },
    {
      id: "artificial-intelligence",
      title: "Artificial Intelligence",
      description: "AI ideas I’m curious about: neural networks, transformers, and residual connections.",
      topics: ["Neural networks", "Transformers", "Residual connections"],
      x: 4,
      y: 3
    },
    {
      id: "computer-vision",
      title: "Computer Vision & Learning Models",
      description: "Computer-vision topics I’m curious about: CNNs, rotational CNNs, and machine-learning models.",
      topics: ["Convolutional neural networks (CNNs)", "Rotational CNNs", "Machine-learning models"],
      x: 7,
      y: 4
    },
    {
      id: "asking-why",
      title: "The Art of Asking Why",
      description: "How I like to learn: ask questions, examine assumptions, follow evidence, and reflect on uncertainty.",
      topics: ["Ask a focused question", "Examine assumptions", "Follow evidence", "Reflect on uncertainty and limitations"],
      x: 5,
      y: 6
    }
  ];

  const rooms = [
    {
      id: "exam",
      title: "Exam Hall",
      doors: [{ x: 9, y: 4, to: "lab", label: "Research Laboratory" }]
    },
    {
      id: "lab",
      title: "Research Laboratory",
      description: "The Research Laboratory shows formal research projects.",
      doors: [
        { x: 1, y: 4, to: "exam", label: "Exam Hall" },
        { x: 5, y: 7, to: "library", label: "Knowledge Library" }
      ]
    },
    {
      id: "library",
      title: "Knowledge Library",
      doors: [
        { x: 5, y: 1, to: "lab", label: "Research Laboratory" },
        { x: 1, y: 4, to: "archive", label: "Final Archive" }
      ]
    },
    {
      id: "archive",
      title: "Final Archive",
      doors: [{ x: 9, y: 4, to: "library", label: "Knowledge Library" }]
    }
  ];

  const keycards = [
    { id: "academic", title: "Academic Keycard" },
    { id: "research", title: "Research Keycard" },
    { id: "knowledge", title: "Knowledge Keycard" }
  ];
  const persistedProgressKey = "curiosity-adventure-progress-v1-04";
  const pageParams = new URLSearchParams(window.location.search);
  const navigationEntry = performance.getEntriesByType("navigation")[0];
  const freshStart = pageParams.get("restart") === "1" || navigationEntry?.type === "reload";

  function loadPersistedProgress() {
    if (pageParams.get("restart") === "1") return null;
    let serialized;
    try {
      serialized = localStorage.getItem(persistedProgressKey);
    } catch (error) {
      console.error("Could not load saved Adventure 04 progress.", error);
      return null;
    }
    if (!serialized) return null;

    let envelope;
    try {
      envelope = JSON.parse(serialized);
    } catch (error) {
      console.error("Adventure 04 saved progress was invalid JSON.", error);
      return null;
    }
    if (envelope?.version !== 1 || envelope.adventureId !== "04" || !envelope.snapshot || typeof envelope.snapshot !== "object") {
      console.error("Adventure 04 saved progress had an invalid shape.");
      return null;
    }
    return envelope.snapshot;
  }

  const returnSnapshot = freshStart ? null : loadPersistedProgress() || loadReturnSnapshot("04");
  if (pageParams.get("resume") === "04") {
    pageParams.delete("resume");
    const query = pageParams.toString();
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
    );
  }
  const savedState = returnSnapshot?.state;
  const savedCollectedKeys = new Set(
    Array.isArray(savedState?.collectedKeys)
      ? savedState.collectedKeys.filter((id) => keys.some((key) => key.id === id))
      : []
  );
  const savedExploredResearch = new Set(
    Array.isArray(savedState?.exploredResearch)
      ? savedState.exploredResearch.filter((id) => researchProjects.some((project) => project.id === id))
      : []
  );
  const savedExploredCollections = new Set(
    Array.isArray(savedState?.exploredCollections)
      ? savedState.exploredCollections.filter((id) => collections.some((collection) => collection.id === id))
      : []
  );
  const keycardState = new Set();
  const unlockedRooms = new Set(["exam"]);
  if (savedCollectedKeys.size === keys.length) {
    keycardState.add("academic");
    unlockedRooms.add("lab");
    if (researchProjects.every((project) => savedExploredResearch.has(project.id))) {
      keycardState.add("research");
      unlockedRooms.add("library");
      if (collections.every((collection) => savedExploredCollections.has(collection.id))) {
        keycardState.add("knowledge");
        unlockedRooms.add("archive");
      }
    }
  }
  const savedRoom = rooms.some((room) => room.id === savedState?.room) ? savedState.room : "exam";
  const resumedRoom = unlockedRooms.has(savedRoom) ? savedRoom : "exam";
  const state = {
    room: resumedRoom,
    x: resumedRoom === savedRoom && Number.isInteger(savedState?.x) ? savedState.x : 2,
    y: resumedRoom === savedRoom && Number.isInteger(savedState?.y) ? savedState.y : 3,
    collectedKeys: savedCollectedKeys,
    exploredResearch: savedExploredResearch,
    exploredCollections: savedExploredCollections,
    journal: Array.isArray(savedState?.journal) ? savedState.journal.filter((entry) => typeof entry === "string") : [],
    keycards: keycardState,
    unlockedRooms,
    lastResearchProject: researchProjects.some((project) => project.id === savedState?.lastResearchProject)
      ? savedState.lastResearchProject
      : null,
    complete: keycardState.size === keycards.length
  };
  const roomElements = new Map();
  let activeCollectionId = null;

  function getProgressSnapshot() {
    return {
      state: {
        room: state.room,
        x: state.x,
        y: state.y,
        collectedKeys: [...state.collectedKeys],
        exploredResearch: [...state.exploredResearch],
        exploredCollections: [...state.exploredCollections],
        journal: state.journal,
        lastResearchProject: state.lastResearchProject,
        complete: state.complete
      }
    };
  }

  function saveProgress() {
    const snapshot = getProgressSnapshot();
    preserveReturnSnapshot("04", snapshot);
    try {
      localStorage.setItem(persistedProgressKey, JSON.stringify({
        version: 1,
        adventureId: "04",
        snapshot
      }));
    } catch (error) {
      console.error("Could not save Adventure 04 progress.", error);
    }
  }

  const player = document.createElement("div");
  player.className = "quest-player";
  player.setAttribute("aria-label", "Investigator");
  player.textContent = "Z";
  player.setAttribute("role", "img");

  function setStatus(message) {
    status.textContent = message;
  }

  function roomTitle(id) {
    return rooms.find((room) => room.id === id)?.title || id;
  }

  function isAdjacent(x, y) {
    return Math.abs(state.x - x) + Math.abs(state.y - y) <= 1;
  }

  function isInterior(x, y) {
    return x > 1 && x < 9 && y > 1 && y < 7;
  }

  function placeOnGrid(element, x, y) {
    element.style.gridColumn = String(x);
    element.style.gridRow = String(y);
  }

  function createObject(roomId, { id, title, x, y, glyph, kind }) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `quest-object quest-object--${kind || "item"}`;
    button.dataset.objectId = id;
    button.dataset.roomId = roomId;
    button.setAttribute("aria-label", title);
    button.title = title;
    button.textContent = glyph;
    placeOnGrid(button, x, y);
    return button;
  }

  function buildRoom(room) {
    const card = document.createElement("section");
    card.className = "quest-room";
    card.dataset.roomId = room.id;
    card.setAttribute("aria-label", room.title);

    const title = document.createElement("div");
    title.className = "quest-room__title";
    title.innerHTML = `<span>${room.title}</span><span data-room-state></span>`;

    const description = room.description ? document.createElement("p") : null;
    if (description) {
      description.className = "quest-room__description";
      description.textContent = room.description;
    }

    const grid = document.createElement("div");
    grid.className = "quest-room__grid";
    grid.setAttribute("role", "grid");
    grid.setAttribute("aria-label", `${room.title} floor tiles`);

    for (let y = 1; y <= 7; y += 1) {
      for (let x = 1; x <= 9; x += 1) {
        const door = room.doors.find((item) => item.x === x && item.y === y);
        if (door) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "quest-door";
          button.dataset.doorTo = door.to;
          button.dataset.roomId = room.id;
          button.dataset.x = String(x);
          button.dataset.y = String(y);
          button.setAttribute("aria-label", `Door to ${door.label}`);
          button.textContent = "DOOR";
          placeOnGrid(button, x, y);
          grid.append(button);
        } else if (x === 1 || x === 9 || y === 1 || y === 7) {
          const wall = document.createElement("span");
          wall.className = "quest-wall";
          wall.setAttribute("aria-hidden", "true");
          placeOnGrid(wall, x, y);
          grid.append(wall);
        } else {
          const tile = document.createElement("button");
          tile.type = "button";
          tile.className = "quest-tile";
          tile.dataset.tile = "";
          tile.dataset.roomId = room.id;
          tile.dataset.x = String(x);
          tile.dataset.y = String(y);
          tile.setAttribute("aria-label", `Move to ${room.title} floor tile ${x}, ${y}`);
          grid.append(tile);
        }
      }
    }

    if (room.id === "exam") {
      keys.forEach((key) => grid.append(createObject(room.id, {
        id: `key-${key.id}`,
        title: `${key.title} — ${key.detail}`,
        x: key.x,
        y: key.y,
        glyph: "✦"
      })));
    }
    if (room.id === "lab") {
      researchProjects.forEach((project, index) => grid.append(createObject(room.id, {
        id: `research-${project.id}`,
        title: project.title,
        x: project.x,
        y: project.y,
        glyph: String(index + 1),
        kind: "research"
      })));
    }
    if (room.id === "library") {
      collections.forEach((collection, index) => grid.append(createObject(room.id, {
        id: `collection-${collection.id}`,
        title: collection.title,
        x: collection.x,
        y: collection.y,
        glyph: String(index + 1),
        kind: "collection"
      })));
    }
    card.append(title);
    if (description) card.append(description);
    card.append(grid);
    map.append(card);
    roomElements.set(room.id, { card, title, grid });
  }

  ["exam", "lab", "library", "archive"].forEach((id) => {
    buildRoom(rooms.find((room) => room.id === id));
  });
  roomElements.get(state.room).grid.append(player);

  function renderInventory() {
    inventoryList.replaceChildren();
    keys.filter((key) => state.collectedKeys.has(key.id)).forEach((key) => {
      const item = document.createElement("li");
      item.classList.add("is-found");
      item.textContent = `✓ ${key.title} — ${key.detail}`;
      inventoryList.append(item);
    });
    inventoryEmpty.hidden = state.collectedKeys.size > 0;

    keycardList.replaceChildren();
    keycards.forEach((card) => {
      const item = document.createElement("li");
      const found = state.keycards.has(card.id);
      item.classList.toggle("is-found", found);
      item.textContent = `${found ? "✓ " : "○ "}${card.title}`;
      keycardList.append(item);
    });

    inventoryCount.textContent = `${state.collectedKeys.size} / ${keys.length} academic keys`;
  }

  function renderJournal() {
    journalList.replaceChildren();
    state.journal.forEach((entry) => {
      const item = document.createElement("li");
      item.textContent = entry;
      journalList.append(item);
    });
    journalEmpty.hidden = state.journal.length > 0;
  }

  function researchHref(project) {
    return `research.html?return=04&resume=04#${project.section}`;
  }

  function renderResearchChecklist() {
    researchProjects.forEach((project) => {
      let item = researchChecklist.querySelector(`[data-checklist-project="${project.id}"]`);
      let link = item?.querySelector("a");
      if (!item || !link) {
        item = document.createElement("li");
        item.dataset.checklistProject = project.id;
        link = document.createElement("a");
        link.href = researchHref(project);
        link.dataset.researchProjectLink = project.id;
        item.append(link);
        researchChecklist.append(item);
      }
      const explored = state.exploredResearch.has(project.id);
      item.classList.toggle("is-found", explored);
      link.textContent = `${explored ? "✓" : "○"} ${project.title}`;
    });
    researchChecklistCount.textContent = `${state.exploredResearch.size} / ${researchProjects.length} sections explored`;
  }

  function renderCollectionChecklist() {
    collectionChecklist.replaceChildren();
    collections.forEach((collection) => {
      const item = document.createElement("li");
      const explored = state.exploredCollections.has(collection.id);
      item.classList.toggle("is-found", explored);
      item.textContent = `${explored ? "✓" : "○"} ${collection.title}`;
      collectionChecklist.append(item);
    });
    collectionChecklistCount.textContent = `${state.exploredCollections.size} / ${collections.length} collections explored`;
  }

  function updateObjective() {
    if (state.collectedKeys.size < keys.length) {
      objective.textContent = "Collect all six academic keys in the Exam Hall.";
    } else if (state.exploredResearch.size < researchProjects.length) {
      objective.textContent = `Explore all four Research Laboratory sections (${state.exploredResearch.size}/${researchProjects.length}).`;
    } else if (state.exploredCollections.size < collections.length) {
      objective.textContent = `Explore all five Knowledge Library collections (${state.exploredCollections.size}/${collections.length}).`;
    } else if (!state.complete) {
      objective.textContent = "All three keycards are ready. Enter the Final Archive.";
    } else {
      objective.textContent = "Identity recovered. Explore the real portfolio or replay the adventure.";
    }
    roomLabel.textContent = roomTitle(state.room);
  }

  function renderRooms() {
    rooms.forEach((room) => {
      const elements = roomElements.get(room.id);
      const isCurrent = room.id === state.room;
      const isUnlocked = state.unlockedRooms.has(room.id);
      elements.card.classList.toggle("is-current", isCurrent);
      elements.card.classList.toggle("is-locked", !isUnlocked);
      elements.card.classList.toggle("is-inactive", !isCurrent);
      elements.card.setAttribute("aria-current", isCurrent ? "location" : "false");
      elements.title.querySelector("[data-room-state]").textContent =
        isCurrent ? "CURRENT" : isUnlocked ? "OPEN" : "LOCKED";
      elements.grid.querySelectorAll("[data-tile]").forEach((tile) => {
        tile.disabled = !isCurrent;
      });
      elements.grid.querySelectorAll("[data-object-id]").forEach((object) => {
        object.disabled = !isCurrent || !isUnlocked;
      });
      if (room.id === "exam") {
        keys.forEach((key) => {
          if (!state.collectedKeys.has(key.id)) return;
          const object = elements.grid.querySelector(`[data-object-id="key-${key.id}"]`);
          if (object && !object.classList.contains("is-collecting")) object.remove();
        });
      }
      elements.grid.querySelectorAll("[data-door-to]").forEach((door) => {
        const open = state.unlockedRooms.has(door.dataset.doorTo);
        door.classList.toggle("is-open", open);
        door.setAttribute("aria-label", `${open ? "Open" : "Locked"} door to ${roomTitle(door.dataset.doorTo)}`);
      });
      if (room.id === "lab") {
        researchProjects.forEach((project, index) => {
          const object = elements.grid.querySelector(`[data-object-id="research-${project.id}"]`);
          const explored = state.exploredResearch.has(project.id);
          object.classList.toggle("is-explored", explored);
          object.textContent = explored ? "✓" : String(index + 1);
        });
      }
      if (room.id === "library") {
        collections.forEach((collection, index) => {
          const object = elements.grid.querySelector(`[data-object-id="collection-${collection.id}"]`);
          const explored = state.exploredCollections.has(collection.id);
          object.classList.toggle("is-explored", explored);
          object.textContent = explored ? "✓" : String(index + 1);
        });
      }
    });
    researchChecklistPanel.hidden = state.room !== "lab";
    collectionChecklistPanel.hidden = state.room !== "library";
    placeOnGrid(player, state.x, state.y);
    updateObjective();
    saveProgress();
  }

  function addJournalEntry(entry) {
    if (state.journal.includes(entry)) return;
    state.journal.push(entry);
    renderJournal();
  }

  function collectKey(key) {
    if (state.collectedKeys.has(key.id)) return;
    state.collectedKeys.add(key.id);
    const object = map.querySelector(`[data-object-id="key-${key.id}"]`);
    object?.classList.add("is-collecting");
    if (object) {
      object.disabled = true;
      window.setTimeout(() => object.remove(), 260);
    }
    if (state.collectedKeys.size === keys.length) {
      state.keycards.add("academic");
      state.unlockedRooms.add("lab");
      setStatus("All six academic keys recovered. The Academic Keycard is yours; the Research Laboratory door is open.");
    } else {
      setStatus(`${key.title} collected: ${key.detail}`);
    }
    renderInventory();
    renderRooms();
  }

  function collectNearbyKeys() {
    if (state.room !== "exam") return;
    keys.filter((key) =>
      !state.collectedKeys.has(key.id) && isAdjacent(key.x, key.y)
    ).forEach(collectKey);
  }

  function markResearchExplored(projectId) {
    const project = researchProjects.find((item) => item.id === projectId);
    if (!project) return;
    state.lastResearchProject = project.id;
    if (!state.exploredResearch.has(project.id)) {
      state.exploredResearch.add(project.id);
      addJournalEntry(`Research Experience: ${project.title}. ${project.description}`);
    }
    if (state.exploredResearch.size === researchProjects.length) {
      state.keycards.add("research");
      state.unlockedRooms.add("library");
      addJournalEntry("Research Keycard awarded. The Knowledge Library is open.");
      setStatus("All four Research Experience sections are checked. The Knowledge Library is open.");
    } else {
      setStatus(`${project.title} opened. Checklist: ${state.exploredResearch.size}/${researchProjects.length} sections explored.`);
    }
    renderInventory();
    renderResearchChecklist();
    renderRooms();
  }

  function openResearchProject(project) {
    researchDialogTitle.textContent = project.title;
    researchDialogDescription.textContent = project.description;
    researchDialogFeedback.textContent = state.exploredResearch.has(project.id)
      ? "This section is already checked. You can reopen it at any time."
      : "Open the matching portfolio section to add this project to your checklist.";
    researchDialogLink.href = researchHref(project);
    researchDialogLink.dataset.researchProjectLink = project.id;
    researchDialogLink.textContent = `Open ${project.title} in Research & Experience ↗`;
    if (!researchDialog.open) researchDialog.showModal();
  }

  function discoverCollection(collectionId) {
    const collection = collections.find((item) => item.id === collectionId);
    if (!collection || state.exploredCollections.has(collection.id)) return;
    state.exploredCollections.add(collection.id);
    addJournalEntry(`${collection.title}: ${collection.topics.join("; ")}.`);
    if (state.exploredCollections.size === collections.length) {
      state.keycards.add("knowledge");
      state.unlockedRooms.add("archive");
      state.complete = state.keycards.size === keycards.length;
      addJournalEntry("Knowledge Keycard awarded. The Final Archive is open.");
      setStatus("All three keycards are earned. The Final Archive door is open.");
    } else {
      setStatus(`${collection.title} added to the Research Journal (${state.exploredCollections.size}/${collections.length}).`);
    }
    renderCollectionChecklist();
    renderInventory();
    renderRooms();
    if (state.complete) {
      window.setTimeout(() => {
        if (!completionDialog.open) completionDialog.showModal();
      }, 260);
    }
  }

  function openCollection(collection) {
    activeCollectionId = collection.id;
    collectionDialogTitle.textContent = collection.title;
    collectionDialogDescription.textContent = collection.description;
    collectionTopics.replaceChildren();
    collection.topics.forEach((topic) => {
      const item = document.createElement("li");
      item.textContent = topic;
      collectionTopics.append(item);
    });
    const explored = state.exploredCollections.has(collection.id);
    collectionFeedback.textContent = explored
      ? "This notebook collection is already checked in your Research Journal."
      : "Read through these notes, then add the collection to your checklist.";
    collectionExploreButton.disabled = explored;
    collectionExploreButton.textContent = explored ? "Collection explored" : "Mark collection explored";
    if (!collectionDialog.open) collectionDialog.showModal();
  }

  function interactWithObject(objectId, x, y) {
    if (state.room !== "exam" && !state.unlockedRooms.has(state.room)) return;
    if (!isAdjacent(x, y)) {
      setStatus("Move next to that object, then press E or click it to interact.");
      return;
    }
    if (objectId.startsWith("key-")) {
      const key = keys.find((item) => `key-${item.id}` === objectId);
      if (key) collectKey(key);
    } else if (objectId.startsWith("research-")) {
      const project = researchProjects.find((item) => `research-${item.id}` === objectId);
      if (project) openResearchProject(project);
    } else if (objectId.startsWith("collection-")) {
      const collection = collections.find((item) => `collection-${item.id}` === objectId);
      if (collection) openCollection(collection);
    }
  }

  function movePlayer(x, y) {
    if (!isInterior(x, y)) return;
    state.x = x;
    state.y = y;
    renderRooms();
    collectNearbyKeys();
    const nearby = getNearbyObject();
    if (nearby) {
      setStatus(`Nearby: ${nearby.title}. Press E or click it to interact.`);
    }
  }

  function getNearbyObject() {
    const candidates = [];
    if (state.room === "exam") {
      keys.filter((key) => !state.collectedKeys.has(key.id))
        .forEach((key) => candidates.push({ id: `key-${key.id}`, title: key.title, x: key.x, y: key.y }));
    }
    if (state.room === "lab") {
      researchProjects.forEach((project) => candidates.push({
        id: `research-${project.id}`,
        title: project.title,
        x: project.x,
        y: project.y
      }));
    }
    if (state.room === "library") {
      collections.forEach((collection) => candidates.push({
        id: `collection-${collection.id}`,
        title: collection.title,
        x: collection.x,
        y: collection.y
      }));
    }
    return candidates.find((item) => isAdjacent(item.x, item.y));
  }

  function interactNearby() {
    if (researchDialog.open || collectionDialog.open || completionDialog.open) return;
    const object = getNearbyObject();
    if (object) {
      interactWithObject(object.id, object.x, object.y);
      return;
    }
    const door = [...roomElements.get(state.room).grid.querySelectorAll("[data-door-to]")]
      .find((item) => isAdjacent(Number(item.dataset.x), Number(item.dataset.y)));
    if (door) {
      enterRoom(door.dataset.doorTo, state.room);
      return;
    }
    setStatus("Move next to a key, research project, collection or door to interact.");
  }

  function enterRoom(destination, fromRoom) {
    if (!state.unlockedRooms.has(destination)) {
      const requirement = {
        lab: "Collect all six academic keys to earn the Academic Keycard.",
        library: "Explore all four Research Laboratory sections to earn the Research Keycard.",
        archive: "Explore all five Knowledge Library collections to earn the Knowledge Keycard."
      }[destination];
      setStatus(requirement || "That room is locked.");
      return;
    }
    const entries = {
      "exam:lab": [2, 4],
      "lab:exam": [8, 4],
      "lab:library": [5, 2],
      "library:lab": [5, 6],
      "library:archive": [8, 4],
      "archive:library": [2, 4]
    };
    const [x, y] = entries[`${fromRoom}:${destination}`] || [4, 4];
    roomElements.get(fromRoom).grid.removeChild(player);
    state.room = destination;
    state.x = x;
    state.y = y;
    roomElements.get(destination).grid.append(player);
    renderRooms();
    setStatus(destination === "archive"
      ? "All three keycards open the Final Archive. Your recovered records are ready."
      : `Entered ${roomTitle(destination)}. Explore the room and interact with its objects.`);
  }

  map.addEventListener("click", (event) => {
    const tile = event.target.closest("[data-tile]");
    if (tile && tile.dataset.roomId === state.room) {
      movePlayer(Number(tile.dataset.x), Number(tile.dataset.y));
      return;
    }
    const object = event.target.closest("[data-object-id]");
    if (object && object.dataset.roomId === state.room && !object.disabled) {
      interactWithObject(object.dataset.objectId, Number(object.style.gridColumn), Number(object.style.gridRow));
      return;
    }
    const door = event.target.closest("[data-door-to]");
    if (!door || door.dataset.roomId !== state.room) return;
    const x = Number(door.dataset.x);
    const y = Number(door.dataset.y);
    if (!isAdjacent(x, y)) {
      setStatus(`Move next to the door to ${door.dataset.doorTo === "lab" ? "enter the Research Laboratory" : `enter ${roomTitle(door.dataset.doorTo)}`}.`);
      return;
    }
    enterRoom(door.dataset.doorTo, state.room);
  });

  stage.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => {
      const offsets = {
        up: [0, -1],
        right: [1, 0],
        down: [0, 1],
        left: [-1, 0]
      };
      const [dx, dy] = offsets[button.dataset.step];
      movePlayer(state.x + dx, state.y + dy);
    });
  });

  window.addEventListener("keydown", (event) => {
    if (stage.hidden || researchDialog.open || collectionDialog.open || completionDialog.open) return;
    const key = event.key.toLowerCase();
    const movement = {
      arrowup: [0, -1], w: [0, -1],
      arrowright: [1, 0], d: [1, 0],
      arrowdown: [0, 1], s: [0, 1],
      arrowleft: [-1, 0], a: [-1, 0]
    }[key];
    if (movement) {
      event.preventDefault();
      movePlayer(state.x + movement[0], state.y + movement[1]);
    } else if (key === "e") {
      event.preventDefault();
      interactNearby();
    }
  });

  startButton.addEventListener("click", () => {
    landing.hidden = true;
    stage.hidden = false;
    stage.scrollIntoView({ block: "start", behavior: "smooth" });
    const lastProject = researchProjects.find((project) => project.id === state.lastResearchProject);
    setStatus(returnSnapshot
      ? lastProject
        ? `${lastProject.title} is checked. Your checklist and room progress are saved.`
        : "Welcome back. Your investigation resumes where you left it."
      : "Move around the Exam Hall. Approach a key and press E to collect it.");
    if (state.complete && !completionDialog.open) completionDialog.showModal();
  });

  closeButton.addEventListener("click", () => {
    stage.hidden = true;
    landing.hidden = false;
    landing.scrollIntoView({ block: "start", behavior: "smooth" });
  });

  renderInventory();
  renderJournal();
  renderResearchChecklist();
  renderCollectionChecklist();
  renderRooms();
  collectionExploreButton.addEventListener("click", () => {
    if (!activeCollectionId) return;
    discoverCollection(activeCollectionId);
    collectionDialog.close();
  });
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element
      ? event.target.closest("[data-research-project-link]")
      : null;
    if (link) markResearchExplored(link.dataset.researchProjectLink);
  }, true);
  registerReturnSnapshot("04", getProgressSnapshot);
  window.addEventListener("pagehide", saveProgress);
  if (new URLSearchParams(window.location.search).get("adventure") === "04") {
    startButton.click();
  }
}
