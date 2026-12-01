export function createCitadelMissions({
  state,
  questionNode,
  answersNode,
  contentNode,
  resultNode,
  save,
  markComplete,
  onRegionComplete,
  hasCollected,
  notify
}) {
  const completed = id => state.completed.includes(id);
  const regionTask = (region, name) => `citadel-${region.id}-${name}`;
  const button = (label, action, className = "") => {
    const element = document.createElement("button");
    element.type = "button";
    element.className = className;
    element.textContent = label;
    element.addEventListener("click", action);
    return element;
  };
  const paragraph = (text, className = "") => {
    const element = document.createElement("p");
    element.className = className;
    element.textContent = text;
    return element;
  };

  function prepare(region, heading, prompt) {
    questionNode.hidden = false;
    answersNode.hidden = true;
    contentNode.hidden = false;
    contentNode.replaceChildren();
    resultNode.textContent = "";
    questionNode.textContent = prompt;
    const headingNode = document.createElement("p");
    headingNode.className = "eyebrow";
    headingNode.textContent = heading;
    contentNode.append(headingNode);
  }

  function finishTask(region, task, xp = 15) {
    if (!markComplete(regionTask(region, task), xp)) return false;
    save();
    return true;
  }

  function finishRegion(region, message) {
    onRegionComplete(region);
    if (message) notify(message, 3200);
  }

  function collectProgress(region, ids) {
    const collected = ids.filter(hasCollected).length;
    contentNode.append(paragraph(`Required discoveries: ${collected}/${ids.length}.`));
    if (collected !== ids.length) {
      contentNode.append(paragraph("Explore the region and collect the remaining glowing items before continuing.", "citadel-minigame__fact"));
      return false;
    }
    return true;
  }

  function openMemoryGame(region) {
    const fragments = Array.from({ length: 6 }, (_, index) => `citadel-memory-fragment-${index + 1}`);
    prepare(region, "MEMORY MATCHING · IDENTITY SEAL", "Collect six memory fragments, then pair each portfolio topic with its matching fact.");
    if (!collectProgress(region, fragments)) return;
    if (completed(regionTask(region, "memory-pairs"))) {
      contentNode.append(paragraph("All three memory pairs are matched. The Identity Seal is ready."));
      finishRegion(region);
      return;
    }
    const pairs = [
      ["Interests", "Mathematics, AI & machine learning"],
      ["Study", "Computer Science"],
      ["Academic profile", "3 A* and 1 A · STEP SS · TMUA 9"]
    ];
    const cards = [];
    pairs.forEach(([left, right], pairIndex) => {
      cards.push({ pair: String(pairIndex), text: left });
      cards.push({ pair: String(pairIndex), text: right });
    });
    for (let index = cards.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [cards[index], cards[swap]] = [cards[swap], cards[index]];
    }
    const board = document.createElement("div");
    board.className = "citadel-minigame__cards";
    let selected = [];
    let locked = false;
    cards.forEach((card, index) => {
      const id = regionTask(region, `memory-pair-${card.pair}`);
      const tile = button("Reveal memory", () => {
        if (locked || tile.disabled || tile.classList.contains("is-matched")) return;
        tile.textContent = card.text;
        tile.classList.add("is-selected");
        selected.push({ tile, card, index });
        if (selected.length !== 2) return;
        const [first, second] = selected;
        if (first.card.pair === second.card.pair && first.index !== second.index) {
          first.tile.classList.remove("is-selected");
          second.tile.classList.remove("is-selected");
          first.tile.classList.add("is-matched");
          second.tile.classList.add("is-matched");
          first.tile.disabled = true;
          second.tile.disabled = true;
          selected = [];
          if (!completed(id)) {
            markComplete(id, 5);
            save();
          }
          if (pairs.every((_, pairIndex) => completed(regionTask(region, `memory-pair-${pairIndex}`)))) {
            finishTask(region, "memory-pairs", 20);
            resultNode.textContent = "All portfolio facts matched. The Identity Seal has appeared.";
            finishRegion(region);
          }
        } else {
          locked = true;
          window.setTimeout(() => {
            first.tile.textContent = "Reveal memory";
            second.tile.textContent = "Reveal memory";
            first.tile.classList.remove("is-selected");
            second.tile.classList.remove("is-selected");
            selected = [];
            locked = false;
          }, 700);
        }
      }, "citadel-minigame__cards-button");
      if (completed(id)) {
        tile.textContent = card.text;
        tile.classList.add("is-matched");
        tile.disabled = true;
      }
      board.append(tile);
    });
    contentNode.append(board, paragraph("Find all three related pairs. Matched cards stay revealed."));
  }

  const projects = [
    {
      title: "Building the Logic Gates",
      clue: "Digital electronics and combining logic gates to construct basic logic circuits.",
      answers: ["Building the Logic Gates", "Hour of AI", "Robotics"],
      correct: 0,
      href: "projects.html#logic-gates"
    },
    {
      title: "Hour of AI",
      clue: "An educational outreach activity introducing young learners to coding and Artificial Intelligence through interactive games.",
      answers: ["Robotics", "Building the Logic Gates", "Hour of AI"],
      correct: 2,
      href: "projects.html#hour-ai"
    },
    {
      title: "Robotics",
      clue: "Programming third-generation LEGO robots for sensor-guided route navigation and motor control.",
      answers: ["Hour of AI", "Robotics", "Building the Logic Gates"],
      correct: 1,
      href: "projects.html#robotics"
    }
  ];

  function openProjectStation(region, stationIndex) {
    const index = Number(stationIndex);
    const project = projects[index];
    if (!project) return;
    const components = projects.map((_, projectIndex) => `citadel-project-component-${projectIndex + 1}`);
    const activeId = regionTask(region, `project-active-${index + 1}`);
    prepare(region, "INVENTION REPAIR · CREATION SEAL", project.title);
    if (!collectProgress(region, components)) return;
    contentNode.append(paragraph(project.clue, "citadel-minigame__fact"));
    if (completed(activeId)) {
      const link = document.createElement("a");
      link.className = "citadel-portfolio-link";
      link.href = project.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = `VIEW ${project.title.toUpperCase()} ↗`;
      contentNode.append(paragraph("This project station is repaired and its portfolio section is available."), link);
      return;
    }
    const choices = document.createElement("div");
    choices.className = "citadel-minigame__choices";
    project.answers.forEach((answer, answerIndex) => {
      choices.append(button(answer, () => {
        if (answerIndex !== project.correct) {
          resultNode.textContent = "That component does not belong here. Check the project clue and try again.";
          return;
        }
        markComplete(activeId, 10);
        save();
        resultNode.textContent = `${project.title} repaired. Its full project page is now ready to explore.`;
        choices.querySelectorAll("button").forEach(option => { option.disabled = true; });
        if (projects.every((_, projectIndex) => completed(regionTask(region, `project-active-${projectIndex + 1}`)))) {
          finishTask(region, "challenge", 25);
          finishRegion(region, "All three project displays are active. The Creation Seal has appeared.");
        }
        const link = document.createElement("a");
        link.className = "citadel-portfolio-link";
        link.href = project.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = `VIEW ${project.title.toUpperCase()} ↗`;
        contentNode.append(link);
      }));
    });
    contentNode.append(choices);
  }

  function openProjectOverview(region) {
    prepare(region, "COLLECT, MATCH & REPAIR · CREATION SEAL", "Collect each missing component and activate the three project displays. Each project station has its own matching clue.");
    projects.forEach((project, index) => {
      const componentId = `citadel-project-component-${index + 1}`;
      const activeId = regionTask(region, `project-active-${index + 1}`);
      contentNode.append(paragraph(
        `${project.title}: component ${hasCollected(componentId) ? "collected" : "missing"} · display ${completed(activeId) ? "active" : "inactive"}.`,
        "citadel-minigame__fact"
      ));
    });
  }

  const researchSteps = ["QUESTION", "DATA", "METHOD", "RESULTS", "CONCLUSION"];
  const researchCases = [
    {
      id: "leakage",
      title: "DATA LEAKAGE INVESTIGATION",
      question: "The study defines TargetLeak = SalePrice / (GrLivArea + 1). Which leakage scenario is this?",
      answers: ["Target leakage", "Preprocessing leakage", "Temporal leakage"],
      correct: 0,
      explanation: "The injected feature directly uses the target, SalePrice, so this is target leakage."
    },
    {
      id: "renewable",
      title: "RENEWABLE ENERGY INVESTIGATION",
      question: "Which reported evaluation belongs to the Tomorrow's Scientists 2025 research page?",
      answers: ["Test R² 0.9987 and MAE 47.57", "Test R² 0.75 and MAE 12.4", "Test R² 1.0 and MAE 0"],
      correct: 0,
      explanation: "The page reports Test R² 0.9987 and mean absolute error 47.57. No additional results are inferred here."
    }
  ];

  function openResearchVault(region) {
    const evidence = Array.from({ length: 4 }, (_, index) => `citadel-research-evidence-${index + 1}`);
    prepare(region, "DETECTIVE INVESTIGATION · DISCOVERY SEAL", "Reconstruct the research process, investigate data leakage and examine the documented renewable-energy results.");
    if (!collectProgress(region, evidence)) return;
    const stages = [
      { id: "research-sequence", label: "Research process sequence" },
      ...researchCases.map(item => ({ id: `research-${item.id}`, label: item.title }))
    ];
    const nextStage = stages.find(item => !completed(regionTask(region, item.id)));
    if (!nextStage) {
      contentNode.append(paragraph("All investigation files are resolved. The full Research Archive is available at the Portfolio station."));
      finishTask(region, "challenge", 25);
      finishRegion(region);
      return;
    }
    contentNode.append(paragraph(`Investigation stage: ${nextStage.label}.`, "citadel-minigame__fact"));
    if (nextStage.id === "research-sequence") {
      const stageBox = document.createElement("div");
      stageBox.className = "citadel-minigame__stage";
      const order = [...researchSteps].sort(() => Math.random() - 0.5);
      const selected = [];
      const display = paragraph("Selected order: —", "citadel-minigame__fact");
      const finishSequence = () => {
        if (selected.length !== researchSteps.length) return;
        const isCorrect = selected.every((stage, index) => stage === researchSteps[index]);
        if (!isCorrect) {
          selected.length = 0;
          display.textContent = "That sequence is out of order. Start again: Question → Data → Method → Results → Conclusion.";
          stageBox.querySelectorAll("button").forEach(choice => { choice.disabled = false; });
          return;
        }
        finishTask(region, "research-sequence", 15);
        resultNode.textContent = "Research process reconstructed in the correct order.";
        openResearchVault(region);
      };
      order.forEach(label => {
        const choice = button(label, event => {
          selected.push(label);
          event.currentTarget.disabled = true;
          display.textContent = `Selected order: ${selected.join(" → ")}`;
          finishSequence();
        });
        stageBox.append(choice);
      });
      const restore = button("START AGAIN", () => {
        selected.length = 0;
        display.textContent = "Selected order: —";
        stageBox.querySelectorAll("button").forEach(choice => { choice.disabled = false; });
      });
      stageBox.append(restore);
      contentNode.append(stageBox, display);
      return;
    }
    const investigation = researchCases.find(item => `research-${item.id}` === nextStage.id);
    if (!investigation) return;
    contentNode.append(paragraph(investigation.question, "citadel-minigame__fact"));
    const choices = document.createElement("div");
    choices.className = "citadel-minigame__choices";
    investigation.answers.forEach((answer, index) => {
      choices.append(button(answer, () => {
        if (index !== investigation.correct) {
          resultNode.textContent = "The evidence does not support that answer. Review the station and try again.";
          return;
        }
        finishTask(region, `research-${investigation.id}`, 15);
        resultNode.textContent = investigation.explanation;
        if (investigation.id === "renewable") {
          contentNode.append(paragraph("The page documents publicly available Kaggle data, installed capacity, excess energy, consumption rates, engineered features, Random Forest regression and the reported evaluation above.", "citadel-minigame__fact"));
        }
        if (stages.every(item => completed(regionTask(region, item.id)))) {
          finishTask(region, "challenge", 25);
          finishRegion(region, "The investigations are complete. The Discovery Seal has appeared.");
        } else {
          window.setTimeout(() => openResearchVault(region), 850);
        }
      }));
    });
    contentNode.append(choices);
  }

  const experiences = [
    { id: "cambridge", title: "Advanced Research Programme in Computer Science and Artificial Intelligence", date: "Not stated", fact: "Programme led by a Cambridge professor." },
    { id: "prague", title: "17th International Conference on Engineering and Natural Sciences", date: "May 3–7, 2025", fact: "Oral presentation in Prague, Czechia." },
    { id: "tomorrow", title: "Tomorrow's Scientists 2025", date: "2025", fact: "Renewable-energy storage research using machine learning." },
    { id: "proposal", title: "Supervised research proposal on data leakage", date: "Not stated", fact: "Developed under a Cambridge professor and a mathematics supervisor." }
  ];

  function openExperienceTimeline(region) {
    const documents = experiences.map(item => `citadel-experience-document-${item.id}`);
    prepare(region, "WORLD MAP · EXPERIENCE SEAL", "Visit every documented research destination, collect its experience document and place it in the correct date category.");
    if (!collectProgress(region, documents)) return;
    if (completed(regionTask(region, "experience-timeline"))) {
      contentNode.append(paragraph("All destination documents are filed. The complete Research Experience archive is available."));
      finishTask(region, "challenge", 20);
      finishRegion(region);
      return;
    }
    let step = experiences.findIndex((_, index) => !completed(regionTask(region, `experience-date-${index + 1}`)));
    if (step < 0) {
      finishTask(region, "experience-timeline", 20);
      finishTask(region, "challenge", 20);
      finishRegion(region, "Research Experience archive restored.");
      return;
    }
    const timeline = document.createElement("div");
    timeline.className = "citadel-minigame__stage";
    const prompt = paragraph("", "citadel-minigame__fact");
    const renderStep = () => {
      if (step >= experiences.length) {
        finishTask(region, "experience-timeline", 20);
        resultNode.textContent = "Experience timeline categories are complete. Dates not published on the portfolio were left unspecified.";
        finishTask(region, "challenge", 20);
        finishRegion(region, "Research Experience archive restored.");
        return;
      }
      const item = experiences[step];
      prompt.textContent = `Place “${item.title}” (${item.fact}) into its documented date category.`;
      timeline.replaceChildren(
        button("2025 / dated event", () => choose("dated")),
        button("Date not stated", () => choose("undated"))
      );
    };
    const choose = answer => {
      const item = experiences[step];
      const correct = item.date === "Not stated" ? "undated" : "dated";
      if (answer !== correct) {
        resultNode.textContent = "The portfolio does not support that date category. Try again.";
        return;
      }
      finishTask(region, `experience-date-${step + 1}`, 4);
      step += 1;
      resultNode.textContent = `${item.title}: ${item.date}.`;
      renderStep();
    };
    contentNode.append(prompt, timeline);
    renderStep();
  }

  const credentials = [
    { name: "SAT", prompt: "What SAT score is listed?", answers: ["1470", "1500", "1530"], correct: 2 },
    { name: "A-levels", prompt: "Which A-level profile is recorded?", answers: ["1 A* · 3 A", "2 A* · 2 A", "3 A* · 1 A"], correct: 2 },
    { name: "STEP", prompt: "What STEP result is listed?", answers: ["SS", "S", "9"], correct: 0 },
    { name: "TMUA", prompt: "What TMUA score is listed?", answers: ["9", "8", "SS"], correct: 0 },
    { name: "Music Diploma", prompt: "What distinction is recorded for the Music Diploma?", answers: ["Distinction", "Merit", "Gold Medal"], correct: 0 },
    { name: "High School Diploma", prompt: "What recognition is recorded for the High School Diploma?", answers: ["Gold Medal", "Silver Medal", "Distinction"], correct: 0 }
  ];

  function openCredentialMatch(region) {
    const items = credentials.map((_, index) => `citadel-credential-${index + 1}`);
    prepare(region, "TREASURE HUNT · EXCELLENCE SEAL", "Collect the six real credential cards, then match each qualification to its recorded result.");
    if (!collectProgress(region, items)) return;
    const index = credentials.findIndex((_, itemIndex) => !completed(regionTask(region, `credential-${itemIndex + 1}`)));
    if (index < 0) {
      finishTask(region, "challenge", 20);
      finishRegion(region);
      return;
    }
    const credential = credentials[index];
    contentNode.append(paragraph(`Credential ${index + 1}/${credentials.length} · ${credential.name}`, "citadel-minigame__fact"));
    contentNode.append(paragraph(credential.prompt));
    const choices = document.createElement("div");
    choices.className = "citadel-minigame__choices";
    credential.answers.forEach((answer, answerIndex) => {
      choices.append(button(answer, () => {
        if (answerIndex !== credential.correct) {
          resultNode.textContent = "That result does not match the portfolio record. Try again.";
          return;
        }
        finishTask(region, `credential-${index + 1}`, 5);
        resultNode.textContent = `${credential.name}: ${answer}.`;
        if (credentials.every((_, itemIndex) => completed(regionTask(region, `credential-${itemIndex + 1}`)))) {
          finishTask(region, "challenge", 20);
          finishRegion(region, "All credentials are matched. The Excellence Seal has appeared.");
        } else {
          window.setTimeout(() => openCredentialMatch(region), 700);
        }
      }));
    });
    contentNode.append(choices);
  }

  function openEducationChallenge(region) {
    const items = Array.from({ length: 6 }, (_, index) => `citadel-education-token-${index + 1}`);
    prepare(region, "PLATFORMING · FOUNDATION SEAL", "Reach the subject tokens on the academy platforms, then reconstruct the education record.");
    if (!collectProgress(region, items)) return;
    if (!completed(regionTask(region, "education-order"))) {
      contentNode.append(paragraph("Choose the documented education sequence shown in the resume.", "citadel-minigame__fact"));
      const choices = document.createElement("div");
      choices.className = "citadel-minigame__choices";
      [
        ["A-level subjects → High School Diploma", false],
        ["High School Diploma → A-level subjects", true],
        ["TMUA → Mathematics A-level → High School Diploma", false]
      ].forEach(([label, correct]) => {
        choices.append(button(label, () => {
          if (!correct) {
            resultNode.textContent = "Try again using the education stages listed in the resume.";
            return;
          }
          finishTask(region, "education-order", 10);
          resultNode.textContent = "Education stages arranged. Now match the recorded subject grade.";
          window.setTimeout(() => openEducationChallenge(region), 750);
        }));
      });
      contentNode.append(choices);
      return;
    }
    if (!completed(regionTask(region, "education-subjects"))) {
      contentNode.append(paragraph("Which A-level subject is listed with a grade of A (rather than A*)?"));
      const choices = document.createElement("div");
      choices.className = "citadel-minigame__choices";
      ["Physics", "Mathematics", "Chemistry"].forEach(subject => {
        choices.append(button(subject, () => {
          if (subject !== "Physics") {
            resultNode.textContent = "Check the subject-grade record in the portfolio and try again.";
            return;
          }
          finishTask(region, "education-subjects", 10);
          resultNode.textContent = "Physics is listed with grade A; Mathematics, Further Mathematics and Chemistry are A*.";
          finishTask(region, "challenge", 20);
          finishRegion(region, "Education history reconstructed. The Foundation Seal has appeared.");
        }));
      });
      contentNode.append(choices);
      return;
    }
    finishTask(region, "challenge", 20);
    finishRegion(region);
  }

  function openBasel(region) {
    const fragments = Array.from({ length: 4 }, (_, index) => `citadel-math-fragment-${index + 1}`);
    prepare(region, "ROOM A · THE BASEL PROBLEM", "Collect the sequence fragments, read the reciprocal-square series and choose its known sum.");
    if (!collectProgress(region, fragments)) return;
    contentNode.append(paragraph("1 + 1/4 + 1/9 + 1/16 + …", "citadel-minigame__fact"));
    if (completed(regionTask(region, "math-basel"))) {
      contentNode.append(paragraph("The Basel series sums to π²/6."));
      checkMathComplete(region);
      return;
    }
    const choices = document.createElement("div");
    choices.className = "citadel-minigame__choices";
    ["2", "π² / 6", "√2"].forEach(answer => {
      choices.append(button(answer, () => {
        if (answer !== "π² / 6") {
          resultNode.textContent = "Not quite. This is the sum of the reciprocals of the positive integer squares.";
          return;
        }
        finishTask(region, "math-basel", 15);
        resultNode.textContent = "Correct: the Basel series sums to π²/6. The complete explanation is in the Thinking Room.";
        checkMathComplete(region);
      }));
    });
    contentNode.append(choices);
  }

  let montyRound = null;
  function resetMonty(region) {
    montyRound = { prize: Math.floor(Math.random() * 3), selected: null, revealed: null };
    openMonty(region);
  }

  function openMonty(region) {
    prepare(region, "ROOM B · THE MONTY HALL CHALLENGE", "Choose a door. The host knows where the prize is and will reveal a goat behind an eligible unchosen door.");
    if (!montyRound) montyRound = { prize: Math.floor(Math.random() * 3), selected: null, revealed: null };
    if (montyRound.selected === null) {
      const doors = document.createElement("div");
      doors.className = "citadel-minigame__doors";
      [0, 1, 2].forEach(index => {
        doors.append(button(`DOOR ${index + 1}`, () => {
          montyRound.selected = index;
          const eligible = [0, 1, 2].filter(door => door !== index && door !== montyRound.prize);
          montyRound.revealed = eligible[Math.floor(Math.random() * eligible.length)];
          openMonty(region);
        }));
      });
      contentNode.append(doors);
      return;
    }
    const doors = document.createElement("div");
    doors.className = "citadel-minigame__doors";
    [0, 1, 2].forEach(index => {
      const label = index === montyRound.revealed ? `DOOR ${index + 1} · GOAT` : `DOOR ${index + 1}${index === montyRound.selected ? " · YOUR PICK" : ""}`;
      const door = button(label, () => {}, index === montyRound.revealed ? "is-revealed" : "");
      door.disabled = true;
      doors.append(door);
    });
    contentNode.append(
      paragraph(`The host opened Door ${montyRound.revealed + 1} and revealed a goat. Stay or switch?`, "citadel-minigame__fact"),
      doors,
      button("STAY WITH MY FIRST CHOICE", () => resolveMonty(region, false)),
      button("SWITCH TO THE OTHER CLOSED DOOR", () => resolveMonty(region, true))
    );
  }

  function resolveMonty(region, switched) {
    const selected = switched
      ? [0, 1, 2].find(door => door !== montyRound.selected && door !== montyRound.revealed)
      : montyRound.selected;
    const won = selected === montyRound.prize;
    if (switched) {
      finishTask(region, "math-monty", 15);
      resultNode.textContent = `${won ? "The switch found the prize" : "This round was unlucky"}; switching wins with probability 2/3 over repeated standard games, not every single round. Replay for a new randomized setup.`;
      checkMathComplete(region);
    } else {
      resultNode.textContent = `${won ? "You found the prize" : "The host revealed the prize"}; the original choice wins only 1/3 of the time. Try switching or replay with a new setup.`;
    }
    const replay = button("REPLAY WITH NEW DOORS", () => resetMonty(region), "citadel-minigame__action");
    contentNode.append(replay);
    montyRound = null;
  }

  function openBuffon(region) {
    prepare(region, "ROOM C · BUFFON'S NEEDLE", "Drop virtual needles across parallel lines. The crossing proportion estimates π.");
    const canvas = document.createElement("canvas");
    canvas.className = "citadel-minigame__canvas";
    canvas.width = 600;
    canvas.height = 230;
    const context = canvas.getContext("2d");
    const details = paragraph("Choose DROP NEEDLES to run 250 trials. With needle length L ≤ line spacing d, P(crossing) = 2L/(πd).", "citadel-minigame__fact");
    let runs = 0;
    const draw = (needles = []) => {
      if (!context) return;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = "rgba(228, 213, 173, .65)";
      context.lineWidth = 2;
      for (let y = 20; y < canvas.height; y += 65) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(canvas.width, y);
        context.stroke();
      }
      needles.forEach(needle => {
        context.strokeStyle = needle.crosses ? "#e4c879" : "#b9d1cf";
        context.lineWidth = 1.5;
        context.beginPath();
        context.moveTo(needle.x1, needle.y1);
        context.lineTo(needle.x2, needle.y2);
        context.stroke();
      });
    };
    const controls = document.createElement("div");
    controls.className = "citadel-minigame__stage";
    const drop = button("DROP NEEDLES", () => {
      const count = 250;
      const spacing = 65;
      const length = 50;
      let intersections = 0;
      const needles = [];
      for (let index = 0; index < count; index += 1) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const angle = Math.random() * Math.PI;
        const dx = Math.cos(angle) * length / 2;
        const dy = Math.sin(angle) * length / 2;
        const crosses = y % spacing < Math.abs(dy) || spacing - (y % spacing) < Math.abs(dy);
        if (crosses) intersections += 1;
        needles.push({ x1: x - dx, y1: y - dy, x2: x + dx, y2: y + dy, crosses });
      }
      runs += 1;
      draw(needles);
      if (intersections > 0) {
        const estimate = (2 * length * count) / (spacing * intersections);
        details.textContent = `Run ${runs}: ${intersections}/${count} needles crossed a line. Experimental π estimate: ${estimate.toFixed(3)}. The estimate varies between runs.`;
        finishTask(region, "math-buffon", 15);
        resultNode.textContent = "The simulation uses the documented Buffon's Needle relationship; the experimental estimate varies with random samples.";
        checkMathComplete(region);
      } else {
        details.textContent = "No intersections in this batch; repeat the simulation to estimate π.";
      }
    }, "citadel-minigame__action");
    const reset = button("RESET", () => {
      runs = 0;
      details.textContent = "Simulation reset. Drop another batch to estimate π.";
      draw();
    });
    const repeat = button("REPEAT", () => drop.click());
    controls.append(drop, repeat, reset);
    draw();
    contentNode.append(details, canvas, controls);
  }

  function checkMathComplete(region) {
    if (["math-basel", "math-monty", "math-buffon"].every(task => completed(regionTask(region, task)))) {
      finishTask(region, "challenge", 30);
      finishRegion(region, "All three mathematical rooms are complete. The Reasoning Seal has appeared.");
    }
  }

  function openMathOverview(region) {
    prepare(region, "THREE MATHEMATICAL ROOMS · REASONING SEAL", "Explore the Basel Problem, Monty Hall and Buffon's Needle rooms. Each room has a separate interactive challenge.");
    [
      ["Basel Problem", "basel"],
      ["Monty Hall Challenge", "monty"],
      ["Buffon's Needle", "buffon"]
    ].forEach(([label, room]) => {
      const action = button(`ENTER ${label.toUpperCase()}`, () => open(region, { mathRoom: room }));
      contentNode.append(action);
    });
    contentNode.append(paragraph("All four sequence fragments are collected. Choose a room to begin its challenge.", "citadel-minigame__fact"));
  }

  function openCVAssembly(region) {
    const fragments = ["profile", "education", "achievements", "projects", "research-experience", "academic-recognition"];
    const ids = fragments.map((_, index) => `citadel-cv-fragment-${index + 1}`);
    prepare(region, "DOCUMENT RECONSTRUCTION · AMBITION SEAL", "Collect the six CV fragments, then arrange the sections in the order used by the original resume.");
    if (!collectProgress(region, ids)) return;
    const nextIndex = fragments.findIndex((_, index) => !completed(regionTask(region, `cv-order-${index + 1}`)));
    if (nextIndex < 0) {
      const link = document.createElement("a");
      link.className = "citadel-portfolio-link";
      link.href = "resume.html";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "VIEW FULL RESUME ↗";
      contentNode.append(paragraph("The document is assembled from the resume's actual section order."), link);
      finishTask(region, "challenge", 25);
      finishRegion(region);
      return;
    }
    const expected = fragments[nextIndex];
    const display = fragments.map(item => item.replaceAll("-", " ")).join(" · ");
    contentNode.append(paragraph(`Choose section ${nextIndex + 1} of ${fragments.length}. The resume sections are: ${display}.`, "citadel-minigame__fact"));
    const choices = document.createElement("div");
    choices.className = "citadel-minigame__choices";
    fragments.forEach(item => {
      if (completed(regionTask(region, `cv-order-${fragments.indexOf(item) + 1}`))) return;
      choices.append(button(item.replaceAll("-", " "), () => {
        if (item !== expected) {
          resultNode.textContent = "That section is not next in the resume. Check the original resume structure and retry.";
          return;
        }
        finishTask(region, `cv-order-${nextIndex + 1}`, 4);
        resultNode.textContent = `${item.replaceAll("-", " ")} placed.`;
        window.setTimeout(() => openCVAssembly(region), 600);
      }));
    });
    contentNode.append(choices);
  }

  function open(region, options = {}) {
    if (region.id === "memory-archives") return openMemoryGame(region);
    if (region.id === "inventors-kingdom") {
      return Number.isInteger(options.projectIndex)
        ? openProjectStation(region, options.projectIndex)
        : openProjectOverview(region);
    }
    if (region.id === "research-vault") return openResearchVault(region);
    if (region.id === "expedition-grounds") return openExperienceTimeline(region);
    if (region.id === "hall-of-distinctions") return openCredentialMatch(region);
    if (region.id === "scholars-journey") return openEducationChallenge(region);
    if (region.id === "mathematical-dimension") {
      const fragments = Array.from({ length: 4 }, (_, index) => `citadel-math-fragment-${index + 1}`);
      if (!collectProgress(region, fragments)) return;
      if (options.mathRoom === "monty") return openMonty(region);
      if (options.mathRoom === "buffon") return openBuffon(region);
      if (options.mathRoom === "basel") return openBasel(region);
      return openMathOverview(region);
    }
    if (region.id === "final-ascent") return openCVAssembly(region);
  }

  return { open, openExperienceTimeline };
}
