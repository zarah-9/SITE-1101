import { loadState, saveState } from "./js/storage.js";
import { Player } from "./js/player.js";
import { Camera } from "./js/camera.js";
import { createCitadelMissions } from "./adventure-04-missions.js";

const landing = document.querySelector("[data-citadel-landing]");
const stage = document.querySelector("[data-citadel-stage]");

if (landing && stage) {
  const launchButton = document.querySelector("[data-citadel-launch]");
  const landingLock = document.querySelector("[data-citadel-lock]");
  const lockPanel = stage.querySelector("[data-citadel-lock-panel]");
  const closeButton = stage.querySelector("[data-citadel-close]");
  const returnButton = stage.querySelector("[data-citadel-return]");
  const viewport = stage.querySelector("[data-citadel-viewport]");
  const world = stage.querySelector("[data-citadel-world]");
  const zonesRoot = stage.querySelector("[data-citadel-zones]");
  const character = stage.querySelector("[data-citadel-player]");
  const interaction = stage.querySelector("[data-citadel-interaction]");
  const prompt = stage.querySelector("[data-citadel-prompt]");
  const status = stage.querySelector("[data-citadel-status]");
  const notification = stage.querySelector("[data-citadel-notification]");
  const coinCounter = stage.querySelector("[data-citadel-coins]");
  const sealCounter = stage.querySelector("[data-citadel-seals]");
  const scrollCounter = stage.querySelector("[data-citadel-scrolls]");
  const achievementCounter = stage.querySelector("[data-citadel-achievements]");
  const regionCounter = stage.querySelector("[data-citadel-region]");
  const questCounter = stage.querySelector("[data-citadel-quest]");
  const npcDialog = stage.querySelector("[data-citadel-npc-dialog]");
  const npcRegion = stage.querySelector("[data-citadel-npc-region]");
  const npcTitle = stage.querySelector("[data-citadel-npc-title]");
  const npcDialogue = stage.querySelector("[data-citadel-npc-dialogue]");
  const npcMission = stage.querySelector("[data-citadel-npc-mission]");
  const npcChallengeButton = stage.querySelector("[data-citadel-npc-challenge]");
  const challengeDialog = stage.querySelector("[data-citadel-challenge-dialog]");
  const challengeRegion = stage.querySelector("[data-citadel-challenge-region]");
  const challengeTitle = stage.querySelector("[data-citadel-challenge-title]");
  const challengeQuestion = stage.querySelector("[data-citadel-challenge-question]");
  const answerList = stage.querySelector("[data-citadel-answers]");
  const challengeContent = stage.querySelector("[data-citadel-minigame-content]");
  const challengeResult = stage.querySelector("[data-citadel-challenge-result]");
  const npcLink = stage.querySelector("[data-citadel-npc-link]");
  const infoDialog = stage.querySelector("[data-citadel-info-dialog]");
  const infoRegion = stage.querySelector("[data-citadel-info-region]");
  const infoTitle = stage.querySelector("[data-citadel-info-title]");
  const infoTabs = stage.querySelector("[data-citadel-info-tabs]");
  const infoLink = stage.querySelector("[data-citadel-info-link]");
  const infoFrame = stage.querySelector("[data-citadel-info-frame]");
  const bossStation = stage.querySelector("[data-citadel-boss-station]");
  const bossDoor = stage.querySelector("[data-citadel-observatory-door]");
  const bossDoorLabel = stage.querySelector("[data-citadel-observatory-label]");
  const bossDialog = stage.querySelector("[data-citadel-boss-dialog]");
  const bossProgress = stage.querySelector("[data-citadel-boss-progress]");
  const bossQuestion = stage.querySelector("[data-citadel-boss-question]");
  const bossAnswers = stage.querySelector("[data-citadel-boss-answers]");
  const bossResult = stage.querySelector("[data-citadel-boss-result]");
  const pauseDialog = stage.querySelector("[data-citadel-pause]");
  const endingDialog = stage.querySelector("[data-citadel-ending]");
  const mapDialog = stage.querySelector("[data-citadel-map-dialog]");
  const mapCards = stage.querySelector("[data-citadel-map-cards]");
  const mapResult = stage.querySelector("[data-citadel-map-result]");
  const journalDialog = stage.querySelector("[data-citadel-journal-dialog]");
  const journalContent = stage.querySelector("[data-citadel-journal-content]");
  const touchInteract = stage.querySelector("[data-citadel-interact]");
  const mapButton = stage.querySelector("[data-citadel-map-open]");
  const journalButton = stage.querySelector("[data-citadel-journal-open]");
  const keys = new Set();
  const state = loadState();
  if (!Array.isArray(state.achievements)) state.achievements = [];
  const ZONE_WIDTH = 1280;
  const ZONE_COUNT = 8;
  const WORLD_WIDTH = 11200;
  const COINS_PER_REGION = 3;
  const SCROLLS_PER_REGION = 2;
  const TOTAL_COINS = ZONE_COUNT * COINS_PER_REGION;
  const TOTAL_SCROLLS = ZONE_COUNT * SCROLLS_PER_REGION;
  const SCENES = ["archives", "kingdom", "vault", "expedition", "distinctions", "scholar", "mathematical", "ascent"];
  const MODALS = [npcDialog, challengeDialog, infoDialog, bossDialog, pauseDialog, endingDialog, mapDialog, journalDialog];
  const regions = [
    {
      id: "memory-archives",
      title: "THE MEMORY ARCHIVES",
      tagline: "A quiet hall of stories, study and ambition.",
      npc: "The Archivist",
      gameType: "Memory matching",
      linkLabel: "VIEW FULL ABOUT ME",
      portfolioHref: "about.html",
      scrollFacts: ["Computer Science student interested in mathematics and AI.", "The academic profile lists a 1530 SAT score."],
      dialogue: "Welcome to the Memory Archives. Zahra studies Computer Science and is especially interested in mathematics, artificial intelligence and machine-learning research.",
      mission: "Find the academic achievement that anchors this profile.",
      challenge: {
        question: "What SAT score is listed in the academic profile?",
        answers: ["1530", "1500", "1570"],
        correct: 0,
        explanation: "The About page lists an SAT score of 1530."
      },
      sources: [{ label: "About Me", href: "about.html" }]
    },
    {
      id: "inventors-kingdom",
      title: "THE INVENTOR'S KINGDOM",
      tagline: "Circuits, classrooms and sensor-guided robots.",
      npc: "The Maker",
      gameType: "Collect, match & repair inventions",
      linkLabel: "EXPLORE ALL PROJECTS",
      portfolioHref: "projects.html",
      scrollFacts: ["Building the Logic Gates explores digital electronics.", "Hour of AI introduced young learners to coding and AI."],
      dialogue: "This kingdom gathers three projects: Building the Logic Gates, Hour of AI, and Robotics. The robotics work programs third-generation LEGO robots to navigate routes using sensors and motor control.",
      mission: "Identify the project that builds basic digital circuits.",
      challenge: {
        question: "Which project explored digital electronics by building and combining logic gates?",
        answers: ["Hour of AI", "Building the Logic Gates", "Robotics"],
        correct: 1,
        explanation: "Building the Logic Gates explored fundamental digital electronics and basic logic circuits."
      },
      sources: [
        { label: "Logic Gates", href: "projects.html#logic-gates" },
        { label: "Hour of AI", href: "projects.html#hour-ai" },
        { label: "Robotics", href: "projects.html#robotics" }
      ]
    },
    {
      id: "research-vault",
      title: "THE RESEARCH VAULT",
      tagline: "Evidence, experiments and renewable-energy questions.",
      npc: "The Researcher",
      gameType: "Research detective & sequencing",
      linkLabel: "VIEW FULL RESEARCH",
      portfolioHref: "research.html",
      scrollFacts: ["Tomorrow's Scientists used Random Forest regression.", "The research page reports Test R² 0.9987 and MAE 47.57."],
      dialogue: "The Tomorrow's Scientists 2025 research explores machine learning for renewable-energy storage prediction. Its workflow includes data preprocessing, feature engineering, model selection and visual analysis.",
      mission: "Identify the model used to estimate energy-storage capacity.",
      challenge: {
        question: "Which model is used in the Tomorrow's Scientists research to estimate storage capacity?",
        answers: ["Random Forest regression", "A rule-based calculator", "A convolutional image classifier"],
        correct: 0,
        explanation: "The research uses a Random Forest regression model and reports its evaluation on the research page."
      },
      sources: [{ label: "Tomorrow's Scientists", href: "research.html#tomorrow" }]
    },
    {
      id: "expedition-grounds",
      title: "THE EXPEDITION GROUNDS",
      tagline: "Academic journeys, conference rooms and research programmes.",
      npc: "The Expedition Guide",
      gameType: "Academic destinations & timeline",
      linkLabel: "VIEW RESEARCH EXPERIENCE",
      portfolioHref: "research.html#prague",
      scrollFacts: ["The Prague conference was held May 3–7, 2025.", "The conference participation included an oral presentation."],
      dialogue: "Zahra participated in the 17th International Conference on Engineering and Natural Sciences in Prague, May 3–7, 2025, and presented an academic article orally. The research archive also documents the Cambridge programme and supervised proposal.",
      mission: "Recall the dates of the Prague conference.",
      challenge: {
        question: "When was the 17th International Conference on Engineering and Natural Sciences held in Prague?",
        answers: ["May 3–7, 2025", "March 3–7, 2024", "May 13–17, 2025"],
        correct: 0,
        explanation: "The conference took place in Prague, Czechia, May 3–7, 2025."
      },
      sources: [
        { label: "Cambridge Programme", href: "research.html#cambridge" },
        { label: "Prague Conference", href: "research.html#prague" },
        { label: "Tomorrow's Scientists", href: "research.html#tomorrow" },
        { label: "Research Proposal", href: "research.html#proposal" },
        { label: "Resume", href: "resume.html" }
      ]
    },
    {
      id: "hall-of-distinctions",
      title: "THE HALL OF DISTINCTIONS",
      tagline: "A gallery of academic and musical accomplishments.",
      npc: "The Curator",
      gameType: "Credential treasure hunt & matching",
      linkLabel: "VIEW ALL ACHIEVEMENTS",
      portfolioHref: "about.html",
      scrollFacts: ["A-level results are three A* grades and one A.", "The Music Diploma is listed with Distinction."],
      dialogue: "The achievement gallery records a Music Diploma with Distinction and a High School Diploma Gold Medal. The academic profile also lists STEP SS and TMUA 9.",
      mission: "Match the distinction to the listed awards.",
      challenge: {
        question: "Which pair of distinctions appears in the portfolio?",
        answers: ["Music Diploma Distinction and High School Diploma Gold Medal", "Music Diploma Gold Medal and High School Diploma Pass", "Music Diploma Merit and High School Diploma Silver Medal"],
        correct: 0,
        explanation: "The portfolio lists a Music Diploma Distinction and a High School Diploma Gold Medal."
      },
      sources: [
        { label: "About & Awards", href: "about.html#sat" },
        { label: "Resume", href: "resume.html" }
      ]
    },
    {
      id: "scholars-journey",
      title: "THE SCHOLAR'S JOURNEY",
      tagline: "The studies and subjects behind the next questions.",
      npc: "The Scholar",
      gameType: "Platforming & education ordering",
      linkLabel: "VIEW EDUCATION HISTORY",
      portfolioHref: "resume.html",
      scrollFacts: ["A-level subjects include Mathematics and Further Mathematics.", "Physics is listed with grade A; the other three A-levels are A*."],
      dialogue: "The resume lists A-levels in Mathematics, Further Mathematics, Chemistry and Physics. The recorded grades are A*, A*, A* and A respectively.",
      mission: "Choose the subjects and grades recorded in the resume.",
      challenge: {
        question: "Which A-level profile is listed?",
        answers: [
          "Mathematics A*, Further Mathematics A*, Chemistry A*, Physics A",
          "Mathematics A, Further Mathematics A, Chemistry A*, Physics A*",
          "Mathematics A*, Further Mathematics A, Chemistry A, Physics A*"
        ],
        correct: 0,
        explanation: "The resume lists Mathematics A*, Further Mathematics A*, Chemistry A* and Physics A."
      },
      sources: [{ label: "Resume · Education", href: "resume.html" }]
    },
    {
      id: "mathematical-dimension",
      title: "THE MATHEMATICAL DIMENSION",
      tagline: "Infinite series, probability and surprising reasoning.",
      npc: "The Mathematician",
      gameType: "Basel, Monty Hall & Buffon's Needle",
      linkLabel: "ENTER THINKING ROOM",
      portfolioHref: "thinking-room.html",
      scrollFacts: ["The Basel Problem sums the reciprocal squares to π²/6.", "Buffon's Needle probability is 2L/(πd) when L ≤ d."],
      dialogue: "The Thinking Room explores the Basel Problem, Buffon's Needle and the Monty Hall Problem through worked multiple-choice challenges.",
      mission: "Solve the famous infinite series from the Thinking Room.",
      challenge: {
        question: "What value does the Basel series 1 + 1/4 + 1/9 + 1/16 + … approach?",
        answers: ["π² / 6", "2", "√2"],
        correct: 0,
        explanation: "The Basel Problem's series of reciprocal squares sums to π²/6."
      },
      sources: [{ label: "Thinking Room", href: "thinking-room.html" }]
    },
    {
      id: "final-ascent",
      title: "THE FINAL ASCENT",
      tagline: "A record of research, experience and the work ahead.",
      npc: "The Summit Keeper",
      gameType: "Platforming & resume reconstruction",
      linkLabel: "VIEW FULL RESUME",
      portfolioHref: "resume.html",
      scrollFacts: ["The resume lists a supervised research proposal on data leakage.", "Robotics uses sensor-guided route navigation."],
      dialogue: "The resume and research archive document Tomorrow's Scientists, the Prague oral presentation, the Cambridge Advanced Research Programme, and a supervised proposal on model vulnerability to data leakage.",
      mission: "Identify the research proposal's central topic.",
      challenge: {
        question: "What is the focus of the supervised research proposal?",
        answers: ["Model vulnerability to data leakage", "A study of music notation", "A design for autonomous spacecraft"],
        correct: 0,
        explanation: "The proposal studies model vulnerability to data leakage, including how architecture and leakage types relate."
      },
      sources: [
        { label: "Resume", href: "resume.html" },
        { label: "Research Proposal", href: "research.html#proposal" }
      ]
    }
  ];
  const bossStages = [
    {
      title: "ACADEMIC JOURNEY",
      question: "Which A-level results are listed in the resume?",
      answers: [
        "Mathematics A*, Further Mathematics A*, Chemistry A*, Physics A",
        "Mathematics A, Further Mathematics A, Chemistry A*, Physics A*",
        "Mathematics A*, Further Mathematics A, Chemistry A, Physics A*"
      ],
      correct: 0,
      explanation: "Correct. The academic journey lists three A* grades and one A."
    },
    {
      title: "RESEARCH METHODOLOGY",
      question: "Which approach is described for Tomorrow's Scientists energy-storage prediction research?",
      answers: ["Random Forest regression with engineered features", "A hand-drawn chart with no model", "A language translation model"],
      correct: 0,
      explanation: "Correct. The documented workflow uses Random Forest regression, feature engineering and model evaluation."
    },
    {
      title: "MATHEMATICAL REASONING",
      question: "In the Monty Hall problem, what strategy gives a 2/3 chance of winning after a goat is revealed?",
      answers: ["Switch to the other unopened door", "Always stay with the first choice", "Choose either door; both are 1/2"],
      correct: 0,
      explanation: "Correct. Switching wins with probability 2/3 in the stated Monty Hall setup."
    },
    {
      title: "PROJECT & EXPERIENCE MATCHING",
      question: "Which project involved programming third-generation LEGO robots for sensor-guided route navigation?",
      answers: ["Robotics", "Hour of AI", "Building the Logic Gates"],
      correct: 0,
      explanation: "Correct. The Robotics project describes sensor-guided route navigation and motor control."
    }
  ];
  const specialItems = [
    ...Array.from({ length: 6 }, (_, index) => ({
      id: `citadel-memory-fragment-${index + 1}`,
      regionIndex: 0,
      type: "fragment",
      x: [120, 295, 470, 645, 820, 1010][index],
      y: 0,
      fact: [
        "Computer Science student.",
        "Interested in mathematics.",
        "Interested in artificial intelligence.",
        "Interested in machine-learning research.",
        "SAT score: 1530.",
        "A-level profile: 3 A* and 1 A."
      ][index]
    })),
    ...Array.from({ length: 3 }, (_, index) => ({
      id: `citadel-project-component-${index + 1}`,
      regionIndex: 1,
      type: "component",
      x: [190, 545, 900][index],
      y: 0,
      fact: ["Circuit component", "Outreach activity card", "Robot sensor module"][index]
    })),
    ...Array.from({ length: 4 }, (_, index) => ({
      id: `citadel-research-evidence-${index + 1}`,
      regionIndex: 2,
      type: "evidence",
      x: [170, 390, 610, 830][index],
      y: 0,
      fact: [
        "Ames Housing data; SalePrice is the target.",
        "The leakage proposal compares Ridge, Random Forest, XGBoost and Neural Network models.",
        "Leakage scenarios include target, target interaction, temporal and preprocessing leakage.",
        "Renewable-energy research uses publicly available Kaggle data."
      ][index]
    })),
    ...Array.from({ length: 6 }, (_, index) => ({
      id: `citadel-credential-${index + 1}`,
      regionIndex: 4,
      type: "credential",
      x: [135, 305, 475, 645, 815, 985][index],
      y: 0,
      fact: [
        "SAT 1530",
        "A-levels: 3 A* and 1 A",
        "STEP SS",
        "TMUA 9",
        "Music Diploma Distinction",
        "High School Diploma Gold Medal"
      ][index]
    })),
    ...Array.from({ length: 6 }, (_, index) => ({
      id: `citadel-education-token-${index + 1}`,
      regionIndex: 5,
      type: "education-token",
      x: [160, 350, 540, 730, 920, 1095][index],
      y: [55, 95, 135, 175, 215, 255][index],
      fact: [
        "High School Diploma",
        "Mathematics A*",
        "Further Mathematics A*",
        "Chemistry A*",
        "Physics A",
        "Computer Science studies"
      ][index]
    })),
    ...Array.from({ length: 4 }, (_, index) => ({
      id: `citadel-math-fragment-${index + 1}`,
      regionIndex: 6,
      type: "fragment",
      x: [150, 330, 510, 690][index],
      y: 0,
      fact: ["1/1²", "1/2²", "1/3²", "1/4²"][index]
    })),
    ...Array.from({ length: 6 }, (_, index) => ({
      id: `citadel-cv-fragment-${index + 1}`,
      regionIndex: 7,
      type: "cv-fragment",
      x: [145, 330, 515, 700, 885, 1070][index],
      y: [55, 115, 175, 235, 295, 355][index],
      fact: ["Profile", "Education", "Academic achievements", "University projects", "Research & academic experience", "Academic recognition"][index]
    }))
  ];
  const experiences = [
    {
      id: "cambridge",
      x: 175,
      title: "Advanced Research Programme in Computer Science and Artificial Intelligence",
      date: "Date not stated",
      fact: "Programme led by a Cambridge professor.",
      href: "research.html#cambridge"
    },
    {
      id: "prague",
      x: 390,
      title: "17th International Conference on Engineering and Natural Sciences",
      date: "May 3–7, 2025",
      fact: "Oral presentation in Prague, Czechia.",
      href: "research.html#prague"
    },
    {
      id: "tomorrow",
      x: 605,
      title: "Tomorrow's Scientists 2025",
      date: "2025",
      fact: "Renewable-energy storage research using machine learning.",
      href: "research.html#tomorrow"
    },
    {
      id: "proposal",
      x: 820,
      title: "Supervised research proposal on data leakage",
      date: "Date not stated",
      fact: "Developed under a Cambridge professor and a mathematics supervisor.",
      href: "research.html#proposal"
    }
  ];

  const getCompleted = id => state.completed.includes(id);
  const getCollected = id => Boolean(state.collected[id]);
  function getRegionExplorationIds(region) {
    const regionIndex = regions.indexOf(region);
    if (regionIndex === 3) {
      return experiences.map(experience => `citadel-experience-document-${experience.id}`);
    }
    return specialItems
      .filter(item => item.regionIndex === regionIndex)
      .map(item => item.id);
  }
  function getRegionExplorationProgress(region) {
    const ids = getRegionExplorationIds(region);
    const collected = ids.filter(getCollected).length;
    return { collected, total: ids.length, complete: collected === ids.length };
  }
  const completedId = (region, suffix) => `citadel-${region.id}-${suffix}`;
  const sealId = region => `citadel-seal-${region.id}`;
  const regionComplete = region => getCompleted(completedId(region, "spoken"))
    && getCompleted(completedId(region, "challenge"))
    && getCollected(sealId(region));
  const regionDoneCount = () => regions.filter(regionComplete).length;
  const achievementCount = () => regions.filter(region => getCompleted(`citadel-achievement-${region.id}`)).length;
  const countCollected = prefix => Object.keys(state.collected).filter(key => key.startsWith(prefix) && state.collected[key]).length;
  const coinCount = () => countCollected("citadel-coin-");
  const scrollCount = () => countCollected("citadel-scroll-");
  const sealCount = () => countCollected("citadel-seal-");
  const allSealsCollected = () => sealCount() === ZONE_COUNT;
  const bossStageDone = index => getCompleted(`citadel-boss-stage-${index + 1}`);
  const bossDoneCount = () => bossStages.filter((_, index) => bossStageDone(index)).length;
  const hasAccess = () => state.unlocked.includes("adventure-04") || state.completed.includes("learning-lab");
  const firstIncompleteRegion = () => regions.findIndex(region => !regionComplete(region));
  const allRegionsComplete = () => regions.every(region => getCompleted(`citadel-achievement-${region.id}`) && getCollected(sealId(region)));
  const finalChallengeComplete = () => bossDoneCount() === bossStages.length;
  const isRegionUnlocked = index => index === 0 || regions.slice(0, index).every(region => getCompleted(`citadel-achievement-${region.id}`));

  let gameEnabled = false;
  let paused = false;
  let lastTime = performance.now();
  let nearby = null;
  let activeRegion = regions[0];
  let activeInfoSources = [];
  let notificationTimer = 0;
  let endingDismissed = false;
  let activeReplayIndex = null;

  function makeElement(tag, className = "", text = "") {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function saveProgress() {
    const saved = saveState(state);
    if (!saved) {
      status.textContent = "Progress could not be saved in this browser. Check storage settings and try again.";
    }
    return saved;
  }

  function awardXP(amount) {
    state.xp = (Number(state.xp) || 0) + amount;
  }

  function markComplete(id, xp = 0) {
    if (getCompleted(id)) return false;
    state.completed.push(id);
    awardXP(xp);
    return true;
  }

  function awardAchievement(id, label, xp = 10) {
    if (getCompleted(id)) return;
    markComplete(id, xp);
    if (!state.achievements.includes(label)) state.achievements.push(label);
    saveProgress();
    notify(`Achievement unlocked: ${label}`, 3000);
  }

  function unlockMilestones() {
    if (state.discoveries.some(id => id.startsWith("citadel-"))) {
      awardAchievement("citadel-milestone-first-discovery", "First Discovery");
    }
    if (specialItems.some(item => item.regionIndex === 2 && getCollected(item.id))) {
      awardAchievement("citadel-milestone-research-file", "First Research File");
    }
    const mathRegion = regions[6];
    if (["math-basel", "math-monty", "math-buffon"].every(task => getCompleted(completedId(mathRegion, task)))) {
      awardAchievement("citadel-milestone-mathematical-explorer", "Mathematical Explorer", 20);
    }
    if (allSealsCollected()) {
      awardAchievement("citadel-milestone-all-seals", "All Eight Seals", 30);
    }
  }

  function notify(message, duration = 2600) {
    window.clearTimeout(notificationTimer);
    notification.textContent = message;
    notification.hidden = false;
    notificationTimer = window.setTimeout(() => { notification.hidden = true; }, duration);
  }

  function renderMap() {
    mapCards.replaceChildren();
    const icons = ["✧", "⚙", "⌘", "⌖", "★", "∑", "π", "↑"];
    regions.forEach((region, index) => {
      const card = makeElement("article", "citadel-map-card");
      const icon = makeElement("span", "citadel-map-card__icon", icons[index]);
      const details = makeElement("div");
      details.append(
        makeElement("h3", "", region.title),
        makeElement("p", "", `${region.tagline} Mini-game: ${region.gameType}.`)
      );
      const statusText = makeElement(
        "span",
        "citadel-map-card__status",
        `${regionComplete(region) ? "MISSION COMPLETE" : isRegionUnlocked(index) ? "MISSION IN PROGRESS" : "REGION LOCKED"} · KNOWLEDGE SEAL ${getCollected(sealId(region)) ? "COLLECTED" : "NOT YET FOUND"}`
      );
      const actions = makeElement("div", "citadel-map-card__actions");
      const enter = makeElement("button", "", "ENTER REGION");
      enter.type = "button";
      enter.disabled = !isRegionUnlocked(index);
      enter.addEventListener("click", () => enterRegion(index));
      actions.append(enter);
      if (getCompleted(`citadel-achievement-${region.id}`)) {
        const replay = makeElement("button", "", "REPLAY REGION");
        replay.type = "button";
        replay.addEventListener("click", () => replayRegion(index));
        actions.append(replay);
      }
      const portfolioLink = makeElement("a", "", region.linkLabel);
      portfolioLink.href = region.portfolioHref;
      portfolioLink.target = "_blank";
      portfolioLink.rel = "noopener noreferrer";
      actions.append(portfolioLink);
      card.append(icon, details, statusText, actions);
      mapCards.append(card);
    });
  }

  function enterRegion(index) {
    if (!isRegionUnlocked(index)) {
      mapResult.textContent = "This region is locked. Complete the previous region's mission and recover its Knowledge Seal first.";
      return;
    }
    activeReplayIndex = null;
    player.x = index * ZONE_WIDTH + 90;
    player.vx = 0;
    player.vy = 0;
    player.render();
    updateProgress();
    if (mapDialog.open) mapDialog.close();
    viewport.focus({ preventScroll: true });
    notify(`Entered ${regions[index].title.replace(/^THE /, "")}.`);
  }

  function replayRegion(index) {
    if (!getCompleted(`citadel-achievement-${regions[index].id}`)) return;
    const region = regions[index];
    const prefix = `citadel-${region.id}-`;
    state.completed = state.completed.filter(id => !id.startsWith(prefix));
    specialItems.filter(item => item.regionIndex === index).forEach(item => { delete state.collected[item.id]; });
    if (index === 3) experiences.forEach(item => { delete state.collected[`citadel-experience-document-${item.id}`]; });
    activeReplayIndex = index;
    player.x = index * ZONE_WIDTH + 90;
    player.vx = 0;
    player.vy = 0;
    player.render();
    saveProgress();
    updateProgress();
    if (mapDialog.open) mapDialog.close();
    viewport.focus({ preventScroll: true });
    notify(`${region.title.replace(/^THE /, "")} replay started. Previously collected coins, scrolls, seals, discoveries and achievements are preserved.`, 3400);
  }

  function renderJournal() {
    journalContent.replaceChildren();
    const currentIndex = Math.min(ZONE_COUNT - 1, Math.floor(Math.max(0, player.x) / ZONE_WIDTH));
    const current = regions[currentIndex];
    const currentSection = makeElement("section");
    currentSection.append(makeElement("h3", "", `Current mission · ${current.title}`));
    currentSection.append(makeElement("p", "", questCounter.textContent.replace(/^Quest: /, "")));
    journalContent.append(currentSection);
    regions.forEach(region => {
      const section = makeElement("section");
      const regionIndex = regions.indexOf(region);
      const completedStatus = regionComplete(region)
        ? "Complete"
        : getCompleted(`citadel-achievement-${region.id}`)
          ? "Unlocked · replay objectives in progress"
          : isRegionUnlocked(regionIndex)
            ? "In progress"
            : "Locked";
      section.append(makeElement("h3", "", region.title));
      section.append(makeElement("p", "", `Main mission: ${completedStatus}. ${region.mission}`));
      const scrolls = [1, 2].map((number, index) => {
        const id = `citadel-scroll-${regions.indexOf(region) + 1}-${number}`;
        return getCollected(id) ? region.scrollFacts[index] : null;
      }).filter(Boolean);
      section.append(makeElement("p", "", `Optional side mission: Secret Scrolls ${scrolls.length}/2 collected.`));
      if (scrolls.length) {
        const list = makeElement("ul");
        scrolls.forEach(fact => list.append(makeElement("li", "", fact)));
        section.append(list);
      }
      journalContent.append(section);
    });
    const discovered = makeElement("section");
    discovered.append(makeElement("h3", "", "Discovered information"));
    const discoveries = state.discoveries.filter(id => id.startsWith("citadel-")).map(id => {
      const region = regions.find(item => id === `citadel-${item.id}`);
      return region ? region.title : null;
    }).filter(Boolean);
    discovered.append(makeElement("p", "", discoveries.length ? discoveries.join(" · ") : "No region archives discovered yet."));
    journalContent.append(discovered);
    const achievements = makeElement("section");
    achievements.append(makeElement("h3", "", "Achievements"));
    achievements.append(makeElement("p", "", state.achievements.length ? state.achievements.join(" · ") : "No Citadel achievements yet."));
    journalContent.append(achievements);
  }

  function makeNPC(region, index, localX) {
    const npc = makeElement("div", "citadel-npc");
    npc.dataset.citadelNpc = String(index);
    npc.dataset.x = String(index * ZONE_WIDTH + localX);
    npc.style.left = `${localX - 46}px`;
    npc.setAttribute("role", "img");
    npc.setAttribute("aria-label", `${region.npc}, region guide`);
    npc.append(
      makeElement("span", "citadel-npc__name", region.npc),
      makeElement("span", "citadel-npc__figure"),
      makeElement("span", "citadel-npc__prompt", "[E] SPEAK")
    );
    return npc;
  }

  function makeStation(type, label, index, localX, globalX) {
    const station = makeElement("div", `citadel-station citadel-station--${type}`);
    station.dataset[type === "challenge" ? "citadelChallengeStation" : "citadelInfoStation"] = String(index);
    station.dataset.x = String(globalX);
    station.style.left = `${localX - 65}px`;
    station.setAttribute("role", "img");
    station.setAttribute("aria-label", `${label}, press E to interact`);
    station.append(makeElement("span", "citadel-station__name", label), makeElement("small", "citadel-station__kind", "[E] INTERACT"));
    return station;
  }

  function makeCollectible(type, id, x, label, y = 0) {
    const collectible = makeElement("span", `citadel-${type}`);
    collectible.dataset[type === "coin" ? "citadelCoin" : type === "scroll" ? "citadelScroll" : "citadelSeal"] = id;
    collectible.dataset.x = String(x);
    collectible.dataset.y = String(y);
    collectible.style.left = `${x % ZONE_WIDTH}px`;
    if (type !== "seal") collectible.style.bottom = `${88 + y}px`;
    collectible.setAttribute("role", "img");
    collectible.setAttribute("aria-label", label);
    collectible.hidden = type === "seal" || getCollected(id);
    return collectible;
  }

  function makeSpecialItem(item) {
    const collectible = makeElement("span", `citadel-${item.type}`);
    collectible.classList.add("citadel-special");
    collectible.dataset.citadelSpecial = item.id;
    collectible.dataset.x = String(item.regionIndex * ZONE_WIDTH + item.x);
    collectible.dataset.y = String(item.y);
    collectible.dataset.fact = item.fact;
    collectible.style.left = `${item.x}px`;
    collectible.style.bottom = `${88 + item.y}px`;
    collectible.setAttribute("role", "img");
    collectible.setAttribute("aria-label", item.fact);
    if (item.type === "education-token" || item.id.startsWith("citadel-math-fragment-")) {
      collectible.classList.add("citadel-discovery-coin");
      collectible.append(
        makeElement("span", "citadel-discovery-coin__mark", item.type === "education-token" ? "A" : item.fact),
        makeElement("span", "citadel-discovery-coin__hint", item.type === "education-token" ? `TOUCH · ${item.fact}` : "TOUCH TO DISCOVER")
      );
    }
    if (getCollected(item.id)) collectible.hidden = true;
    return collectible;
  }

  function makeProjectStation(project, index, localX, globalX) {
    const station = makeElement("div", "citadel-project-station");
    station.dataset.citadelProjectStation = String(index);
    station.dataset.x = String(globalX);
    station.style.left = `${localX - 66}px`;
    station.setAttribute("role", "img");
    station.setAttribute("aria-label", `${project} display, press E to activate`);
    station.append(makeElement("strong", "", project.toUpperCase()), makeElement("small", "", "[E] REPAIR DISPLAY"));
    return station;
  }

  function makeExperienceStop(experience, index, globalX) {
    const stop = makeElement("div", "citadel-experience-stop");
    stop.dataset.citadelExperience = String(index);
    stop.dataset.x = String(globalX);
    stop.dataset.experienceId = experience.id;
    stop.style.left = `${experience.x - 62}px`;
    stop.setAttribute("role", "img");
    stop.setAttribute("aria-label", `${experience.title}, press E to collect its document`);
    stop.classList.toggle("is-collected", getCollected(`citadel-experience-document-${experience.id}`));
    stop.append(makeElement("strong", "", experience.title), makeElement("small", "", "[E] COLLECT DOCUMENT"));
    return stop;
  }

  function makeMathStation(label, room, localX, globalX) {
    const station = makeElement("div", "citadel-station citadel-station--math");
    station.dataset.citadelMathRoom = room;
    station.dataset.x = String(globalX);
    station.style.left = `${localX - 65}px`;
    station.setAttribute("role", "img");
    station.setAttribute("aria-label", `${label}, press E to play`);
    station.append(makeElement("span", "citadel-station__name", label), makeElement("small", "citadel-station__kind", "[E] PLAY"));
    return station;
  }

  function makePlatform(zone, localX, height, width = 168) {
    const platform = makeElement("div", "citadel-platform");
    platform.dataset.citadelPlatform = "";
    platform.dataset.x = String(Number(zone.dataset.citadelZone) * ZONE_WIDTH + localX);
    platform.dataset.height = String(height);
    platform.style.left = `${localX}px`;
    platform.style.bottom = `${77 + height}px`;
    platform.style.width = `${width}px`;
    zone.append(platform);
  }

  function buildWorld() {
    world.style.width = `${WORLD_WIDTH}px`;
    regions.forEach((region, index) => {
      const start = index * ZONE_WIDTH;
      const zone = makeElement("section", `citadel-zone citadel-zone--${SCENES[index]}`);
      zone.dataset.citadelZone = String(index);
      zone.setAttribute("aria-label", region.title);
      zone.append(
        makeElement("div", "citadel-zone__title", ""),
        makeElement("div", "citadel-zone__landmark"),
        makeElement("div", "citadel-entrance")
      );
      const title = zone.querySelector(".citadel-zone__title");
      title.append(
        makeElement("small", "", `REGION 0${index + 1} · KNOWLEDGE SEAL`),
        makeElement("strong", "", region.title),
        makeElement("span", "", region.tagline)
      );
      const challengeX = start + 660;
      const infoLocalX = index === 1 || index === 3 || index === 6 ? 1135 : 910;
      const infoX = start + infoLocalX;
      zone.append(makeNPC(region, index, 350));
      if (index === 1) {
        ["Building the Logic Gates", "Hour of AI", "Robotics"].forEach((project, projectIndex) => {
          const localX = [525, 775, 1025][projectIndex];
          zone.append(makeProjectStation(project, projectIndex, localX, start + localX));
        });
      } else if (index === 3) {
        experiences.forEach((experience, experienceIndex) => {
          zone.append(makeExperienceStop(experience, experienceIndex, start + experience.x));
        });
        zone.append(makeStation("challenge", "TIMELINE", index, 1010, start + 1010));
      } else if (index === 6) {
        const guide = makeElement("div", "citadel-math-guide");
        guide.append(
          makeElement("strong", "", "DISCOVERY TRAIL"),
          makeElement("span", "", "Touch the four glowing math coins to reveal each pattern.")
        );
        zone.append(guide);
        [["BASEL", "basel", 540], ["MONTY HALL", "monty", 790], ["BUFFON", "buffon", 1035]].forEach(([label, room, localX]) => {
          zone.append(makeMathStation(label, room, localX, start + localX));
        });
      } else {
        zone.append(makeStation("challenge", "CHALLENGE", index, challengeX - start, challengeX));
      }
      zone.append(makeStation("archive", "PORTFOLIO", index, infoLocalX, infoX));
      const gate = makeElement("div", "citadel-gate");
      gate.dataset.citadelGate = String(index);
      gate.dataset.x = String(start + ZONE_WIDTH - 58);
      gate.style.left = `${ZONE_WIDTH - 58}px`;
      gate.setAttribute("role", "img");
      gate.setAttribute("aria-label", `Region ${index + 1} exit gate`);
      gate.append(makeElement("span", "", `REGION 0${index + 1}`));
      zone.append(gate);
      const coinPlacements = index === 5
        ? [{ x: 280, y: 95 }, { x: 660, y: 175 }, { x: 1040, y: 255 }]
        : [140, 540, 1030].map(x => ({ x, y: 0 }));
      coinPlacements.forEach(({ x, y }, item) => {
        const coin = makeCollectible("coin", `citadel-coin-${index + 1}-${item + 1}`, start + x, `Curiosity Coin ${index + 1}.${item + 1}`, y);
        if (index === 5) coin.classList.add("citadel-platform-coin");
        zone.append(coin);
      });
      for (let item = 0; item < SCROLLS_PER_REGION; item += 1) {
        const x = start + [250, 1010][item];
        const scroll = makeCollectible("scroll", `citadel-scroll-${index + 1}-${item + 1}`, x, `Hidden Secret Scroll ${index + 1}.${item + 1}`);
        scroll.dataset.fact = region.scrollFacts[item];
        zone.append(scroll);
      }
      specialItems.filter(item => item.regionIndex === index).forEach(item => zone.append(makeSpecialItem(item)));
      if (index === 5) {
        specialItems.filter(item => item.regionIndex === index).forEach(item => {
          makePlatform(zone, Math.max(40, Math.min(ZONE_WIDTH - 240, item.x - 100)), item.y - 15, 230);
        });
      } else if (index === 7) {
        specialItems.filter(item => item.regionIndex === index).forEach(item => {
          makePlatform(zone, Math.max(50, Math.min(ZONE_WIDTH - 160, item.x - 65)), item.y, 160);
        });
      }
      const seal = makeCollectible("seal", sealId(region), start + 1090, `${region.title} Knowledge Seal`);
      seal.style.left = `${ZONE_WIDTH - 190}px`;
      zone.append(seal);
      zonesRoot.append(zone);
    });
    bossStation.style.left = `${Number(bossStation.dataset.x)}px`;
    bossDoor.style.left = `${Number(bossDoor.dataset.x)}px`;
  }

  buildWorld();
  const player = new Player(character, viewport, WORLD_WIDTH - 60);
  const camera = new Camera(viewport, world);
  player.setKeys(keys);

  function setMode(on) {
    if (on && !hasAccess()) {
      landingLock.hidden = false;
      status.textContent = "Complete Adventure 03 — The Learning Lab to unlock The Curiosity Citadel.";
      return;
    }
    gameEnabled = on;
    landing.hidden = on;
    stage.hidden = !on;
    lockPanel.hidden = true;
    if (on) {
      const incomplete = firstIncompleteRegion();
      const startX = incomplete < 0 ? ZONE_COUNT * ZONE_WIDTH + 100 : incomplete * ZONE_WIDTH + 90;
      setPlayerBoundary();
      player.x = Math.min(startX, player.maxX);
      player.vx = 0;
      player.vy = 0;
      player.render();
      updateProgress();
      stage.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
      viewport.focus({ preventScroll: true });
    } else {
      keys.clear();
    }
  }

  function setPlayerBoundary() {
    if (activeReplayIndex !== null) {
      const unlockedBoundary = firstIncompleteRegion() < 0
        ? WORLD_WIDTH - 60
        : firstIncompleteRegion() * ZONE_WIDTH + ZONE_WIDTH - 60;
      player.maxX = Math.max(unlockedBoundary, activeReplayIndex * ZONE_WIDTH + ZONE_WIDTH - 60);
      return;
    }
    const incomplete = firstIncompleteRegion();
    if (incomplete >= 0) {
      player.maxX = incomplete * ZONE_WIDTH + ZONE_WIDTH - 60;
    } else {
      player.maxX = WORLD_WIDTH - 60;
    }
  }

  function updateProgress() {
    coinCounter.textContent = `Curiosity Coins ${Math.min(TOTAL_COINS, coinCount())}/${TOTAL_COINS}`;
    sealCounter.textContent = `Knowledge Seals ${Math.min(ZONE_COUNT, sealCount())}/${ZONE_COUNT}`;
    scrollCounter.textContent = `Secret Scrolls ${Math.min(TOTAL_SCROLLS, scrollCount())}/${TOTAL_SCROLLS}`;
    achievementCounter.textContent = `Achievements ${achievementCount()}/${ZONE_COUNT}`;
    setPlayerBoundary();

    const currentIndex = Math.min(ZONE_COUNT - 1, Math.floor(Math.max(0, player.x) / ZONE_WIDTH));
    const region = allRegionsComplete() && player.x >= ZONE_COUNT * ZONE_WIDTH
      ? { title: "THE GRAND OBSERVATORY" }
      : regions[currentIndex];
    regionCounter.textContent = `Current Region: ${region.title}`;
    let quest;
    const currentRegion = regions[currentIndex];
    if (!getCompleted(completedId(currentRegion, "spoken"))) {
      quest = `Quest: Speak with ${currentRegion.npc}.`;
    } else if (!getCompleted(completedId(currentRegion, "challenge"))) {
      const exploration = getRegionExplorationProgress(currentRegion);
      quest = exploration.complete
        ? `Quest: Complete the ${currentRegion.title.replace(/^THE /, "")} challenge.`
        : `Quest: Explore the region (${exploration.collected}/${exploration.total} discoveries) before the challenge.`;
    } else if (!getCollected(sealId(currentRegion))) {
      quest = "Quest: Find the glowing Knowledge Seal.";
    } else if (!allRegionsComplete()) {
      quest = "Quest: Continue through the open region gate.";
    } else if (!finalChallengeComplete()) {
      quest = `Quest: Complete the four Observatory trials (${bossDoneCount()}/4).`;
    } else {
      quest = "Quest: Reach the open Observatory door.";
    }
    questCounter.textContent = quest;

    stage.querySelectorAll("[data-citadel-gate]").forEach(gate => {
      const index = Number(gate.dataset.citadelGate);
      const open = regionComplete(regions[index]);
      gate.classList.toggle("is-open", open);
      gate.setAttribute("aria-label", `Region ${index + 1} ${open ? "open" : "locked"} exit gate`);
    });

    stage.querySelectorAll("[data-citadel-seal]").forEach(seal => {
      const region = regions.find(item => seal.dataset.citadelSeal === sealId(item));
      if (!region) return;
      seal.hidden = getCollected(sealId(region)) || !getCompleted(completedId(region, "challenge"));
    });

    const finalOpen = allSealsCollected() && finalChallengeComplete();
    bossDoor.classList.toggle("is-open", finalOpen);
    bossDoorLabel.textContent = finalOpen ? "OPEN" : "SEALED";
    bossDoor.setAttribute("aria-label", finalOpen ? "Open Grand Observatory" : "Sealed Grand Observatory");
    bossStation.classList.toggle("is-ready", allRegionsComplete());
    unlockMilestones();
    if (mapDialog.open) renderMap();
    if (journalDialog.open) renderJournal();
  }

  function resolvePlatformCollisions(previousY) {
    if (player.vy > 0) return;
    const playerLeft = player.x;
    const playerRight = player.x + 58;
    stage.querySelectorAll("[data-citadel-platform]").forEach(platform => {
      const platformLeft = Number(platform.dataset.x);
      const platformRight = platformLeft + platform.getBoundingClientRect().width;
      const surfaceY = Number(platform.dataset.height) + platform.getBoundingClientRect().height;
      if (playerRight <= platformLeft || playerLeft >= platformRight) return;
      if (previousY >= surfaceY && player.y <= surfaceY) {
        player.y = surfaceY;
        player.vy = 0;
        player.grounded = true;
      }
    });
    player.render();
  }

  function markRegionSpoken(region) {
    const changed = markComplete(completedId(region, "spoken"), 0);
    if (changed) {
      saveProgress();
      notify(`${region.npc} has shared the mission. Optional Secret Scrolls are hidden throughout this region.`);
      updateProgress();
    }
  }

  function openNPC(region) {
    activeRegion = region;
    npcRegion.textContent = region.title;
    npcTitle.textContent = region.npc;
    npcDialogue.textContent = region.dialogue;
    npcMission.textContent = `${region.mission} Optional side quest: find the two hidden Secret Scrolls in this region.`;
    npcLink.href = region.portfolioHref;
    npcLink.textContent = `${region.linkLabel} ↗`;
    markRegionSpoken(region);
    const exploration = getRegionExplorationProgress(region);
    const missionComplete = getCompleted(completedId(region, "challenge"));
    npcChallengeButton.disabled = !missionComplete && !exploration.complete;
    npcChallengeButton.textContent = missionComplete
      ? "REVIEW REGION MISSION"
      : exploration.complete
        ? `BEGIN ${region.gameType.toUpperCase()}`
        : `EXPLORE FIRST · ${exploration.collected}/${exploration.total}`;
    if (!npcDialog.open) npcDialog.showModal();
  }

  function completeRegionMission(region) {
    markComplete(completedId(region, "challenge"), 20);
    if (!state.discoveries.includes(`citadel-${region.id}`)) state.discoveries.push(`citadel-${region.id}`);
    saveProgress();
    updateProgress();
    notify(`${region.title.replace(/^THE /, "")} mission complete. Its Knowledge Seal is ready to find.`, 3000);
  }

  const missions = createCitadelMissions({
    state,
    questionNode: challengeQuestion,
    answersNode: answerList,
    contentNode: challengeContent,
    resultNode: challengeResult,
    save: saveProgress,
    markComplete,
    onRegionComplete: completeRegionMission,
    hasCollected: getCollected,
    notify
  });

  function openRegionChallenge(region, options = {}) {
    if (!getCompleted(completedId(region, "spoken"))) {
      status.textContent = `Speak with ${region.npc} first to receive the mission.`;
      notify(`Speak with ${region.npc} before attempting this challenge.`);
      return;
    }
    const exploration = getRegionExplorationProgress(region);
    if (!exploration.complete) {
      const message = `Explore ${region.title.replace(/^THE /, "")} and collect its discoveries (${exploration.collected}/${exploration.total}) before starting the challenge.`;
      status.textContent = message;
      notify(message, 3400);
      return;
    }
    activeRegion = region;
    challengeRegion.textContent = region.title;
    challengeTitle.textContent = region.title.replace(/^THE /, "");
    answerList.replaceChildren();
    answerList.hidden = true;
    challengeContent.hidden = false;
    missions.open(region, options);
    if (!challengeDialog.open) challengeDialog.showModal();
  }

  function openInformation(region, href = null) {
    activeRegion = region;
    activeInfoSources = region.sources;
    infoRegion.textContent = region.title;
    infoTitle.textContent = region.title.replace(/^THE /, "");
    infoTabs.replaceChildren();
    region.sources.forEach((source, index) => {
      const tab = makeElement("button", "", source.label);
      tab.type = "button";
      tab.setAttribute("aria-current", index === 0 ? "page" : "false");
      tab.addEventListener("click", () => selectInformationSource(index));
      infoTabs.append(tab);
    });
    const sourceIndex = region.sources.findIndex(source => source.href === href);
    selectInformationSource(sourceIndex < 0 ? 0 : sourceIndex);
    if (!infoDialog.open) infoDialog.showModal();
  }

  function selectInformationSource(index) {
    const source = activeInfoSources[index];
    if (!source) return;
    infoTabs.querySelectorAll("button").forEach((tab, tabIndex) => {
      if (tabIndex === index) tab.setAttribute("aria-current", "page");
      else tab.setAttribute("aria-current", "false");
    });
    infoLink.href = source.href;
    infoFrame.title = `${source.label} — complete portfolio page`;
    infoFrame.src = source.href;
  }

  function markRegionComplete(region) {
    if (!getCollected(sealId(region))) return;
    if (!getCompleted(completedId(region, "challenge")) || !getCompleted(completedId(region, "spoken"))) return;
    const achievementId = `citadel-achievement-${region.id}`;
    if (getCompleted(achievementId)) return;
    const changed = markComplete(achievementId, 25);
    const regionIndex = regions.indexOf(region);
    const unlockId = `citadel-region-${regionIndex + 1}`;
    if (!state.unlocked.includes(unlockId)) state.unlocked.push(unlockId);
    const achievementLabel = `${region.title.replace(/^THE /, "")} Restored`;
    if (!state.achievements.includes(achievementLabel)) state.achievements.push(achievementLabel);
    if (changed && !state.discoveries.includes(`citadel-${region.id}`)) {
      state.discoveries.push(`citadel-${region.id}`);
    }
    saveProgress();
    updateProgress();
    notify(`${region.title} restored · Achievement unlocked · The next gate is open.`, 3400);
  }

  function collectNearbyItems() {
    const playerX = player.x + 29;
    const playerY = player.y;
    const items = stage.querySelectorAll("[data-citadel-coin], [data-citadel-scroll], [data-citadel-seal], [data-citadel-special]");
    items.forEach(item => {
      if (item.hidden || Math.abs(playerX - Number(item.dataset.x)) > 35 || Math.abs(playerY - Number(item.dataset.y || 0)) > 70) {
        if (item.hasAttribute("data-citadel-scroll")) {
          item.classList.toggle("is-revealed", Math.abs(playerX - Number(item.dataset.x)) < 125);
        }
        return;
      }
      const coinId = item.dataset.citadelCoin;
      const scrollId = item.dataset.citadelScroll;
      const sealKey = item.dataset.citadelSeal;
      const specialId = item.dataset.citadelSpecial;
      const id = coinId || scrollId || sealKey || specialId;
      if (getCollected(id)) {
        item.hidden = true;
        return;
      }
      state.collected[id] = true;
      item.classList.add("is-collected", "citadel-collected");
      if (coinId) {
        awardXP(5);
        notify("Curiosity Coin collected · +5 XP");
      } else if (scrollId) {
        awardXP(10);
        notify(`Secret Scroll ${scrollCount()}/${TOTAL_SCROLLS}: ${item.dataset.fact} · +10 XP`, 3400);
      } else {
        if (sealKey) {
          const region = regions.find(candidate => sealId(candidate) === sealKey);
          if (!region) return;
          awardXP(30);
          notify(`Knowledge Seal restored in ${region.title.replace(/^THE /, "")}!`, 3000);
          markRegionComplete(region);
        } else if (specialId) {
          awardXP(8);
          notify(`Discovery found: ${item.dataset.fact} · +8 XP`, 4000);
          if (specialId.startsWith("citadel-research-evidence-")) unlockMilestones();
          if (item.classList.contains("citadel-experience-document")) {
            updateProgress();
          }
        }
      }
      saveProgress();
      updateProgress();
      window.setTimeout(() => { item.hidden = true; }, 350);
    });
  }

  function buildNearbyTargets() {
    const targets = [];
    regions.forEach((region, index) => {
      const npc = stage.querySelector(`[data-citadel-npc="${index}"]`);
      const challenge = stage.querySelector(`[data-citadel-challenge-station="${index}"]`);
      const info = stage.querySelector(`[data-citadel-info-station="${index}"]`);
      targets.push({ type: "npc", region, element: npc, x: Number(npc.dataset.x), label: `Speak with ${region.npc}` });
      if (challenge) targets.push({ type: "challenge", region, element: challenge, x: Number(challenge.dataset.x), label: `Open ${region.title} mission` });
      if (info) targets.push({ type: "info", region, element: info, x: Number(info.dataset.x), label: `Read ${region.title} portfolio archive` });
      if (index === 1) {
        stage.querySelectorAll("[data-citadel-project-station]").forEach((element, projectIndex) => {
          targets.push({
            type: "project",
            region,
            element,
            projectIndex,
            x: Number(element.dataset.x),
            label: `Repair ${["Building the Logic Gates", "Hour of AI", "Robotics"][projectIndex]}`
          });
        });
      }
      if (index === 3) {
        stage.querySelectorAll("[data-citadel-experience]").forEach((element, experienceIndex) => {
          targets.push({
            type: "experience",
            region,
            element,
            experienceIndex,
            x: Number(element.dataset.x),
            label: `Collect ${experiences[experienceIndex].title}`
          });
        });
      }
      if (index === 6) {
        stage.querySelectorAll("[data-citadel-math-room]").forEach(element => {
          targets.push({
            type: "math",
            region,
            element,
            mathRoom: element.dataset.citadelMathRoom,
            x: Number(element.dataset.x),
            label: `Play ${element.dataset.citadelMathRoom} challenge`
          });
        });
      }
    });
    targets.push({ type: "boss", element: bossStation, x: Number(bossStation.dataset.x), label: "Enter the Grand Observatory trials" });
    return targets;
  }
  const interactionTargets = buildNearbyTargets();

  function updateInteraction() {
    const playerX = player.x + 29;
    nearby = interactionTargets
      .filter(target => Math.abs(playerX - target.x) < 82)
      .sort((a, b) => Math.abs(playerX - a.x) - Math.abs(playerX - b.x))[0] || null;
    interaction.hidden = !nearby || MODALS.some(dialog => dialog.open);
    if (nearby) prompt.textContent = nearby.label;
  }

  function currentRegionIndex() {
    return Math.max(0, Math.min(regions.length - 1, Math.floor(player.x / ZONE_WIDTH)));
  }

  function canEnterBoss() {
    if (allRegionsComplete()) return true;
    notify("The Grand Observatory requires all eight Knowledge Seals.");
    status.textContent = "Restore all eight regions and collect every Knowledge Seal before entering the Observatory.";
    return false;
  }

  function interact() {
    if (!gameEnabled || paused || MODALS.some(dialog => dialog.open) || !nearby) return;
    if (nearby.type === "npc") {
      openNPC(nearby.region);
    } else if (nearby.type === "challenge") {
      if (!getCompleted(completedId(nearby.region, "spoken"))) {
        status.textContent = `Speak with ${nearby.region.npc} first to receive the mission.`;
        notify(`Speak with ${nearby.region.npc} before attempting this challenge.`);
        return;
      }
      openRegionChallenge(nearby.region);
    } else if (nearby.type === "project") {
      if (!getCompleted(completedId(nearby.region, "spoken"))) {
        notify(`Speak with ${nearby.region.npc} to begin the project mission.`);
        return;
      }
      openRegionChallenge(nearby.region, { projectIndex: nearby.projectIndex });
    } else if (nearby.type === "experience") {
      collectExperience(nearby.experienceIndex);
    } else if (nearby.type === "math") {
      if (!getCompleted(completedId(nearby.region, "spoken"))) {
        notify(`Speak with ${nearby.region.npc} to begin the mathematics mission.`);
        return;
      }
      openRegionChallenge(nearby.region, { mathRoom: nearby.mathRoom });
    } else if (nearby.type === "info") {
      openInformation(nearby.region);
    } else if (nearby.type === "boss") {
      if (canEnterBoss()) openBossChallenge();
    }
  }

  function collectExperience(index) {
    const experience = experiences[index];
    if (!experience) return;
    const id = `citadel-experience-document-${experience.id}`;
    if (getCollected(id)) {
      notify(`${experience.title} document already collected.`);
      return;
    }
    state.collected[id] = true;
    awardXP(10);
    saveProgress();
    const stop = stage.querySelector(`[data-citadel-experience="${index}"]`);
    stop.classList.add("is-collected", "citadel-collected");
    notify(`Experience document collected: ${experience.title} · ${experience.date}.`, 3400);
    updateProgress();
  }

  function openBossChallenge() {
    const nextIndex = bossStages.findIndex((_, index) => !bossStageDone(index));
    if (nextIndex < 0) {
      bossResult.textContent = "All four trials are complete. The Observatory door is open.";
      notify("The Grand Observatory is restored. Reach its glowing door.");
      return;
    }
    const trial = bossStages[nextIndex];
    bossProgress.textContent = `${trial.title} · STAGE ${nextIndex + 1} OF 4`;
    bossQuestion.textContent = trial.question;
    bossResult.textContent = "Choose an answer based on the portfolio.";
    bossAnswers.replaceChildren();
    trial.answers.forEach((answer, index) => {
      const button = makeElement("button", "", answer);
      button.type = "button";
      button.addEventListener("click", () => answerBossStage(nextIndex, index, button));
      bossAnswers.append(button);
    });
    if (!bossDialog.open) bossDialog.showModal();
  }

  function answerBossStage(stageIndex, answerIndex, button) {
    const trial = bossStages[stageIndex];
    if (bossStageDone(stageIndex)) return;
    if (answerIndex !== trial.correct) {
      button.classList.add("is-wrong");
      bossResult.textContent = "Not quite. Review the portfolio information and try again.";
      return;
    }
    button.classList.add("is-correct");
    bossAnswers.querySelectorAll("button").forEach(answer => { answer.disabled = true; });
    markComplete(`citadel-boss-stage-${stageIndex + 1}`, 30);
    bossResult.textContent = trial.explanation;
    if (bossDoneCount() === bossStages.length) {
      markComplete("citadel-final-challenge", 60);
      if (!state.unlocked.includes("citadel-restored")) state.unlocked.push("citadel-restored");
      saveProgress();
      updateProgress();
      notify("All four trials complete. The Grand Observatory has opened!", 3800);
    } else {
      saveProgress();
      window.setTimeout(() => {
        if (bossDialog.open) openBossChallenge();
      }, 1000);
    }
    updateProgress();
  }

  function checkObservatoryDoor() {
    const x = Number(bossDoor.dataset.x);
    const touchingDoor = player.x + 58 >= x && player.x <= x + 145;
    if (!touchingDoor) endingDismissed = false;
    if (!allRegionsComplete() || !finalChallengeComplete() || !touchingDoor || endingDismissed || endingDialog.open) return;
    if (!getCompleted("citadel-restored")) {
      markComplete("citadel-restored", 100);
      saveProgress();
    }
    updateProgress();
    endingDialog.showModal();
  }

  function startJump() {
    if (gameEnabled && !paused && !MODALS.some(dialog => dialog.open)) player.jump();
  }

  function bindTouch(selector, key) {
    const button = stage.querySelector(selector);
    if (!button) return;
    const down = event => {
      event.preventDefault();
      keys.add(key);
    };
    const up = event => {
      event.preventDefault();
      keys.delete(key);
    };
    button.addEventListener("pointerdown", down);
    button.addEventListener("pointerup", up);
    button.addEventListener("pointercancel", up);
    button.addEventListener("pointerleave", up);
  }

  launchButton.addEventListener("click", () => setMode(true));
  closeButton.addEventListener("click", () => setMode(false));
  returnButton.addEventListener("click", () => {
    if (pauseDialog.open) pauseDialog.close();
    setMode(false);
  });
  npcChallengeButton.addEventListener("click", () => {
    if (npcDialog.open) npcDialog.close();
    openRegionChallenge(activeRegion);
  });
  mapButton.addEventListener("click", () => {
    renderMap();
    mapResult.textContent = "";
    if (!mapDialog.open) mapDialog.showModal();
  });
  journalButton.addEventListener("click", () => {
    renderJournal();
    if (!journalDialog.open) journalDialog.showModal();
  });
  touchInteract.addEventListener("click", interact);
  stage.querySelector("[data-citadel-jump]").addEventListener("click", startJump);
  bindTouch("[data-citadel-left]", "arrowleft");
  bindTouch("[data-citadel-right]", "arrowright");
  stage.querySelector("[data-citadel-jump]").addEventListener("pointerdown", event => {
    event.preventDefault();
    startJump();
  });
  pauseDialog.addEventListener("close", () => { paused = false; });
  endingDialog.addEventListener("close", () => { endingDismissed = true; });
  challengeDialog.addEventListener("close", updateInteraction);
  npcDialog.addEventListener("close", updateInteraction);
  infoDialog.addEventListener("close", updateInteraction);
  bossDialog.addEventListener("close", updateInteraction);
  mapDialog.addEventListener("close", updateInteraction);
  journalDialog.addEventListener("close", updateInteraction);
  viewport.addEventListener("pointerdown", () => viewport.focus({ preventScroll: true }));

  window.addEventListener("keydown", event => {
    if (!gameEnabled) return;
    const key = event.key.toLowerCase();
    if (key === "escape") {
      if (MODALS.some(dialog => dialog.open)) return;
      if (!paused) {
        pauseDialog.showModal();
        paused = true;
        keys.clear();
        event.preventDefault();
      }
      return;
    }
    if (MODALS.some(dialog => dialog.open)) return;
    if (["arrowleft", "arrowright", "arrowup", "a", "d", "w", " ", "e", "shift"].includes(key)) {
      event.preventDefault();
    }
    if (event.repeat && key === "e") return;
    if (key === "e") {
      interact();
      return;
    }
    if (key === " " || key === "arrowup" || key === "w") player.jump();
    keys.add(key);
  });
  window.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());

  function loop(now) {
    if (document.hidden) {
      lastTime = now;
      requestAnimationFrame(loop);
      return;
    }
    const dt = Math.min(0.032, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    if (gameEnabled && !paused && !MODALS.some(dialog => dialog.open)) {
      const previousY = player.y;
      player.update(dt);
      resolvePlatformCollisions(previousY);
      camera.update(player.x, world.clientWidth);
      collectNearbyItems();
      updateInteraction();
      updateProgress();
      checkObservatoryDoor();
    }
    requestAnimationFrame(loop);
  }

  const accessAvailable = hasAccess();
  launchButton.disabled = !accessAvailable;
  landingLock.hidden = accessAvailable;
  if (!accessAvailable) launchButton.textContent = "COMPLETE ADVENTURE 03 TO UNLOCK";
  updateProgress();
  const query = new URLSearchParams(window.location.search);
  if (query.get("adventure") === "04") {
    if (accessAvailable) setMode(true);
    else {
      lockPanel.hidden = false;
      stage.hidden = false;
      landing.hidden = true;
    }
  }
  requestAnimationFrame(loop);
}
