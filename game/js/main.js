import {loadReturnSnapshot,loadState,preserveReturnSnapshot,registerReturnSnapshot,restoreSharedState,saveState} from "./storage.js?v=20261205";
import {levelForXP,xpForNext} from "./engine.js";
import {Player} from "./player.js?v=20261205";
import {Companion} from "./companion.js";
import {Camera} from "./camera.js";

const stage=document.querySelector("#launch-meadow");
if(!stage){
  // Adventure mode is only mounted on the Home page.
}else{
  let toggle=document.querySelector(".adventure-toggle");
  if(!toggle){
    toggle=document.createElement("button");
    toggle.type="button";
    toggle.className="adventure-toggle";
    toggle.textContent="Adventure";
    const header=document.querySelector(".header-bar");
    if(header)header.insertBefore(toggle,header.querySelector(".nav-toggle"));
  }
  const closeButton=stage.querySelector(".adventure-close");
  const pauseDialog=stage.querySelector(".game-pause");
  const viewport=stage.querySelector(".adventure-viewport");
  const world=stage.querySelector(".adventure-world");
  const character=stage.querySelector(".student-character");
  const companionElement=stage.querySelector(".companion-robot");
  const gate=stage.querySelector(".adventure-gate");
  const guideText=stage.querySelector("[data-meadow-guide-text]");
  const discoveryBadges=[...stage.querySelectorAll("[data-discovery-badge]")];
  const interaction=stage.querySelector("[data-meadow-interaction]");
  const panel=stage.querySelector("[data-discovery-panel]");
  const panelTitle=stage.querySelector("[data-panel-title]");
  const panelEyebrow=stage.querySelector("[data-panel-eyebrow]");
  const panelDescription=stage.querySelector("[data-panel-description]");
  const panelLink=stage.querySelector("[data-panel-link]");
  const completionPanel=stage.querySelector("[data-completion-panel]");
  const completionClose=stage.querySelector("[data-completion-close]");
  const completionContinue=stage.querySelector("[data-completion-continue]");
  const completionReplay=stage.querySelector("[data-completion-replay]");
  const completionSecret=stage.querySelector("[data-completion-secret]");
  const firstQuestion=stage.querySelector("[data-first-question]");
  const secretGrove=stage.querySelector("[data-secret-area]");
  const core=stage.querySelector("[data-restoration-core]");
  const coreSlots=[...stage.querySelectorAll("[data-core-slot]")];
  const fragments=[...stage.querySelectorAll("[data-fragment]")];
  const roboticsParts=[...stage.querySelectorAll("[data-robotics-part]")];
  const challengePanel=stage.querySelector("[data-challenge-panel]");
  const challengeTitle=stage.querySelector("[data-challenge-title]");
  const challengeFeedback=stage.querySelector("[data-challenge-feedback]");
  const logicInputs=[...stage.querySelectorAll("[data-logic-input]")];
  const logicOutput=stage.querySelector("[data-logic-output]");
  const aiChoices=[...stage.querySelectorAll("[data-ai-choice]")];
  const roboticsChoices=[...stage.querySelectorAll("[data-robotics-choice]")];
  const challengeViews=[...stage.querySelectorAll("[data-challenge-view]")];
  const gameObjective=stage.querySelector("[data-game-objective]");
  const toast=stage.querySelector("[data-meadow-toast]");
  const coins=[...stage.querySelectorAll("[data-coin]")];
  const platforms=[...stage.querySelectorAll("[data-meadow-platform]")].map(platform=>{
    const landingY=Number(platform.dataset.landingY);
    platform.style.left=Number(platform.dataset.x)+"px";
    platform.style.width=Number(platform.dataset.width)+"px";
    platform.style.bottom=(78+landingY-18)+"px";
    return {element:platform,left:Number(platform.dataset.x),width:Number(platform.dataset.width),landingY};
  });
  platforms.push(...[...stage.querySelectorAll("[data-discovery]")].map(card=>{
    const style=getComputedStyle(card);
    card.style.left=Number(card.dataset.x)+"px";
    const height=card.offsetHeight||Number.parseFloat(style.height);
    const bottom=Number.parseFloat(style.bottom);
    return {
      element:card,
      left:Number(card.dataset.x),
      width:card.offsetWidth||Number.parseFloat(style.width),
      landingY:bottom+height-78
    };
  }));
  const returnSnapshot=loadReturnSnapshot("01");
  let state=returnSnapshot?.shared?restoreSharedState(returnSnapshot.shared):loadState();
  if(returnSnapshot?.shared)saveState(state);
  const keys=new Set();
  const savedQuest=returnSnapshot?.quest||{};
  let enabled=false;
  let paused=false;
  let lastTime=performance.now();
  let nearDiscovery=null;
  let nearSecret=false;
  let nearCore=false;
  let nearGate=false;
  let activeProjectId=null;
  let completionDismissed=false;
  let toastTimer=null;
  const adventureTwoUrl="projects.html?adventure=02#inventors-workshop";
  const discoveryData={
    "logic-gates":{
      title:"Building the Logic Gates",
      description:"Working collaboratively as a team, we explored the foundations of digital electronics by building logic gates and combining them to construct basic logic circuits.",
      link:"projects.html#logic-gates"
    },
    "hour-ai":{
      title:"Hour of AI",
      description:"Hour of AI was an educational outreach activity designed to introduce curious students to coding and Artificial Intelligence in an engaging and accessible way. Through interactive games, we helped young learners explore basic programming concepts and understand how AI can be used in everyday applications.",
      link:"projects.html#hour-ai"
    },
    "robotics":{
      title:"Robotics",
      description:"Programming third-generation LEGO robots to navigate routes using sensors and motor control.",
      link:"projects.html#robotics"
    }
  };
  const fragmentIds=Object.keys(discoveryData);
  const quest={
    logicInputs:Array.isArray(savedQuest.logicInputs)?[0,1].map(index=>savedQuest.logicInputs[index]===true):[false,false],
    logicSolved:savedQuest.logicSolved===true||state.discoveries.includes("logic-gates"),
    aiPatternSolved:savedQuest.aiPatternSolved===true||state.discoveries.includes("hour-ai"),
    roboticsParts:Array.isArray(savedQuest.roboticsParts)
      ?["head","body","wheels"].map((_,index)=>savedQuest.roboticsParts[index]===true)
      :state.discoveries.includes("robotics")?[true,true,true]:[false,false,false],
    roboticsActivated:savedQuest.roboticsActivated===true||state.discoveries.includes("robotics"),
    coreSlots:Array.isArray(savedQuest.coreSlots)
      ?fragmentIds.map((_,index)=>savedQuest.coreSlots[index]===true)
      :state.completed.includes("launch-meadow")&&fragmentIds.every(id=>state.discoveries.includes(id))
        ?[true,true,true]:[false,false,false]
  };
  const stationNames={
    "logic-gates":"Logic Gates",
    "hour-ai":"Hour of AI",
    "robotics":"Robotics Project"
  };

  const player=new Player(character,viewport);
  if(Number.isFinite(returnSnapshot?.player?.x))player.x=Math.max(20,returnSnapshot.player.x);
  if(Number.isFinite(returnSnapshot?.player?.y))player.y=Math.max(0,returnSnapshot.player.y);
  if(Number.isFinite(returnSnapshot?.player?.vx))player.vx=returnSnapshot.player.vx;
  if(Number.isFinite(returnSnapshot?.player?.vy))player.vy=returnSnapshot.player.vy;
  if(returnSnapshot?.player?.facing===-1||returnSnapshot?.player?.facing===1)player.facing=returnSnapshot.player.facing;
  player.grounded=returnSnapshot?.player?.grounded!==false;
  player.render();
  const companion=new Companion(companionElement);
  const camera=new Camera(viewport,world);
  player.setKeys(keys);
  let landingEffectTimer=null;
  let jumpHoldTimer=0;

  function requestJump(){
    if(player.grounded){
      player.jump(16.2);
      jumpHoldTimer=.25;
    }
  }

  function playLandingEffect(){
    window.clearTimeout(landingEffectTimer);
    character.classList.remove("is-landing");
    void character.offsetWidth;
    character.classList.add("is-landing");
    landingEffectTimer=window.setTimeout(()=>character.classList.remove("is-landing"),260);
  }


  function renderHUD(){
    const level=levelForXP(state.xp);
    state.level=level;
    const levelNode=document.querySelector("[data-game-level]");
    const xpNode=document.querySelector("[data-game-xp]");
    const bar=document.querySelector("[data-game-xp-bar]");
    const coinCounter=stage.querySelector("[data-game-coins]");
    const discoveries=stage.querySelector("[data-game-discoveries]");
    const treeProgress=stage.querySelector("[data-tree-progress]");
    const roboticsProgress=stage.querySelector("[data-robotics-progress]");
    if(levelNode)levelNode.textContent=String(level).padStart(2,"0");
    if(xpNode)xpNode.textContent=state.xp+" XP";
    if(bar){
      const start=level===1?0:(level===2?100:level===3?250:level===4?450:700);
      const next=xpForNext(level);
      bar.style.width=next>start?Math.min(100,Math.round((state.xp-start)/(next-start)*100))+"%":"100%";
    }
    const discoveryCount=completedDiscoveryCount();
    const discoveryTotal=fragmentIds.length;
    if(coinCounter)coinCounter.textContent="Coins "+countCoins()+" / "+coins.length;
    if(discoveries)discoveries.textContent="Discoveries "+discoveryCount+" / "+discoveryTotal;
    if(treeProgress)treeProgress.textContent="Discoveries "+discoveryCount+" / "+discoveryTotal+" · Trees "+discoveryCount+" / "+discoveryTotal;
    if(roboticsProgress){
      roboticsProgress.textContent=quest.roboticsActivated?"Robotics question complete":"Robotics question ready";
      roboticsProgress.hidden=!state.discoveries.includes("hour-ai")||state.discoveries.includes("robotics");
    }
    updateGateState();
    updateStationEnvironment();
    updateGuide();
  }

  function showToast(message){
    if(!toast)return;
    window.clearTimeout(toastTimer);
    toast.textContent=message;
    toast.hidden=false;
    toast.classList.remove("is-visible");
    requestAnimationFrame(()=>toast.classList.add("is-visible"));
    toastTimer=window.setTimeout(()=>{
      toast.classList.remove("is-visible");
      window.setTimeout(()=>{toast.hidden=true},220);
    },2400);
  }

  function stopPlayer(){
    keys.clear();
    jumpHoldTimer=0;
    player.vx=0;
    player.state=player.grounded?"idle":player.vy>0?"jumping":"falling";
    player.render();
  }

  function award(id,xp){
    if(state.collected[id])return;
    state.collected[id]=true;
    state.xp+=xp;
    saveState(state);
    renderHUD();
    companion.react();
  }

  function countCoins(){
    return coins.filter(coin=>state.collected[coin.dataset.coin]).length;
  }

  function completedDiscoveryCount(){
    return fragmentIds.filter(id=>state.discoveries.includes(id)).length;
  }

  function coreSlotCount(){
    return quest.coreSlots.filter(Boolean).length;
  }

  function updateGateState(){
    const ready=completedDiscoveryCount()===fragmentIds.length;
    gate.classList.toggle("is-active",ready);
    gate.classList.toggle("is-open",ready);
    gate.setAttribute("aria-label",ready?"Open the gate to Adventure 02":"Adventure 02 gate locked until all three projects are discovered");
  }

  function updateStationEnvironment(){
    const logicActive=quest.logicSolved;
    const sparkActive=quest.aiPatternSolved;
    const motionActive=quest.roboticsActivated;
    const treeAwake=completedDiscoveryCount()===fragmentIds.length;
    world.classList.toggle("has-spark",sparkActive);
    world.classList.toggle("has-motion",motionActive);
    world.classList.toggle("has-logic",logicActive);
    world.classList.toggle("logic-puzzle-solved",logicActive);
    world.classList.toggle("tree-awakened",treeAwake);
    world.classList.toggle("logic-fragment-collected",state.discoveries.includes("logic-gates"));
    world.classList.toggle("ai-fragment-collected",state.discoveries.includes("hour-ai"));
    world.classList.toggle("first-question-found",state.discoveries.includes("first-question"));
    world.classList.toggle("secret-collected",state.discoveries.includes("first-question"));
    discoveryBadges.forEach(badge=>{
      const discovered=state.discoveries.includes(badge.dataset.discoveryBadge);
      badge.classList.toggle("is-lit",discovered);
      const title=discoveryData[badge.dataset.discoveryBadge]?.title||"Project";
      badge.setAttribute("aria-label",`${title} ${discovered?"discovered":"not discovered"}`);
    });
    stage.querySelectorAll("[data-progress-tree]").forEach(tree=>{
      const sparked=state.discoveries.includes(tree.dataset.progressTree);
      tree.classList.toggle("is-sparked",sparked);
    });
    const roboticsStatus=motionActive?"QUESTION COMPLETE":"ANSWER THE SENSOR QUESTION";
    const statusLabels={
      "hour-ai":sparkActive?"PATTERN FOUND":"PATTERN UNKNOWN",
      "robotics":roboticsStatus,
      "logic-gates":logicActive?"GATE OPEN":"LOCKED"
    };
    Object.entries(statusLabels).forEach(([id,label])=>{
      const status=stage.querySelector(`[data-station-status="${id}"]`);
      if(status)status.textContent=label;
    });
    if(secretGrove)secretGrove.hidden=!treeAwake;
    if(firstQuestion)firstQuestion.hidden=!treeAwake||state.discoveries.includes("first-question");
    if(completionSecret){
      completionSecret.textContent=state.discoveries.includes("first-question")
        ?"THE FIRST QUESTION has been found in the restored meadow."
        :"The hidden grove is open. Find THE FIRST QUESTION near the Restoration Core.";
    }
    logicInputs.forEach((button,index)=>{
      const active=quest.logicInputs[index];
      button.classList.toggle("is-active",Boolean(active));
      button.textContent="Input "+String.fromCharCode(65+index)+" · "+(active?"ON":"OFF");
      button.setAttribute("aria-pressed",active?"true":"false");
      button.setAttribute("aria-label",`Toggle input ${String.fromCharCode(65+index)}, currently ${active?"on":"off"}`);
    });
    if(logicOutput)logicOutput.textContent=quest.logicInputs.every(Boolean)?"ON":"OFF";
    coreSlots.forEach(slot=>{
      const index=fragmentIds.indexOf(slot.dataset.coreSlot);
      const active=index>=0&&quest.coreSlots[index];
      slot.classList.toggle("is-filled",Boolean(active));
    });
    fragments.forEach(fragment=>{
      const id=fragment.dataset.fragment;
      const activated=id==="logic-gates"?quest.logicSolved:id==="hour-ai"?quest.aiPatternSolved:quest.roboticsActivated;
      fragment.style.left=Number(fragment.dataset.x)+"px";
      fragment.style.bottom=((Number(fragment.dataset.y)||110)-18)+"px";
      fragment.hidden=!activated||state.discoveries.includes(id);
    });
    roboticsParts.forEach((part,index)=>{
      part.style.left=Number(part.dataset.x)+"px";
      part.style.bottom=((Number(part.dataset.y)||108)-18)+"px";
      part.hidden=quest.roboticsParts[index]&&!part.classList.contains("is-collecting");
    });
    stage.querySelectorAll("[data-path-gate]").forEach(pathGate=>{
      const id=pathGate.dataset.pathGate==="hour-ai"?"logic-gates":"hour-ai";
      const open=state.discoveries.includes(id);
      pathGate.classList.toggle("is-open",open);
      pathGate.setAttribute("aria-label",open
        ?`Path to ${pathGate.dataset.pathGate==="hour-ai"?"Hour of AI":"Robotics"} open`
        :`Path to ${pathGate.dataset.pathGate==="hour-ai"?"Hour of AI":"Robotics"} locked`);
    });
    if(core){
      core.classList.toggle("is-active",treeAwake);
      core.setAttribute("aria-label",treeAwake?"Restoration Core active":"Restoration Core · "+coreSlotCount()+" of "+fragmentIds.length+" fragments inserted");
    }
  }

  function checkGateApproach(){
    const gateCenter=world.clientWidth-45;
    nearGate=Math.abs(player.x+55-gateCenter)<110;
    if(!nearGate)completionDismissed=false;
  }

  function continueToAdventureTwo(){
    window.location.href=adventureTwoUrl;
  }

  function collectFirstQuestion(){
    if(!nearSecret||state.discoveries.includes("first-question"))return;
    state.discoveries.push("first-question");
    state.xp+=50;
    saveState(state);
    world.classList.add("secret-collected");
    renderHUD();
    companion.react();
    showToast("THE FIRST QUESTION discovered · A new idea begins with curiosity.");
    panelTitle.textContent="THE FIRST QUESTION";
    panelEyebrow.textContent="Secret Discovery";
    panelDescription.textContent="Before an answer, there is a question. Keep wondering what else might be possible.";
    panelLink.hidden=true;
    if(typeof panel.showModal==="function")panel.showModal();
  }

  function showProjectPanel(id){
    const data=discoveryData[id];
    if(!data)return;
    activeProjectId=id;
    stopPlayer();
    panelTitle.textContent=data.title;
    panelEyebrow.textContent="Project Discovery";
    panelDescription.textContent=data.description;
    const destination=new URL(data.link,window.location.href);
    destination.searchParams.set("return","01");
    destination.searchParams.set("discovery",id);
    panelLink.href=destination.href;
    panelLink.textContent="Explore Project →";
    panelLink.hidden=false;
    if(id==="hour-ai")world.classList.add("ai-preview-open");
    if(typeof panel.showModal==="function")panel.showModal();
  }

  function openChallenge(id){
    const view=challengeViews.find(item=>item.dataset.challengeView===id);
    if(!view||!challengePanel)return;
    stopPlayer();
    challengeViews.forEach(item=>{item.hidden=item!==view});
    challengeTitle.textContent=id==="logic-gates"
      ?"Restore the logic circuit"
      :id==="hour-ai"?"Recognise the AI pattern":"Choose the robotics sensor";
    challengeFeedback.textContent="";
    updateStationEnvironment();
    if(typeof challengePanel.showModal==="function")challengePanel.showModal();
  }

  function finishChallenge(id){
    if(id==="logic-gates")quest.logicSolved=true;
    if(id==="hour-ai")quest.aiPatternSolved=true;
    if(id==="robotics")quest.roboticsActivated=true;
    challengePanel.close();
    renderHUD();
    showToast(stationNames[id]+" question complete · Opening the project.");
    saveState(state);
    preserveReturnSnapshot("01",{
      shared:state,
      player:{x:player.x,y:player.y,vx:player.vx,vy:player.vy,facing:player.facing,grounded:player.grounded},
      quest:{
        logicInputs:[...quest.logicInputs],
        logicSolved:quest.logicSolved,
        aiPatternSolved:quest.aiPatternSolved,
        roboticsParts:[...quest.roboticsParts],
        roboticsActivated:quest.roboticsActivated,
        coreSlots:[...quest.coreSlots]
      }
    });
    const data=discoveryData[id];
    const destination=new URL(data.link,window.location.href);
    destination.searchParams.set("return","01");
    destination.searchParams.set("discovery",id);
    window.setTimeout(()=>{
      window.location.href=destination.href;
    },320);
  }

  function toggleLogicInput(button){
    const index=Number(button.dataset.logicInput);
    if(!Number.isInteger(index)||index<0||index>=quest.logicInputs.length||quest.logicSolved)return;
    quest.logicInputs[index]=!quest.logicInputs[index];
    updateStationEnvironment();
    const output=quest.logicInputs.every(Boolean);
    challengeFeedback.textContent=output?"Correct output. Opening the Logic Gates project.":"Output updated. Keep the target output ON.";
    if(output)finishChallenge("logic-gates");
  }

  function chooseAIPattern(button){
    if(quest.aiPatternSolved)return;
    if(button.dataset.aiChoice!=="circle"){
      challengeFeedback.textContent="Not quite. Look at how the two shapes alternate, then try again.";
      return;
    }
    challengeFeedback.textContent="Pattern recognised. Opening the Hour of AI project.";
    finishChallenge("hour-ai");
  }

  function chooseRoboticsSensor(button){
    if(quest.roboticsActivated)return;
    if(button.dataset.roboticsChoice!=="ultrasonic"){
      challengeFeedback.textContent="Not quite. Choose the sensor that measures distance to detect an obstacle.";
      return;
    }
    challengeFeedback.textContent="Correct. Opening the Robotics project.";
    finishChallenge("robotics");
  }

  function activateRobotics(){
    if(quest.roboticsActivated)return;
    if(!quest.roboticsParts.every(Boolean)){
      showToast("The robot needs three components · "+quest.roboticsParts.filter(Boolean).length+" / 3 collected.");
      return;
    }
    quest.roboticsActivated=true;
    renderHUD();
    showToast("Robotics Project activated · The robot is awake and its fragment has appeared.");
    showProjectPanel("robotics");
  }

  function collectFragments(){
    fragments.forEach(fragment=>{
      const id=fragment.dataset.fragment;
      if(fragment.hidden||state.discoveries.includes(id)||fragment.classList.contains("is-collecting"))return;
      const x=Number(fragment.dataset.x);
      const y=Number(fragment.dataset.y)||110;
      const dx=Math.abs(player.x+55-x);
      const dy=Math.abs(78+player.y-y);
      if(dx>=46||dy>=52)return;
      fragment.classList.add("is-collecting");
      window.setTimeout(()=>{
        if(state.discoveries.includes(id))return;
        state.discoveries.push(id);
        state.xp+=25;
        saveState(state);
        renderHUD();
        companion.react();
        const index=fragmentIds.indexOf(id)+1;
        showToast(fragmentTitle(id)+" — DISCOVERY 0"+index+" · +25 XP");
      },360);
    });
  }

  function collectRoboticsParts(){
    if(!state.discoveries.includes("hour-ai"))return;
    roboticsParts.forEach((part,index)=>{
      if(quest.roboticsParts[index]||part.classList.contains("is-collecting"))return;
      const x=Number(part.dataset.x);
      const y=Number(part.dataset.y)||108;
      if(Math.abs(player.x+55-x)>=52||Math.abs(78+player.y-y)>=60)return;
      quest.roboticsParts[index]=true;
      part.classList.add("is-collecting");
      renderHUD();
      const count=quest.roboticsParts.filter(Boolean).length;
      showToast(part.textContent.trim()+" component collected · "+count+" / 3");
      window.setTimeout(()=>{
        part.classList.remove("is-collecting");
        part.hidden=true;
      },320);
    });
  }

  function fragmentTitle(id){
    return id==="logic-gates"?"Logic Fragment":id==="hour-ai"?"AI Fragment":"Robotics Fragment";
  }

  function insertNextFragment(){
    const index=fragmentIds.findIndex((id,position)=>state.discoveries.includes(id)&&!quest.coreSlots[position]);
    if(index<0){
      showToast(completedDiscoveryCount()===fragmentIds.length
        ?"All collected fragments are already in the Restoration Core."
        :"The Restoration Core needs the three project fragments.");
      return;
    }
    quest.coreSlots[index]=true;
    showToast(fragmentTitle(fragmentIds[index])+" placed in the Restoration Core · "+coreSlotCount()+" / 3");
    if(quest.coreSlots.every(Boolean)){
      if(!state.completed.includes("launch-meadow"))state.completed.push("launch-meadow");
      if(!state.unlocked.includes("adventure-02"))state.unlocked.push("adventure-02");
      saveState(state);
      renderHUD();
      showGateMessage();
      completionDismissed=false;
      showToast("The Curiosity Tree has awakened. The Adventure 02 gate is open.");
      return;
    }
    renderHUD();
  }

  function isProjectAreaOpen(id){
    const index=fragmentIds.indexOf(id);
    return index<=0||state.discoveries.includes(fragmentIds[index-1]);
  }

  function replayMeadow(){
    const coinIds=new Set(coins.map(coin=>coin.dataset.coin));
    const adventureDiscoveryIds=new Set([...Object.keys(discoveryData),"first-question"]);
    const lostXP=coins.reduce((total,coin)=>total+(state.collected[coin.dataset.coin]?10:0),0)
      +Object.keys(discoveryData).reduce((total,id)=>total+(state.discoveries.includes(id)?25:0),0)
      +(state.discoveries.includes("first-question")?50:0);
    state.xp=Math.max(0,state.xp-lostXP);
    state.level=levelForXP(state.xp);
    state.collected=Object.fromEntries(Object.entries(state.collected).filter(([id])=>!coinIds.has(id)));
    state.discoveries=state.discoveries.filter(id=>!adventureDiscoveryIds.has(id));
    state.completed=state.completed.filter(id=>id!=="launch-meadow");
    state.unlocked=state.unlocked.filter(id=>id!=="adventure-02");
    quest.logicInputs=[false,false];
    quest.logicSolved=false;
    quest.aiPatternSolved=false;
    quest.roboticsParts=[false,false,false];
    quest.roboticsActivated=false;
    quest.coreSlots=[false,false,false];
    saveState(state);
    keys.clear();
    player.x=170;
    player.y=0;
    player.vx=0;
    player.vy=0;
    player.facing=1;
    player.grounded=true;
    player.coyote=0;
    player.jumpBuffer=0;
    player.state="idle";
    window.clearTimeout(landingEffectTimer);
    character.classList.remove("is-landing");
    player.render();
    companion.x=110;
    companionElement.style.left="110px";
    companionElement.style.bottom="78px";
    coins.forEach(coin=>{
      coin.hidden=false;
      coin.classList.remove("is-collected","is-collecting");
      coin.style.removeProperty("--coin-x");
      coin.style.removeProperty("--coin-y");
    });
    fragments.forEach(fragment=>fragment.classList.remove("is-collecting"));
    roboticsParts.forEach(part=>part.classList.remove("is-collecting"));
    completionDismissed=false;
    nearDiscovery=null;
    nearSecret=false;
    nearCore=false;
    if(pauseDialog?.open)pauseDialog.close();
    if(challengePanel.open)challengePanel.close();
    if(panel.open)panel.close();
    if(completionPanel.open)completionPanel.close();
    const gateMessage=stage.querySelector("[data-gate-message]");
    gateMessage?.remove();
    world.classList.remove("ai-preview-open");
    renderHUD();
    camera.update(player.x,world.clientWidth);
    setMode(true);
    showToast("Launch Meadow is ready for a fresh adventure.");
  }

  if(completionClose)completionClose.addEventListener("click",()=>{
    completionDismissed=true;
    completionPanel.close();
  });
  if(completionPanel)completionPanel.addEventListener("cancel",()=>{completionDismissed=true});
  if(completionContinue)completionContinue.addEventListener("click",continueToAdventureTwo);
  if(completionReplay)completionReplay.addEventListener("click",replayMeadow);
  if(firstQuestion)firstQuestion.addEventListener("click",()=>{
    if(nearSecret)collectFirstQuestion();
    else showToast("Move close to the glowing question to collect it.");
  });

  function showGateMessage(){
    let message=stage.querySelector("[data-gate-message]");
    if(!message){
      message=document.createElement("div");
      message.className="gate-message";
      message.dataset.gateMessage="";
      message.setAttribute("role","status");
      stage.append(message);
    }
    message.textContent="LAUNCH MEADOW RESTORED · Three discoveries. One curious mind.";
  }

  function openDiscovery(id){
    const data=discoveryData[id];
    if(!data)return;
    const button=stage.querySelector(`[data-discovery="${id}"]`);
    const stationCenter=button?Number(button.dataset.x)+button.offsetWidth/2:0;
    if(!button||Math.abs(player.x+55-stationCenter)>=220){
      showToast("Move close to the project station, then press E to open it.");
      return;
    }
    if(player.y<70){
      showToast("Jump onto the project box, then press E to answer its question.");
      return;
    }
    if(!isProjectAreaOpen(id)){
      showToast(id==="hour-ai"
        ?"Restore Logic Gates and collect its fragment to open this path."
        :"Collect the AI Fragment to open the Robotics path.");
      return;
    }
    button.classList.add("is-opening");
    window.setTimeout(()=>button.classList.remove("is-opening"),600);
    if(id==="logic-gates"&&!quest.logicSolved){openChallenge(id);return}
    if(id==="hour-ai"&&!quest.aiPatternSolved){openChallenge(id);return}
    if(id==="robotics"&&!quest.roboticsActivated){openChallenge(id);return}
    showProjectPanel(id);
  }

  function updateGuide(){
    let objective;
    if(!quest.logicSolved)objective="Find the Logic Gates circuit · Discovery 01";
    else if(!state.discoveries.includes("logic-gates"))objective="Explore Logic Gates in the Projects page";
    else if(!quest.aiPatternSolved)objective="Find the Hour of AI pattern · Discovery 02";
    else if(!state.discoveries.includes("hour-ai"))objective="Explore Hour of AI in the Projects page";
    else if(!quest.roboticsActivated)objective="Answer the Robotics sensor question";
    else if(!state.discoveries.includes("robotics"))objective="Explore Robotics in the Projects page";
    else objective="Discoveries complete · Reach the Adventure 02 gate";
    if(gameObjective)gameObjective.textContent=objective;
    if(guideText)guideText.textContent="Rover: "+objective+". A / D move · Space jump · E interact.";
  }

  function interactAtGate(){
    if(!nearGate)return;
    if(completedDiscoveryCount()!==fragmentIds.length){
      showToast("Discover all three projects before opening the final gate.");
      return;
    }
    completionDismissed=false;
    stopPlayer();
    if(!completionPanel.open)completionPanel.showModal();
  }

  function interactNearby(){
    if(nearSecret)collectFirstQuestion();
    else if(nearCore)insertNextFragment();
    else if(nearDiscovery)openDiscovery(nearDiscovery);
    else if(nearGate)interactAtGate();
  }

  function setMode(on){
    enabled=on;
    stage.hidden=!on;
    if(toggle){
      toggle.setAttribute("aria-pressed",on?"true":"false");
      toggle.textContent=on?"Classic":"Adventure";
    }
    if(on){
      player.maxX=world.clientWidth-100;
      stage.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
      viewport.focus({preventScroll:true});
    }
  }

  if(toggle)toggle.addEventListener("click",()=>setMode(!enabled));
  if(closeButton)closeButton.addEventListener("click",()=>setMode(false));

  const controlsButton=stage.querySelector("[data-game-controls]");
  const classicButton=stage.querySelector("[data-game-classic]");
  if(controlsButton)controlsButton.addEventListener("click",()=>{
    controlsButton.textContent="A / D: move · Shift: run · Space: jump · E: interact";
  });
  if(classicButton)classicButton.addEventListener("click",()=>{
    if(pauseDialog?.open)pauseDialog.close();
    setMode(false);
  });

  window.addEventListener("keydown",event=>{
    const key=event.key.toLowerCase();
    if(enabled&&key===" ")event.preventDefault();
    if(!enabled||completionPanel.open||challengePanel.open||panel.open)return;
    if(["arrowleft","arrowright","arrowup","a","d","w"," ","shift","escape","g","e"].includes(key))event.preventDefault();
    if(event.repeat&&["e"," ","arrowup","w"].includes(key))return;
    if(key==="g"){setMode(!enabled);return}
    if(key==="escape"){
      if(pauseDialog?.open){pauseDialog.close();paused=false}else{pauseDialog?.showModal();paused=true}
      return;
    }
    if(key===" "||key==="arrowup"||key==="w")requestJump();
    if(key==="e")interactNearby();
    keys.add(key);
  });
  window.addEventListener("keyup",event=>keys.delete(event.key.toLowerCase()));
  viewport.addEventListener("pointerdown",()=>viewport.focus({preventScroll:true}));

  function bindTouch(selector,downKeys,up=false){
    const button=stage.querySelector(selector);
    if(!button)return;
    const press=event=>{
      event.preventDefault();
      downKeys.forEach(key=>keys.add(key));
    };
    const release=event=>{
      event.preventDefault();
      downKeys.forEach(key=>keys.delete(key));
    };
    button.addEventListener("pointerdown",press);
    button.addEventListener("pointerup",release);
    button.addEventListener("pointercancel",release);
    if(up)button.addEventListener("click",requestJump);
  }
  bindTouch("[data-game-left]",["arrowleft"]);
  bindTouch("[data-game-right]",["arrowright"]);
  bindTouch("[data-game-run]",["shift"]);
  bindTouch("[data-game-interact]",["e"]);
  stage.querySelector("[data-game-interact]").addEventListener("click",interactNearby);
  bindTouch("[data-game-jump]",[],true);

  stage.querySelectorAll("[data-discovery]").forEach(button=>{
    button.style.left=Number(button.dataset.x)+"px";
    button.addEventListener("click",()=>openDiscovery(button.dataset.discovery));
  });
  logicInputs.forEach(button=>button.addEventListener("click",()=>toggleLogicInput(button)));
  aiChoices.forEach(button=>button.addEventListener("click",()=>chooseAIPattern(button)));
  roboticsChoices.forEach(button=>button.addEventListener("click",()=>chooseRoboticsSensor(button)));
  fragments.forEach(fragment=>fragment.addEventListener("click",()=>{
    const isNearHorizontally=Math.abs(player.x+55-Number(fragment.dataset.x))<46;
    const isNearVertically=Math.abs(78+player.y-Number(fragment.dataset.y))<52;
    if(isNearHorizontally&&isNearVertically)collectFragments();
    else showToast("Move close to the fragment to collect it.");
  }));
  roboticsParts.forEach(part=>{
    part.style.left=Number(part.dataset.x)+"px";
  });
  if(core){
    core.addEventListener("click",()=>{
      if(nearCore)insertNextFragment();
      else showToast("Move close to the Restoration Core, then press E.");
    });
  }
  if(panelLink)panelLink.addEventListener("click",()=>{
    if(!activeProjectId||state.discoveries.includes(activeProjectId))return;
    state.discoveries.push(activeProjectId);
    state.xp+=25;
    saveState(state);
    renderHUD();
    updateStationEnvironment();
    const index=fragmentIds.indexOf(activeProjectId)+1;
    showToast(discoveryData[activeProjectId].title+" discovered — "+index+" / 3");
  });
  if(pauseDialog)pauseDialog.addEventListener("close",()=>{paused=false});
  if(gate)gate.addEventListener("click",()=>{
    if(nearGate)interactAtGate();
    else showToast("Walk up to the final gate and press E.");
  });

  coins.forEach(coin=>{
    coin.style.left=Number(coin.dataset.x)+"px";
    coin.style.bottom=(Number(coin.dataset.y)-18)+"px";
    if(state.collected[coin.dataset.coin])coin.hidden=true;
  });

  function collectCoins(){
    coins.forEach(coin=>{
      const id=coin.dataset.coin;
      if(state.collected[id]){
        if(!coin.classList.contains("is-collecting"))coin.hidden=true;
        return;
      }
      const x=Number(coin.dataset.x);
      const dx=Math.abs(player.x+55-x);
      const dy=Math.abs(78+player.y-Number(coin.dataset.y));
      if(dx<42&&dy<48){
        coin.style.setProperty("--coin-x",(player.x+55-x)+"px");
        coin.style.setProperty("--coin-y",(78+player.y-Number(coin.dataset.y))+"px");
        coin.classList.add("is-collecting");
        award(id,10);
        const projectName=discoveryData[coin.dataset.project]?.title||"Project";
        showToast(projectName+" Discovery Coin collected · +10 XP");
        window.setTimeout(()=>{coin.hidden=true;coin.classList.remove("is-collecting")},420);
      }
    });
  }

  function updateInteractions(){
    nearDiscovery=null;
    nearSecret=false;
    nearCore=false;
    stage.querySelectorAll("[data-discovery]").forEach(button=>{
      const stationCenter=Number(button.dataset.x)+button.offsetWidth/2;
      if(Math.abs(player.x+55-stationCenter)<220){
        nearDiscovery=button.dataset.discovery;
      }
    });
    nearCore=Boolean(core)&&Math.abs(player.x+55-Number(core.dataset.x))<65&&player.y<72;
    if(firstQuestion&&!firstQuestion.hidden){
      const questionX=Number(firstQuestion.dataset.x);
      const questionY=Number(firstQuestion.dataset.y);
      nearSecret=Math.abs(player.x+55-questionX)<70&&Math.abs(78+player.y-questionY)<64;
    }
    interaction.hidden=!nearDiscovery&&!nearSecret&&!nearCore&&!nearGate;
    if(nearSecret){
      interaction.querySelector("b").textContent="Collect THE FIRST QUESTION";
    }else if(nearCore){
      const nextId=fragmentIds.find((id,index)=>state.discoveries.includes(id)&&!quest.coreSlots[index]);
      interaction.querySelector("b").textContent=nextId
        ?"Insert "+fragmentTitle(nextId)+" into the Restoration Core"
        :quest.coreSlots.every(Boolean)?"Restoration Core · Restored":"Restoration Core · Find the fragments";
    }else if(nearDiscovery){
      interaction.querySelector("b").textContent=player.y<70
        ?"Jump onto the box · then press E"
        :!isProjectAreaOpen(nearDiscovery)
        ?"Path locked · Restore the previous station"
        :nearDiscovery==="robotics"&&!quest.roboticsActivated
          ?"Start the Robotics Project question"
          :quest[nearDiscovery==="logic-gates"?"logicSolved":nearDiscovery==="hour-ai"?"aiPatternSolved":"roboticsActivated"]
            ?"Explore "+discoveryData[nearDiscovery].title
            :"Start "+discoveryData[nearDiscovery].title+" challenge";
    }else if(nearGate){
      interaction.querySelector("b").textContent=gate.classList.contains("is-open")
        ?"Open the Adventure 02 gate":"Final gate · Discover all three projects";
    }
  }

  function updateMission(){
    updateGateState();
    updateGuide();
  }

  function loop(now){
    if(document.hidden){lastTime=now;requestAnimationFrame(loop);return}
    const dt=Math.min(.032,(now-lastTime)/1000||.016);
    lastTime=now;
    if(enabled&&!paused&&!challengePanel.open&&!panel.open&&!completionPanel.open){
      const wasGrounded=player.grounded;
      const previousY=player.y;
      const previousVy=player.vy;
      if(jumpHoldTimer>0){
        keys.add(" ");
        jumpHoldTimer=Math.max(0,jumpHoldTimer-dt);
      }
      player.update(dt);
      if(previousVy<=0){
        const landedOn=platforms
          .filter(platform=>
            player.x+85>platform.left&&
            player.x+25<platform.left+platform.width&&
            previousY>=platform.landingY&&
            player.y<=platform.landingY
          )
          .sort((a,b)=>b.landingY-a.landingY)[0];
        if(landedOn){
          player.y=landedOn.landingY;
          player.vy=0;
          player.grounded=true;
          player.coyote=.12;
          player.state=Math.abs(player.vx)>.35?"walking":"idle";
          player.render();
        }
      }
      if(!wasGrounded&&player.grounded)playLandingEffect();
      companion.update(player.x,player.grounded);
      companionElement.style.bottom=(78+player.y)+"px";
      camera.update(player.x,world.clientWidth);
      checkGateApproach();
      updateInteractions();
      updateMission();
    }
    requestAnimationFrame(loop);
  }

  const launchParams=new URLSearchParams(window.location.search);
  const launchRequested=launchParams.get("adventure")==="01";
  setMode(launchRequested);
  const returnedDiscovery=launchParams.get("discovery");
  if(returnedDiscovery&&discoveryData[returnedDiscovery]&&!state.discoveries.includes(returnedDiscovery)){
    state.discoveries.push(returnedDiscovery);
    state.xp+=25;
    if(returnedDiscovery==="logic-gates")quest.logicSolved=true;
    if(returnedDiscovery==="hour-ai")quest.aiPatternSolved=true;
    if(returnedDiscovery==="robotics")quest.roboticsActivated=true;
    saveState(state);
  }
  if(returnedDiscovery==="logic-gates")quest.logicSolved=true;
  if(returnedDiscovery==="hour-ai")quest.aiPatternSolved=true;
  if(returnedDiscovery==="robotics")quest.roboticsActivated=true;
  if(returnSnapshot&&launchRequested){
    showToast(returnedDiscovery&&discoveryData[returnedDiscovery]
      ?"Welcome back from "+discoveryData[returnedDiscovery].title+". Your meadow progress is restored."
      :"Welcome back. Your meadow progress is restored.");
  }
  renderHUD();
  registerReturnSnapshot("01",()=>({
    shared:state,
    player:{x:player.x,y:player.y,vx:player.vx,vy:player.vy,facing:player.facing,grounded:player.grounded},
    quest:{
      logicInputs:[...quest.logicInputs],
      logicSolved:quest.logicSolved,
      aiPatternSolved:quest.aiPatternSolved,
      roboticsParts:[...quest.roboticsParts],
      roboticsActivated:quest.roboticsActivated,
      coreSlots:[...quest.coreSlots]
    }
  }));
  requestAnimationFrame(loop);
}
