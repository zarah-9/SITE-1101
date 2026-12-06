import {loadState,loadReturnSnapshot,registerReturnSnapshot,restoreSharedState,saveState} from "./js/storage.js";
import {Player} from "./js/player.js";
import {Companion} from "./js/companion.js";
import {Camera} from "./js/camera.js";

const stage=document.querySelector("#inventors-workshop");
if(stage){
  let toggle=document.querySelector(".adventure-toggle");
  if(!toggle){
    toggle=document.createElement("button");
    toggle.type="button";
    toggle.className="adventure-toggle";
    toggle.textContent="Adventure";
    const header=document.querySelector(".header-bar");
    if(header)header.insertBefore(toggle,header.querySelector(".nav-toggle"));
  }

  const returnSnapshot=loadReturnSnapshot("02");
  const state=returnSnapshot?.shared?restoreSharedState(returnSnapshot.shared):loadState();
  if(returnSnapshot?.shared)saveState(state);
  const unlocked=true;
  const viewport=stage.querySelector(".workshop-viewport");
  const world=stage.querySelector(".workshop-world");
  const character=stage.querySelector(".workshop-player");
  const companionElement=stage.querySelector(".workshop-companion");
  const gearElements=[...stage.querySelectorAll("[data-workshop-gear]")];
  const terminal=stage.querySelector("[data-workshop-terminal]");
  const xorTerminal=stage.querySelector("[data-workshop-xor-terminal]");
  const doorOne=stage.querySelector("[data-workshop-door-one]");
  const doorTwo=stage.querySelector("[data-workshop-door-two]");
  const doorOneLabel=stage.querySelector("[data-workshop-door-one-label]");
  const doorTwoLabel=stage.querySelector("[data-workshop-door-two-label]");
  const switchElement=stage.querySelector("[data-workshop-switch]");
  const finalCircuit=stage.querySelector("[data-workshop-final-circuit]");
  const finalAndOutput=stage.querySelector("[data-final-and-output]");
  const finalXorOutput=stage.querySelector("[data-final-xor-output]");
  const finalOutput=stage.querySelector("[data-final-output]");
  const lift=stage.querySelector("[data-workshop-lift]");
  const bridge=stage.querySelector("[data-workshop-bridge]");
  const exitDoor=stage.querySelector("[data-workshop-exit]");
  const doorLabel=stage.querySelector("[data-workshop-door-label]");
  const interaction=stage.querySelector("[data-workshop-interaction]");
  const interactionPrompt=stage.querySelector("[data-workshop-prompt]");
  const gearProgress=stage.querySelector("[data-workshop-progress]");
  const taskProgress=stage.querySelector("[data-workshop-tasks]");
  const doorProgress=stage.querySelector("[data-workshop-doors]");
  const completionPanel=stage.querySelector("[data-workshop-completion]");
  const completionContinue=stage.querySelector("[data-workshop-continue]");
  const puzzles={
    and:{
      dialog:stage.querySelector("[data-workshop-puzzle]"),
      result:stage.querySelector("[data-workshop-puzzle-result]"),
      inputs:[...stage.querySelectorAll("[data-and-input]")],
      output:stage.querySelector("[data-and-output]"),
      activate:stage.querySelector("[data-and-activate]"),
      id:"workshop-logic-puzzle",
      required:{A:1,B:1},
      explanation:"An AND gate outputs 1 only when BOTH inputs are 1."
    },
    xor:{
      dialog:stage.querySelector("[data-workshop-xor-puzzle]"),
      result:stage.querySelector("[data-workshop-xor-result]"),
      inputs:[...stage.querySelectorAll("[data-xor-input]")],
      output:stage.querySelector("[data-xor-output]"),
      activate:stage.querySelector("[data-xor-activate]"),
      id:"workshop-xor-after-and",
      explanation:"XOR produces 1 when the two inputs are different: A = 1, B = 0 or A = 0, B = 1."
    }
  };
  const pauseDialog=stage.querySelector(".workshop-pause");
  const closeButton=stage.querySelector("[data-workshop-close]");
  const classicButton=stage.querySelector("[data-workshop-classic]");
  const keys=new Set();
  let enabled=false;
  let paused=false;
  let lastTime=performance.now();
  let switchActive=state.completed.includes("workshop-switch");
  let nearbyInteraction=null;
  let completionDismissed=false;
  const gateValues={
    and:state.completed.includes("workshop-logic-puzzle")?{A:1,B:1}:{A:0,B:0},
    xor:state.completed.includes("workshop-xor-after-and")?{A:1,B:0}:{A:0,B:0}
  };
  const player=new Player(character,viewport,world.clientWidth-100);
  const companion=new Companion(companionElement);
  const camera=new Camera(viewport,world);
  player.setKeys(keys);
  if(returnSnapshot?.player){
    Object.assign(player,returnSnapshot.player);
    player.render();
  }
  if(returnSnapshot?.gateValues){
    ["and","xor"].forEach(type=>{
      ["A","B"].forEach(input=>{
        const value=returnSnapshot.gateValues[type]?.[input];
        if(value===0||value===1)gateValues[type][input]=value;
      });
    });
  }

  gearElements.forEach(gear=>{
    gear.style.left=Number(gear.dataset.x)+"px";
    if(state.collected[gear.dataset.workshopGear])gear.hidden=true;
  });
  terminal.style.left=Number(terminal.dataset.x)+"px";
  xorTerminal.style.left=Number(xorTerminal.dataset.x)+"px";
  doorOne.style.left=Number(doorOne.dataset.x)+"px";
  doorTwo.style.left=Number(doorTwo.dataset.x)+"px";
  switchElement.style.left=Number(switchElement.dataset.x)+"px";

  function setMode(on){
    if(!unlocked){
      if(on){
        stage.hidden=false;
        toggle.setAttribute("aria-pressed","true");
        toggle.textContent="Classic";
        stage.scrollIntoView({block:"start",behavior:"smooth"});
      }else{
        stage.hidden=true;
        toggle.setAttribute("aria-pressed","false");
        toggle.textContent="Adventure";
      }
      return;
    }
    enabled=on&&unlocked;
    stage.hidden=!enabled;
    toggle.setAttribute("aria-pressed",enabled?"true":"false");
    toggle.textContent=enabled?"Classic":"Adventure";
    if(enabled){
      player.maxX=movementLimit();
      stage.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
      viewport.focus({preventScroll:true});
    }
  }

  function workshopComplete(){
    return gearElements.every(gear=>state.collected[gear.dataset.workshopGear])
      &&switchActive
      &&finalCircuitReady();
  }

  function movementLimit(){
    if(!state.completed.includes(puzzles.and.id))return doorOne.offsetLeft-doorOne.offsetWidth/2-character.offsetWidth;
    if(!state.completed.includes(puzzles.xor.id))return doorTwo.offsetLeft-doorTwo.offsetWidth/2-character.offsetWidth;
    return world.clientWidth-100;
  }

  function gateOutput(type){
    const {A,B}=gateValues[type];
    return type==="and"?(A===1&&B===1?1:0):(A!==B?1:0);
  }

  function gateCanActivate(type){
    const {A,B}=gateValues[type];
    return type==="and"?A===1&&B===1:A!==B;
  }

  function finalCircuitReady(){
    return state.completed.includes(puzzles.and.id)
      &&state.completed.includes(puzzles.xor.id)
      &&gateOutput("and")===1
      &&gateOutput("xor")===1;
  }

  function updateGatePanel(type){
    const challenge=puzzles[type];
    const solved=state.completed.includes(challenge.id);
    challenge.inputs.forEach(button=>{
      const input=button.dataset[type+"Input"];
      const value=gateValues[type][input];
      button.textContent=input+" = "+value;
      button.setAttribute("aria-label",input+" input is "+value+". Switch to "+(1-value)+".");
      button.setAttribute("aria-pressed",value===1?"true":"false");
      button.disabled=solved;
    });
    challenge.output.textContent=String(gateOutput(type));
    challenge.activate.disabled=solved||!gateCanActivate(type);
  }

  function updateFinalCircuit(){
    const andValue=gateOutput("and");
    const xorValue=gateOutput("xor");
    const finalValue=finalCircuitReady()?1:0;
    finalAndOutput.textContent=String(andValue);
    finalXorOutput.textContent=String(xorValue);
    finalOutput.textContent=String(finalValue);
    finalCircuit.classList.toggle("is-active",finalValue===1);
    finalCircuit.setAttribute("aria-label",`Switch A circuit: AND output ${andValue} and XOR output ${xorValue} feed an AND gate. Final output ${finalValue}.`);
  }

  function updateProgress(){
    const gearCount=gearElements.filter(gear=>state.collected[gear.dataset.workshopGear]).length;
    const andSolved=state.completed.includes(puzzles.and.id);
    const xorSolved=state.completed.includes(puzzles.xor.id);
    const doorTwoOpen=andSolved&&xorSolved;
    const complete=workshopComplete();
    const gatePowered=switchActive&&finalCircuitReady();
    gearProgress.textContent="Gears "+gearCount+"/"+gearElements.length;
    taskProgress.textContent=(switchActive?"Switch Activated":"Switch: Off")+" · AND: "+(andSolved?"Solved":"Unsolved")+" · XOR: "+(xorSolved?"Solved":"Unsolved");
    doorProgress.textContent="Door 1: "+(andSolved?"Open":"Locked")+" · Door 2: "+(doorTwoOpen?"Open":"Locked");
    updateFinalCircuit();
    switchElement.classList.toggle("is-active",switchActive);
    switchElement.setAttribute("aria-label",switchActive
      ?"Switch A activated; AND 1 and XOR 1 power the Adventure 02 gate."
      :"Switch A; activate after AND and XOR each output 1.");
    lift.classList.toggle("is-active",switchActive);
    bridge.classList.toggle("is-active",switchActive);
    doorOne.classList.toggle("is-open",andSolved);
    doorOne.setAttribute("aria-label",andSolved?"Open Door 1 · AND gate worked":"Locked Door 1 · AND gate");
    doorOneLabel.textContent=andSolved?"DOOR 1 · OPEN":"DOOR 1 · LOCKED";
    doorTwo.classList.toggle("is-open",doorTwoOpen);
    doorTwo.setAttribute("aria-label",doorTwoOpen?"Open Door 2 · XOR gate worked":"Locked Door 2 · XOR gate");
    doorTwoLabel.textContent=doorTwoOpen?"DOOR 2 · OPEN":"DOOR 2 · LOCKED";
    exitDoor.classList.toggle("is-powered",gatePowered);
    exitDoor.classList.toggle("is-open",complete);
    exitDoor.setAttribute("aria-label",complete
      ?"Adventure 02 gate open"
      :gatePowered?"Adventure 02 gate powered; collect the golden gears to open it":"Adventure 02 gate locked");
    doorLabel.textContent=complete?"OPEN":gatePowered?"POWERED":"LOCKED";
    player.maxX=movementLimit();
    updateGatePanel("and");
    updateGatePanel("xor");

    if(complete){
      let changed=false;
      if(!state.completed.includes("inventors-workshop")){
        state.completed.push("inventors-workshop");
        state.xp+=25;
        changed=true;
      }
      if(!state.unlocked.includes("adventure-03")){
        state.unlocked.push("adventure-03");
        changed=true;
      }
      if(changed)saveState(state);
    }
  }

  function collectGears(){
    gearElements.forEach(gear=>{
      const id=gear.dataset.workshopGear;
      if(state.collected[id]||player.y>60)return;
      if(Math.abs(player.x+55-Number(gear.dataset.x))>=48)return;
      state.collected[id]=true;
      state.xp+=10;
      saveState(state);
      gear.classList.add("is-collected");
      window.setTimeout(()=>{gear.hidden=true},260);
      updateProgress();
      companion.react();
    });
  }

  function activateSwitch(){
    if(!enabled||switchActive)return;
    if(!finalCircuitReady()){
      interactionPrompt.textContent="Switch A needs AND = 1 and XOR = 1.";
      return;
    }
    switchActive=true;
    if(!state.completed.includes("workshop-switch")){
      state.completed.push("workshop-switch");
      state.collected["workshop-elevator"]=true;
      state.xp+=20;
      saveState(state);
    }
    updateProgress();
    companion.react();
  }

  function openPuzzle(type){
    const challenge=puzzles[type];
    const solved=state.completed.includes(challenge.id);
    challenge.result.textContent=solved
      ?type==="and"?"AND gate activated! Door 1 is open. "+challenge.explanation:"XOR gate activated! Door 2 is open. "+challenge.explanation
      :type==="and"?"Set A = 1 and B = 1 to open Door 1.":"Set the inputs to different values (1/0 or 0/1) to open Door 2.";
    updateGatePanel(type);
    if(!challenge.dialog.open)challenge.dialog.showModal();
  }

  function toggleGateInput(type,input){
    const challenge=puzzles[type];
    if(state.completed.includes(challenge.id))return;
    gateValues[type][input]=1-gateValues[type][input];
    challenge.result.textContent="Output updated to "+gateOutput(type)+".";
    updateGatePanel(type);
    updateFinalCircuit();
  }

  function activateGate(type){
    const challenge=puzzles[type];
    if(state.completed.includes(challenge.id))return;
    if(!gateCanActivate(type)){
      challenge.result.textContent=type==="and"
        ?"Set A = 1 and B = 1 to open Door 1."
        :"Set the inputs to different values (1/0 or 0/1) to open Door 2.";
      return;
    }
    state.completed.push(challenge.id);
    state.xp+=20;
    if(!saveState(state)){
      state.completed.pop();
      state.xp-=20;
      challenge.result.textContent="Progress could not be saved. Please try again.";
      return;
    }
    updateProgress();
    challenge.result.textContent=type==="and"
      ?"AND gate activated! Door 1 is open. "+challenge.explanation
      :"XOR gate activated! Door 2 is open. "+challenge.explanation;
    companion.react();
  }

  function updateInteraction(){
    const andSolved=state.completed.includes(puzzles.and.id);
    const xorSolved=state.completed.includes(puzzles.xor.id);
    let object=null;
    if(!andSolved)object={type:"and",element:terminal,prompt:"Open AND gate panel"};
    else if(!xorSolved)object={type:"xor",element:xorTerminal,prompt:"Open XOR gate panel"};
    else if(!switchActive)object={type:"switch",element:switchElement,prompt:"Switch A · combine AND 1 and XOR 1 to power the gate"};
    nearbyInteraction=object&&Math.abs(player.x+55-Number(object.element.dataset.x))<90?object:null;
    interaction.hidden=!nearbyInteraction;
    if(nearbyInteraction)interactionPrompt.textContent=nearbyInteraction.prompt;
  }

  function interact(){
    if(!enabled||!nearbyInteraction)return;
    if(nearbyInteraction.type==="switch")activateSwitch();
    if(nearbyInteraction.type==="and"||nearbyInteraction.type==="xor")openPuzzle(nearbyInteraction.type);
  }

  function checkExitApproach(){
    const nearExit=Math.abs(player.x+55-(world.clientWidth-105))<110;
    if(!nearExit)completionDismissed=false;
    if(workshopComplete()&&nearExit&&!completionDismissed&&!completionPanel.open){
      completionPanel.showModal();
    }
  }

  puzzles.and.inputs.forEach(button=>{
    button.addEventListener("click",()=>toggleGateInput("and",button.dataset.andInput));
  });
  puzzles.xor.inputs.forEach(button=>{
    button.addEventListener("click",()=>toggleGateInput("xor",button.dataset.xorInput));
  });
  puzzles.and.activate.addEventListener("click",()=>activateGate("and"));
  puzzles.xor.activate.addEventListener("click",()=>activateGate("xor"));
  stage.querySelector("[data-workshop-interact]").addEventListener("click",interact);
  completionPanel.addEventListener("cancel",()=>{completionDismissed=true});
  completionPanel.addEventListener("close",()=>{completionDismissed=true});
  completionContinue.addEventListener("click",()=>{
    window.location.href="adventure-03.html?adventure=03#learning-lab";
  });

  toggle.addEventListener("click",()=>setMode(!enabled));
  closeButton.addEventListener("click",()=>setMode(false));
  if(classicButton)classicButton.addEventListener("click",()=>{
    if(pauseDialog.open)pauseDialog.close();
    setMode(false);
  });

  window.addEventListener("keydown",event=>{
    if(!enabled||puzzles.and.dialog.open||puzzles.xor.dialog.open||completionPanel.open)return;
    const key=event.key.toLowerCase();
    if(["arrowleft","arrowright","arrowup","a","d","w"," ","shift","escape","e","g"].includes(key))event.preventDefault();
    if(key==="escape"){
      if(pauseDialog.open){pauseDialog.close();paused=false}else{pauseDialog.showModal();paused=true}
      return;
    }
    if(key==="g"){setMode(false);return}
    if(key==="e"){interact();return}
    if(key===" "||key==="arrowup"||key==="w")player.jump();
    keys.add(key);
  });
  window.addEventListener("keyup",event=>keys.delete(event.key.toLowerCase()));

  function bindTouch(selector,keysToAdd){
    const button=stage.querySelector(selector);
    if(!button)return;
    const down=e=>{e.preventDefault();keysToAdd.forEach(key=>keys.add(key))};
    const up=e=>{e.preventDefault();keysToAdd.forEach(key=>keys.delete(key))};
    button.addEventListener("pointerdown",down);
    button.addEventListener("pointerup",up);
    button.addEventListener("pointercancel",up);
  }
  bindTouch("[data-workshop-left]",["arrowleft"]);
  bindTouch("[data-workshop-right]",["arrowright"]);
  bindTouch("[data-workshop-jump]",[" "]);
  stage.querySelector("[data-workshop-jump]").addEventListener("click",()=>player.jump());

  function loop(now){
    if(document.hidden){lastTime=now;requestAnimationFrame(loop);return}
    const dt=Math.min(.032,(now-lastTime)/1000||.016);
    lastTime=now;
    if(enabled&&!paused&&!puzzles.and.dialog.open&&!puzzles.xor.dialog.open&&!completionPanel.open){
      player.update(dt);
      companion.update(player.x,player.grounded);
      camera.update(player.x,world.clientWidth);
      collectGears();
      updateInteraction();
      checkExitApproach();
    }
    requestAnimationFrame(loop);
  }

  registerReturnSnapshot("02",()=>({
    shared:state,
    player:{x:player.x,y:player.y,vx:player.vx,vy:player.vy,facing:player.facing,grounded:player.grounded,coyote:player.coyote,jumpBuffer:player.jumpBuffer,state:player.state},
    gateValues,
    switchActive
  }));
  updateProgress();
  const shouldLaunch=new URLSearchParams(window.location.search).get("adventure")==="02";
  setMode(shouldLaunch&&unlocked);
  requestAnimationFrame(loop);
}
