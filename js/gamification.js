(function () {
  const key = "curiosity-explorer-v1";
  const state = JSON.parse(localStorage.getItem(key) || '{"xp":0,"completed":[],"achievements":[]}');
  const levels = [
    [0, "Curious Beginner"], [100, "Explorer"], [250, "Investigator"],
    [450, "Innovator"], [700, "Master Explorer"]
  ];
  const missions = {
    "discover-home": [20, "First Steps"],
    "academic-profile": [40, "Curious Mind"],
    "mathematics": [50, "Mathematical Thinker"],
    "logic-gates": [30, "Technologist"],
    "hour-ai": [30, "Knowledge Seeker"],
    "robotics": [30, "Technologist"],
    "machine-learning": [60, "Research Explorer"],
    "tomorrow-scientists": [60, "Research Explorer"],
    "prague-conference": [40, "Knowledge Seeker"],
    "cambridge-programme": [60, "Curious Mind"],
    "research-proposal": [60, "Problem Solver"],
    "thinking-room": [50, "Problem Solver"],
    "buffon-needle": [50, "Problem Solver"],
    "monty-hall": [50, "Problem Solver"]
  };
  const save = () => localStorage.setItem(key, JSON.stringify(state));
  const levelIndex = () => { let i = 0; for (let n = 0; n < levels.length; n++) if (state.xp >= levels[n][0]) i = n; return i; };
  const render = () => {
    const level = levelIndex();
    const floor = levels[level][0];
    const ceiling = levels[level + 1]?.[0] || 900;
    const progress = level === levels.length - 1 ? 100 : Math.round((state.xp - floor) / (ceiling - floor) * 100);
    document.querySelectorAll("[data-xp]").forEach((el) => el.textContent = state.xp + " XP");
    document.querySelectorAll("[data-explorer-level]").forEach((el) => el.textContent = String(level + 1).padStart(2, "0"));
    document.querySelectorAll("[data-xp-bar]").forEach((el) => el.style.width = progress + "%");
  };
  document.querySelectorAll("[data-mission]").forEach((link) => {
    link.addEventListener("click", () => {
      const mission = link.dataset.mission;
      if (!missions[mission] || state.completed.includes(mission)) return;
      const [xp, achievement] = missions[mission];
      state.completed.push(mission);
      state.xp += xp;
      if (!state.achievements.includes(achievement)) state.achievements.push(achievement);
      save();
      render();
      const toast = document.createElement("div");
      toast.className = "xp-toast";
      toast.setAttribute("role", "status");
      toast.innerHTML = "<span>+" + xp + " XP</span><strong>" + achievement + " unlocked</strong>";
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3800);
    });
  });
  window.CuriosityExplorer = { state, missions, levels, levelIndex, render, save };
  render();
})();
