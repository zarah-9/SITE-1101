import {loadState,saveState} from "./storage.js";
import {levelForXP,xpForNext} from "./engine.js";
import {Player} from "./player.js";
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
  const interaction=stage.querySelector("[data-meadow-interaction]");
  const panel=stage.querySelector("[data-discovery-panel]");
  const panelTitle=stage.querySelector("[data-panel-title]");
  const panelEyebrow=stage.querySelector("[data-panel-eyebrow]");
  const panelDescription=stage.querySelector("[data-panel-description]");
  const panelLink=stage.querySelector("[data-panel-link]");
  const completionPanel=stage.querySelector("[data-completion-panel]");
  const completionClose=stage.querySelector("[data-completion-close]");
  const completionContinue=stage.querySelector("[data-completion-continue]");
  const coins=[...stage.querySelectorAll("[data-coin]")];
  const keys=new Set();
  let state=loadState();
  let enabled=false;
  let paused=false;
  let lastTime=performance.now();
  let missionProgress=0;
  let nearDiscovery=null;
  let completionDismissed=false;
  let completionTransitionTimer=null;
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

  const player=new Player(character,viewport);
  const companion=new Companion(companionElement);
  const camera=new Camera(viewport,world);
  player.setKeys(keys);

  function renderHUD(){
    const level=levelForXP(state.xp);
    state.level=level;
    const levelNode=document.querySelector("[data-game-level]");
    const xpNode=document.querySelector("[data-game-xp]");
    const bar=document.querySelector("[data-game-xp-bar]");
    const coinCounter=stage.querySelector("[data-game-coins]");
    const discoveries=document.querySelector("[data-game-discoveries]");
    if(levelNode)levelNode.textContent=String(level).padStart(2,"0");
    if(xpNode)xpNode.textContent=state.xp+" XP";
    if(bar){
      const start=level===1?0:(level===2?100:level===3?250:level===4?450:700);
      const next=xpForNext(level);
      bar.style.width=next>start?Math.min(100,Math.round((state.xp-start)/(next-start)*100))+"%":"100%";
    }
    const discoveryCount=completedDiscoveryCount();
    const discoveryTotal=Object.keys(discoveryData).length;
    if(coinCounter)coinCounter.textContent="Coins "+countCoins()+" / "+coins.length;
    if(discoveries)discoveries.textContent="Discoveries "+Math.min(discoveryTotal,discoveryCount)+" / "+discoveryTotal;
    updateGateState();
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
    return Object.keys(discoveryData).filter(id=>state.discoveries.includes(id)).length;
  }

  function updateGateState(){
    const ready=completedDiscoveryCount()>=Object.keys(discoveryData).length;
    gate.classList.toggle("is-active",ready);
    gate.classList.toggle("is-open",ready);
    if(ready){
      let changed=false;
      if(!state.completed.includes("launch-meadow")){
        state.completed.push("launch-meadow");
        changed=true;
      }
      if(!state.unlocked.includes("adventure-02")){
        state.unlocked.push("adventure-02");
        changed=true;
      }
      if(changed){
        saveState(state);
        showGateMessage();
      }
    }
  }

  function checkGateApproach(){
    const gateCenter=world.clientWidth-45;
    const nearGate=Math.abs(player.x+55-gateCenter)<110;
    if(!nearGate)completionDismissed=false;
    if(gate.classList.contains("is-open")&&nearGate&&!completionDismissed&&!completionPanel.open){
      completionPanel.showModal();
      completionTransitionTimer=window.setTimeout(continueToAdventureTwo,1800);
    }
  }

  function continueToAdventureTwo(){
    if(completionTransitionTimer!==null)window.clearTimeout(completionTransitionTimer);
    window.location.href=adventureTwoUrl;
  }

  if(completionClose)completionClose.addEventListener("click",()=>{
    completionDismissed=true;
    completionPanel.close();
  });
  completionPanel.addEventListener("cancel",()=>{completionDismissed=true});
  if(completionContinue)completionContinue.addEventListener("click",continueToAdventureTwo);

  function showGateMessage(){
    let message=stage.querySelector("[data-gate-message]");
    if(!message){
      message=document.createElement("div");
      message.className="gate-message";
      message.dataset.gateMessage="";
      message.setAttribute("role","status");
      stage.append(message);
    }
    message.textContent="Curiosity has opened the next path.";
  }

  function openDiscovery(id){
    const data=discoveryData[id];
    if(!data)return;
    panelTitle.textContent=data.title;
    panelEyebrow.textContent="Discovery";
    panelDescription.textContent=data.description;
    panelLink.href=data.link;
    if(!state.discoveries.includes(id)){
      state.discoveries.push(id);
      state.xp+=25;
      saveState(state);
      renderHUD();
      companion.react();
    }
    if(typeof panel.showModal==="function")panel.showModal();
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
    if(!enabled||completionPanel.open)return;
    const key=event.key.toLowerCase();
    if(["arrowleft","arrowright","arrowup","a","d","w"," ","shift","escape","g","e"].includes(key))event.preventDefault();
    if(key==="g"){setMode(!enabled);return}
    if(key==="escape"){
      if(pauseDialog?.open){pauseDialog.close();paused=false}else{pauseDialog?.showModal();paused=true}
      return;
    }
    if(key===" "||key==="arrowup"||key==="w")player.jump();
    if(key==="e"&&nearDiscovery)openDiscovery(nearDiscovery);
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
    if(up)button.addEventListener("click",()=>player.jump());
  }
  bindTouch("[data-game-left]",["arrowleft"]);
  bindTouch("[data-game-right]",["arrowright"]);
  bindTouch("[data-game-run]",["shift"]);
  bindTouch("[data-game-interact]",["e"]);
  stage.querySelector("[data-game-interact]").addEventListener("click",()=>{if(nearDiscovery)openDiscovery(nearDiscovery)});
  bindTouch("[data-game-jump]",[],true);

  stage.querySelectorAll("[data-discovery]").forEach(button=>{
    button.addEventListener("click",()=>openDiscovery(button.dataset.discovery));
  });

  coins.forEach(coin=>{
    coin.style.left=Number(coin.dataset.x)+"px";
    if(state.collected[coin.dataset.coin])coin.hidden=true;
  });

  function collectCoins(){
    coins.forEach(coin=>{
      const id=coin.dataset.coin;
      if(state.collected[id]){
        if(!coin.classList.contains("is-collected"))coin.hidden=true;
        return;
      }
      const x=Number(coin.dataset.x);
      const dx=Math.abs(player.x+55-x);
      const dy=Math.abs(78+player.y-Number(coin.dataset.y));
      if(dx<42&&dy<48){
        coin.classList.add("is-collected");
        award(id,10);
        window.setTimeout(()=>{coin.hidden=true},360);
      }
    });
  }

  function updateInteractions(){
    nearDiscovery=null;
    stage.querySelectorAll("[data-discovery]").forEach(button=>{
      const x=Number(button.dataset.x);
      if(Math.abs(player.x-x)<75){
        nearDiscovery=button.dataset.discovery;
        interaction.hidden=false;
        interaction.querySelector("b").textContent="Explore "+discoveryData[nearDiscovery].title;
      }
    });
    if(!nearDiscovery)interaction.hidden=true;
  }

  function updateMission(){
    updateGateState();
  }

  function loop(now){
    if(document.hidden){lastTime=now;requestAnimationFrame(loop);return}
    const dt=Math.min(.032,(now-lastTime)/1000||.016);
    lastTime=now;
    if(enabled&&!paused){
      player.update(dt);
      companion.update(player.x,player.grounded);
      camera.update(player.x,world.clientWidth);
      collectCoins();
      updateInteractions();
      updateMission();
      checkGateApproach();
    }
    requestAnimationFrame(loop);
  }

  renderHUD();
  const launchRequested = new URLSearchParams(window.location.search).get("adventure") === "01";
  setMode(launchRequested);
  requestAnimationFrame(loop);
}
