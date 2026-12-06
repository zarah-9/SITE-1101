import {loadState,loadReturnSnapshot,registerReturnSnapshot,restoreSharedState,saveState} from "./js/storage.js";
import {Player} from "./js/player.js";
import {Companion} from "./js/companion.js";
import {Camera} from "./js/camera.js";

const stage=document.querySelector("#learning-lab");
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

  const returnSnapshot=loadReturnSnapshot("03");
  const state=returnSnapshot?.shared?restoreSharedState(returnSnapshot.shared):loadState();
  if(returnSnapshot?.shared)saveState(state);
  const unlocked=true;
  const viewport=stage.querySelector(".learning-viewport");
  const world=stage.querySelector(".learning-world");
  const character=stage.querySelector(".learning-player");
  const companionElement=stage.querySelector(".learning-companion");
  const tokens=[...stage.querySelectorAll("[data-learning-token]")];
  const stations={
    pattern:stage.querySelector("[data-pattern-station]"),
    training:stage.querySelector("[data-training-station]"),
    prediction:stage.querySelector("[data-prediction-station]")
  };
  const exitGate=stage.querySelector("[data-learning-exit]");
  const exitLabel=stage.querySelector("[data-learning-exit-label]");
  const lock=stage.querySelector("[data-learning-lock]");
  const dataProgress=stage.querySelector("[data-learning-data-progress]");
  const stageProgress=stage.querySelector("[data-learning-stage]");
  const status=stage.querySelector("[data-learning-status]");
  const interaction=stage.querySelector("[data-learning-interaction]");
  const interactionPrompt=stage.querySelector("[data-learning-prompt]");
  const patternPanel=stage.querySelector("[data-pattern-panel]");
  const patternResult=stage.querySelector("[data-pattern-result]");
  const patternAnswers=[...stage.querySelectorAll("[data-pattern-answer]")];
  const trainingPanel=stage.querySelector("[data-training-panel]");
  const trainButton=stage.querySelector("[data-train-model]");
  const trainingProgress=stage.querySelector("[data-training-progress]");
  const trainingResult=stage.querySelector("[data-training-result]");
  const predictionPanel=stage.querySelector("[data-prediction-panel]");
  const predictionResult=stage.querySelector("[data-prediction-result]");
  const predictionAnswers=[...stage.querySelectorAll("[data-prediction-answer]")];
  const discoveryPanel=stage.querySelector("[data-research-discovery]");
  const completionPanel=stage.querySelector("[data-learning-completion]");
  const completionContinue=stage.querySelector("[data-learning-continue]");
  const completionResult=stage.querySelector("[data-learning-completion-result]");
  const pauseDialog=stage.querySelector("[data-learning-pause]");
  const closeButton=stage.querySelector("[data-learning-close]");
  const classicButton=stage.querySelector("[data-learning-classic]");
  const keys=new Set();
  const modalDialogs=[patternPanel,trainingPanel,predictionPanel,discoveryPanel,completionPanel,pauseDialog];
  const DATA_INTRO="Machine learning begins with data. Before a computer can learn, it needs examples.";
  const PATTERN_EXPLANATION="A machine-learning model learns patterns from examples rather than simply memorising one answer.";
  const TRAINING_EXPLANATION="The model has studied the examples and learned a relationship between sunlight and solar energy.";
  const PREDICTION_EXPLANATION="The model uses the pattern it learned from previous examples to make a prediction about new data.";
  const patternId="learning-pattern";
  const trainedId="learning-model-trained";
  const predictionId="learning-prediction";
  let enabled=false;
  let paused=false;
  let lastTime=performance.now();
  let nearbyInteraction=null;
  let completionDismissed=false;
  let trainingFrame=0;
  let trainingElapsed=returnSnapshot?.trainingElapsed||0;
  const player=new Player(character,viewport,world.clientWidth-110);
  const companion=new Companion(companionElement);
  const camera=new Camera(viewport,world);
  player.setKeys(keys);
  if(returnSnapshot?.player){
    Object.assign(player,returnSnapshot.player);
    player.render();
  }
  if(Number.isFinite(trainingElapsed)&&trainingElapsed>0){
    trainingProgress.value=Math.min(100,trainingElapsed/1800*100);
  }else{
    trainingElapsed=0;
  }

  tokens.forEach(token=>{
    token.style.left=Number(token.dataset.x)+"px";
    if(state.collected[token.dataset.learningToken])token.hidden=true;
  });
  Object.values(stations).forEach(stationElement=>{
    stationElement.style.left=Number(stationElement.dataset.x)+"px";
  });

  function setMode(on){
    if(!unlocked){
      stage.hidden=!on;
      lock.hidden=!on;
      toggle.setAttribute("aria-pressed",on?"true":"false");
      toggle.textContent=on?"Classic":"Adventure";
      if(on)stage.scrollIntoView({block:"start",behavior:"smooth"});
      return;
    }
    enabled=on;
    stage.hidden=!enabled;
    lock.hidden=true;
    toggle.setAttribute("aria-pressed",enabled?"true":"false");
    toggle.textContent=enabled?"Classic":"Adventure";
    if(enabled){
      player.maxX=world.clientWidth-110;
      stage.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
      viewport.focus({preventScroll:true});
    }
  }

  function dataCount(){
    return tokens.filter(token=>state.collected[token.dataset.learningToken]).length;
  }

  function currentStage(){
    if(dataCount()<tokens.length)return "data";
    if(!state.completed.includes(patternId))return "pattern";
    if(!state.completed.includes(trainedId))return "training";
    if(!state.completed.includes(predictionId))return "prediction";
    return "complete";
  }

  function levelComplete(){
    return dataCount()===tokens.length
      &&state.completed.includes(patternId)
      &&state.completed.includes(trainedId)
      &&state.completed.includes(predictionId);
  }

  function updateProgress(){
    const count=dataCount();
    const progressStage=currentStage();
    dataProgress.textContent="DATA COLLECTED "+count+"/"+tokens.length;
    stageProgress.textContent={
      data:"STAGE 1 · COLLECT DATA",
      pattern:"STAGE 2 · FIND PATTERNS",
      training:"STAGE 3 · TRAIN A MODEL",
      prediction:"STAGE 4 · MAKE A PREDICTION",
      complete:"ALL STAGES COMPLETE"
    }[progressStage];
    const complete=levelComplete();
    exitGate.classList.toggle("is-open",complete);
    exitGate.setAttribute("aria-label",complete?"Open Learning Lab exit":"Locked Learning Lab exit");
    exitLabel.textContent=complete?"OPEN":"LOCKED";

    if(count===tokens.length&&!state.completed.includes("learning-data-intro")){
      state.completed.push("learning-data-intro");
      state.xp+=5;
      saveState(state);
    }
    if(progressStage==="data")status.textContent="Find the glowing data tokens along the lab floor.";
    else if(progressStage==="pattern")status.textContent=DATA_INTRO;
    else if(progressStage==="training")status.textContent=PATTERN_EXPLANATION;
    else if(progressStage==="prediction")status.textContent=TRAINING_EXPLANATION;
    else status.textContent=PREDICTION_EXPLANATION;

    if(complete){
      let changed=false;
      if(!state.completed.includes("learning-lab")){
        state.completed.push("learning-lab");
        state.xp+=30;
        changed=true;
      }
      if(!state.unlocked.includes("adventure-04")){
        state.unlocked.push("adventure-04");
        changed=true;
      }
      if(changed)saveState(state);
    }

    if(state.completed.includes(trainedId)){
      trainingProgress.value=100;
      trainButton.disabled=true;
      trainingResult.textContent="MODEL TRAINED! "+TRAINING_EXPLANATION;
    }
  }

  function collectTokens(){
    tokens.forEach(token=>{
      const id=token.dataset.learningToken;
      if(state.collected[id]||player.y>60)return;
      if(Math.abs(player.x+55-Number(token.dataset.x))>=48)return;
      state.collected[id]=true;
      state.xp+=10;
      saveState(state);
      token.classList.add("is-collected");
      window.setTimeout(()=>{token.hidden=true},320);
      updateProgress();
      companion.react();
    });
  }

  function openPattern(){
    patternResult.textContent="Choose the pattern that fits all three examples.";
    patternAnswers.forEach(button=>{button.disabled=state.completed.includes(patternId)});
    if(state.completed.includes(patternId)){
      patternResult.textContent=PATTERN_EXPLANATION;
    }
    if(!patternPanel.open)patternPanel.showModal();
  }

  function answerPattern(answer){
    if(state.completed.includes(patternId))return;
    if(answer!=="positive"){
      patternResult.textContent="Not quite. Compare all three rows and try again.";
      return;
    }
    state.completed.push(patternId);
    state.xp+=15;
    saveState(state);
    updateProgress();
    patternResult.textContent=PATTERN_EXPLANATION;
    patternAnswers.forEach(button=>{button.disabled=true});
    companion.react();
  }

  function openTraining(){
    if(state.completed.includes(trainedId)){
      trainingProgress.value=100;
      trainButton.disabled=true;
      trainingResult.textContent="MODEL TRAINED! "+TRAINING_EXPLANATION;
    }else{
      trainingProgress.value=Math.min(100,trainingElapsed/1800*100);
      trainButton.disabled=false;
      trainingResult.textContent=trainingElapsed
        ?"Training progress preserved. Continue when you are ready."
        :"The model is ready to study the examples.";
    }
    if(!trainingPanel.open)trainingPanel.showModal();
  }

  function finishTraining(){
    trainingFrame=0;
    trainingElapsed=1800;
    trainingProgress.value=100;
    trainButton.disabled=true;
    if(!state.completed.includes(trainedId)){
      state.completed.push(trainedId);
      state.xp+=20;
      saveState(state);
    }
    updateProgress();
    trainingResult.textContent="MODEL TRAINED! "+TRAINING_EXPLANATION;
    companion.react();
  }

  function trainModel(){
    if(state.completed.includes(trainedId)||trainingFrame)return;
    trainButton.disabled=true;
    trainingResult.textContent="Training model…";
    trainingProgress.value=0;
    const started=performance.now()-trainingElapsed;
    const duration=1800;
    const advance=now=>{
      const progress=Math.min(100,((now-started)/duration)*100);
      trainingElapsed=progress/100*duration;
      trainingProgress.value=progress;
      if(progress>=100)finishTraining();
      else trainingFrame=requestAnimationFrame(advance);
    };
    trainingFrame=requestAnimationFrame(advance);
  }

  function openPrediction(){
    predictionResult.textContent="Choose the prediction based on the training examples.";
    predictionAnswers.forEach(button=>{button.disabled=state.completed.includes(predictionId)});
    if(state.completed.includes(predictionId))predictionResult.textContent="PREDICTION SUCCESSFUL! "+PREDICTION_EXPLANATION;
    if(!predictionPanel.open)predictionPanel.showModal();
  }

  function answerPrediction(answer){
    if(state.completed.includes(predictionId))return;
    if(answer!=="high"){
      predictionResult.textContent="Not quite. The training examples link high sunlight with high solar energy. Try again.";
      return;
    }
    state.completed.push(predictionId);
    state.xp+=15;
    saveState(state);
    updateProgress();
    predictionResult.textContent="PREDICTION SUCCESSFUL! "+PREDICTION_EXPLANATION;
    predictionAnswers.forEach(button=>{button.disabled=true});
    companion.react();
    predictionPanel.close();
    if(!discoveryPanel.open)discoveryPanel.showModal();
  }

  function updateInteraction(){
    const stageName=currentStage();
    const station=stations[stageName];
    nearbyInteraction=station&&Math.abs(player.x+55-Number(station.dataset.x))<90
      ?{type:stageName,element:station}
      :null;
    interaction.hidden=!nearbyInteraction;
    if(nearbyInteraction){
      interactionPrompt.textContent={
        pattern:"Open pattern challenge",
        training:"Open model training",
        prediction:"Make a prediction"
      }[nearbyInteraction.type];
    }
  }

  function interact(){
    if(!enabled||!nearbyInteraction)return;
    if(nearbyInteraction.type==="pattern")openPattern();
    if(nearbyInteraction.type==="training")openTraining();
    if(nearbyInteraction.type==="prediction")openPrediction();
  }

  function checkExitApproach(){
    const touchesExit=player.x<exitGate.offsetLeft+exitGate.offsetWidth
      &&player.x+character.offsetWidth>exitGate.offsetLeft;
    if(!touchesExit)completionDismissed=false;
    if(levelComplete()&&touchesExit&&!completionDismissed&&!completionPanel.open){
      completionPanel.showModal();
    }
  }

  patternAnswers.forEach(button=>button.addEventListener("click",()=>answerPattern(button.dataset.patternAnswer)));
  predictionAnswers.forEach(button=>button.addEventListener("click",()=>answerPrediction(button.dataset.predictionAnswer)));
  trainButton.addEventListener("click",trainModel);
  stage.querySelector("[data-learning-interact]").addEventListener("click",interact);
  completionPanel.addEventListener("cancel",()=>{completionDismissed=true});
  completionPanel.addEventListener("close",()=>{completionDismissed=true});
  pauseDialog.addEventListener("close",()=>{paused=false});
  completionContinue.addEventListener("click",()=>{
    if(!state.completed.includes("learning-lab"))state.completed.push("learning-lab");
    if(!state.unlocked.includes("adventure-04"))state.unlocked.push("adventure-04");
    if(!saveState(state)){
      completionResult.textContent="Progress could not be saved. Please try again.";
      return;
    }
    window.location.href="adventure-04.html?adventure=04#missing-researcher";
  });

  toggle.addEventListener("click",()=>setMode(stage.hidden));
  document.querySelectorAll("[data-learning-launch]").forEach(button=>{
    button.addEventListener("click",()=>setMode(true));
  });
  closeButton.addEventListener("click",()=>setMode(false));
  if(classicButton)classicButton.addEventListener("click",()=>{
    if(pauseDialog.open)pauseDialog.close();
    paused=false;
    setMode(false);
  });

  window.addEventListener("keydown",event=>{
    if(!enabled)return;
    const key=event.key.toLowerCase();
    if(key==="escape"){
      if(pauseDialog.open){pauseDialog.close();paused=false;event.preventDefault()}
      else if(!modalDialogs.some(dialog=>dialog.open)){
        pauseDialog.showModal();
        paused=true;
        event.preventDefault();
      }
      return;
    }
    if(modalDialogs.some(dialog=>dialog.open))return;
    if(["arrowleft","arrowright","arrowup","a","d","w"," ","shift","e","g"].includes(key))event.preventDefault();
    if(key==="g"){setMode(false);return}
    if(key==="e"){interact();return}
    if(key===" "||key==="arrowup"||key==="w")player.jump();
    keys.add(key);
  });
  window.addEventListener("keyup",event=>keys.delete(event.key.toLowerCase()));

  function bindTouch(selector,keysToAdd){
    const button=stage.querySelector(selector);
    if(!button)return;
    const down=event=>{event.preventDefault();keysToAdd.forEach(key=>keys.add(key))};
    const up=event=>{event.preventDefault();keysToAdd.forEach(key=>keys.delete(key))};
    button.addEventListener("pointerdown",down);
    button.addEventListener("pointerup",up);
    button.addEventListener("pointercancel",up);
  }
  bindTouch("[data-learning-left]",["arrowleft"]);
  bindTouch("[data-learning-right]",["arrowright"]);
  bindTouch("[data-learning-jump]",[" "]);
  stage.querySelector("[data-learning-jump]").addEventListener("click",()=>player.jump());

  function loop(now){
    if(document.hidden){lastTime=now;requestAnimationFrame(loop);return}
    const dt=Math.min(.032,(now-lastTime)/1000||.016);
    lastTime=now;
    if(enabled&&!paused&&!modalDialogs.some(dialog=>dialog.open)){
      player.update(dt);
      companion.update(player.x,player.grounded);
      camera.update(player.x,world.clientWidth);
      collectTokens();
      updateInteraction();
      checkExitApproach();
    }
    requestAnimationFrame(loop);
  }

  registerReturnSnapshot("03",()=>({
    shared:state,
    player:{x:player.x,y:player.y,vx:player.vx,vy:player.vy,facing:player.facing,grounded:player.grounded,coyote:player.coyote,jumpBuffer:player.jumpBuffer,state:player.state},
    trainingElapsed
  }));
  updateProgress();
  const shouldLaunch=new URLSearchParams(window.location.search).get("adventure")==="03";
  setMode(shouldLaunch&&unlocked);
  requestAnimationFrame(loop);
}
