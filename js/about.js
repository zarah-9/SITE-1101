/* Studio circuit: three short games. Score is stored only in this browser. */

(function () {
  const STORAGE_KEY = "site1101-circuit-v1";
  const TARGET_NAME = ["Z", "A", "H", "R", "A"];
  const KEYS = [
    { id: "diamond", label: "Diamond" },
    { id: "circle", label: "Circle" },
    { id: "bar", label: "Bar" },
    { id: "square", label: "Square" },
  ];
  const SHELF = [
    { id: "project-1", title: "Project 1", file: "images/project-1.jpg" },
    { id: "hour-of-code", title: "Hour of Code", file: "images/hour-of-code.jpg" },
    { id: "robotics", title: "Robotics", file: "images/robotics.jpg" },
  ];

  const scoreNode = document.querySelector("#score");
  const scoreLive = document.querySelector("#score-live");
  const seal = document.querySelector("#seal");
  const resetButton = document.querySelector("#reset-circuit");
  const composeStick = document.querySelector("#compose-stick");
  const composeBank = document.querySelector("#compose-bank");
  const composeStatus = document.querySelector("#compose-status");
  const signalStatus = document.querySelector("#signal-status");
  const signalLive = document.querySelector("#signal-live");
  const signalProgress = document.querySelector("#signal-progress");
  const signalPlay = document.querySelector("#signal-play");
  const shelfList = document.querySelector("#shelf-list");
  const shelfCheck = document.querySelector("#shelf-check");
  const shelfStatus = document.querySelector("#shelf-status");
  const pips = {
    compose: document.querySelector("#pip-compose"),
    signal: document.querySelector("#pip-signal"),
    shelf: document.querySelector("#pip-shelf"),
  };

  if (!scoreNode || !composeBank || !signalPlay || !shelfList) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const keyButtons = Array.from(document.querySelectorAll(".key"));

  const freshState = () => ({ compose: false, signalRounds: 0, shelve: false });

  const loadState = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || typeof saved !== "object") return freshState();
      return {
        compose: Boolean(saved.compose),
        signalRounds: Math.min(3, Math.max(0, Number(saved.signalRounds) || 0)),
        shelve: Boolean(saved.shelve),
      };
    } catch (error) {
      return freshState();
    }
  };

  const shuffle = (items) => {
    const copy = items.slice();
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swap]] = [copy[swap], copy[index]];
    }
    return copy;
  };

  let state = loadState();
  let spelled = [];
  let letters = shuffle(TARGET_NAME.map((letter, index) => ({ letter, index, used: false })));
  let shelfOrder = state.shelve ? SHELF.slice() : unsolvedShelf();
  let pattern = [];
  let entry = [];
  let phase = "idle";
  let replay = false;
  let playToken = 0;
  let resetTimer = 0;

  function unsolvedShelf() {
    let order = shuffle(SHELF);
    const alreadySolved = order.every((item, index) => item.id === SHELF[index].id);
    if (alreadySolved) order = [order[1], order[0], order[2]];
    return order;
  }

  function score() {
    return (state.compose ? 30 : 0) + state.signalRounds * 15 + (state.shelve ? 25 : 0);
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* Private browsing can block storage. The score still works for this visit. */
    }
  }

  function announce(message) {
    if (scoreLive) scoreLive.textContent = message;
  }

  function paint() {
    const points = score();
    scoreNode.textContent = String(points);
    if (seal) seal.hidden = points !== 100;

    composeStatus.textContent = state.compose ? "Recorded · 30" : "Open · 30";
    signalStatus.textContent = state.signalRounds === 3
      ? "Recorded · 45"
      : `${state.signalRounds} of 3 · 45`;
    shelfStatus.textContent = state.shelve ? "Recorded · 25" : "Open · 25";

    pips.compose?.classList.toggle("is-done", state.compose);
    pips.signal?.classList.toggle("is-done", state.signalRounds === 3);
    pips.shelf?.classList.toggle("is-done", state.shelve);

    const signalLabel = document.querySelector("#signal-station-status");
    const composeLabel = document.querySelector("#compose-station-status");
    const shelfLabel = document.querySelector("#shelf-station-status");
    if (composeLabel) composeLabel.textContent = state.compose ? "Recorded" : "Not recorded";
    if (signalLabel) {
      signalLabel.textContent = state.signalRounds === 3
        ? "Recorded"
        : `${state.signalRounds} of 3 rounds recorded`;
    }
    if (shelfLabel) shelfLabel.textContent = state.shelve ? "Recorded" : "Not recorded";

    signalPlay.hidden = state.signalRounds === 3;
    signalPlay.textContent = state.signalRounds === 0 ? "Play the pattern" : "Play the next pattern";
    if (signalProgress) {
      signalProgress.textContent = state.signalRounds === 3
        ? "All three patterns are recorded."
        : `Next pattern length: ${state.signalRounds + 2}. Entered 0.`;
    }
  }

  function renderStick() {
    composeStick.replaceChildren();
    TARGET_NAME.forEach((letter, index) => {
      const cell = document.createElement("span");
      cell.className = "stick__cell";
      cell.textContent = spelled[index] || "";
      cell.setAttribute("aria-hidden", "true");
      composeStick.append(cell);
    });
  }

  function renderLetters() {
    renderStick();
    composeBank.replaceChildren();
    if (state.compose) return;

    letters.forEach((tile) => {
      if (tile.used) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "letter";
      button.textContent = tile.letter;
      button.setAttribute("aria-label", `Letter ${tile.letter}`);
      button.addEventListener("click", () => chooseLetter(tile, button));
      composeBank.append(button);
    });
  }

  function chooseLetter(tile, button) {
    if (state.compose) return;
    const expected = TARGET_NAME[spelled.length];
    if (tile.letter !== expected) {
      button.classList.add("is-wrong");
      window.setTimeout(() => button.classList.remove("is-wrong"), 450);
      announce(`${tile.letter} is not the next letter.`);
      return;
    }

    tile.used = true;
    spelled.push(tile.letter);
    if (spelled.length === TARGET_NAME.length) {
      state.compose = true;
      persist();
      announce(`Name set. Compose recorded. Score ${score()} out of 100.`);
    } else {
      announce(`Set so far: ${spelled.join(" ")}.`);
    }
    renderLetters();
    paint();
  }

  function wait(ms) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, ms);
    });
  }

  function setKeysDisabled(disabled) {
    keyButtons.forEach((button) => {
      button.disabled = disabled;
    });
  }

  async function playPattern() {
    const token = playToken + 1;
    playToken = token;
    phase = "playing";
    entry = [];
    setKeysDisabled(true);
    signalPlay.disabled = true;
    if (signalLive) signalLive.textContent = "Watch the pattern.";

    const lit = reducedMotion ? 280 : 560;
    const gap = reducedMotion ? 90 : 200;

    for (const id of pattern) {
      if (token !== playToken) return;
      const button = keyButtons.find((item) => item.dataset.key === id);
      const label = KEYS.find((item) => item.id === id)?.label || id;
      if (signalLive) signalLive.textContent = label;
      button?.classList.add("is-lit");
      await wait(lit);
      button?.classList.remove("is-lit");
      await wait(gap);
    }

    if (token !== playToken) return;
    phase = "input";
    setKeysDisabled(false);
    signalPlay.disabled = false;
    if (signalLive) signalLive.textContent = "Your turn.";
    if (signalProgress) {
      signalProgress.textContent = `Pattern length ${pattern.length}. Entered 0 of ${pattern.length}.`;
    }
  }

  function startSignal() {
    if (state.signalRounds >= 3 || phase === "playing") return;
    if (!replay) {
      pattern = Array.from({ length: state.signalRounds + 2 }, () => {
        return KEYS[Math.floor(Math.random() * KEYS.length)].id;
      });
    }
    replay = false;
    playPattern();
  }

  function pressKey(id, button) {
    if (phase !== "input") return;
    entry.push(id);
    const correct = entry[entry.length - 1] === pattern[entry.length - 1];
    if (!correct) {
      phase = "idle";
      setKeysDisabled(true);
      button.classList.add("is-wrong");
      window.setTimeout(() => button.classList.remove("is-wrong"), 450);
      if (signalProgress) {
        signalProgress.textContent = "That pattern did not match. Play it again.";
      }
      replay = true;
      signalPlay.textContent = "Play the pattern again";
      announce("That pattern did not match. Play it again.");
      return;
    }

    if (signalProgress) {
      signalProgress.textContent = `Pattern length ${pattern.length}. Entered ${entry.length} of ${pattern.length}.`;
    }

    if (entry.length < pattern.length) return;

    phase = "idle";
    setKeysDisabled(true);
    state.signalRounds += 1;
    persist();
    paint();
    announce(
      state.signalRounds === 3
        ? `Signal recorded. Score ${score()} out of 100.`
        : `Round ${state.signalRounds} recorded. Score ${score()} out of 100.`
    );
  }

  function renderShelf(focusId, direction) {
    shelfList.replaceChildren();
    shelfOrder.forEach((item, index) => {
      const row = document.createElement("li");
      row.className = "shelf__item";

      const text = document.createElement("div");
      const title = document.createElement("span");
      title.className = "shelf__title";
      title.textContent = item.title;
      const file = document.createElement("span");
      file.className = "shelf__file";
      file.textContent = item.file;
      text.append(title, file);

      const moves = document.createElement("div");
      moves.className = "shelf__moves";
      const up = document.createElement("button");
      const down = document.createElement("button");
      up.type = "button";
      down.type = "button";
      up.textContent = "Up";
      down.textContent = "Down";
      up.setAttribute("aria-label", `Move ${item.title} up`);
      down.setAttribute("aria-label", `Move ${item.title} down`);
      up.disabled = state.shelve || index === 0;
      down.disabled = state.shelve || index === shelfOrder.length - 1;
      up.addEventListener("click", () => moveShelf(index, -1));
      down.addEventListener("click", () => moveShelf(index, 1));
      moves.append(up, down);
      row.append(text, moves);
      shelfList.append(row);

      if (focusId === item.id) {
        const target = direction < 0 ? up : down;
        if (!target.disabled) target.focus();
        else if (!down.disabled) down.focus();
        else if (!up.disabled) up.focus();
      }
    });

    if (shelfCheck) {
      shelfCheck.disabled = state.shelve;
      shelfCheck.textContent = state.shelve ? "Shelf recorded" : "Check the shelf";
    }
  }

  function moveShelf(index, direction) {
    if (state.shelve) return;
    const next = index + direction;
    if (next < 0 || next >= shelfOrder.length) return;
    const [item] = shelfOrder.splice(index, 1);
    shelfOrder.splice(next, 0, item);
    renderShelf(item.id, direction);
    announce(`${item.title} moved ${direction < 0 ? "up" : "down"}.`);
  }

  function checkShelf() {
    if (state.shelve) return;
    const solved = shelfOrder.every((item, index) => item.id === SHELF[index].id);
    if (!solved) {
      announce("That order does not match the slip.");
      return;
    }
    state.shelve = true;
    persist();
    renderShelf();
    paint();
    announce(`Shelf recorded. Score ${score()} out of 100.`);
  }

  function resetCircuit() {
    playToken += 1;
    phase = "idle";
    spelled = [];
    letters = shuffle(TARGET_NAME.map((letter, index) => ({ letter, index, used: false })));
    state = freshState();
    shelfOrder = unsolvedShelf();
    pattern = [];
    entry = [];
    replay = false;
    setKeysDisabled(true);
    keyButtons.forEach((button) => button.classList.remove("is-lit", "is-wrong"));
    signalPlay.disabled = false;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      /* Ignore storage failures. */
    }
    renderLetters();
    renderShelf();
    paint();
    if (signalLive) signalLive.textContent = "";
    announce("Circuit reset. Score 0 out of 100.");
    if (resetButton) {
      resetButton.dataset.armed = "false";
      resetButton.textContent = "Reset the circuit";
    }
  }

  signalPlay.addEventListener("click", startSignal);
  keyButtons.forEach((button) => {
    button.addEventListener("click", () => pressKey(button.dataset.key, button));
  });
  shelfCheck?.addEventListener("click", checkShelf);
  resetButton?.addEventListener("click", () => {
    if (resetButton.dataset.armed !== "true") {
      resetButton.dataset.armed = "true";
      resetButton.textContent = "Confirm reset";
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        resetButton.dataset.armed = "false";
        resetButton.textContent = "Reset the circuit";
      }, 4000);
      return;
    }
    window.clearTimeout(resetTimer);
    resetCircuit();
  });

  setKeysDisabled(true);
  renderLetters();
  renderShelf();
  paint();
})();
