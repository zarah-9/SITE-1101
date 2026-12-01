(function(){
  const stage=document.querySelector("#launch-meadow");
  if(!stage)return;
  const header=document.querySelector(".header-bar");
  const toggle=document.createElement("button");
  toggle.type="button";
  toggle.className="adventure-toggle";
  toggle.textContent="Adventure";
  if(header)header.insertBefore(toggle,header.querySelector(".nav-toggle"));

  const saved=(()=>{try{return localStorage.getItem("curiosity_adventure")==="on"}catch(error){return false}})();
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let enabled=saved&&!reduced;
  const viewport=stage.querySelector(".adventure-viewport");
  const world=stage.querySelector(".adventure-world");
  const character=stage.querySelector(".student-character");
  const collectible=stage.querySelector(".collectible");
  function setMode(on){
    enabled=on&&!reduced;
    stage.hidden=!enabled;
    toggle.setAttribute("aria-pressed",enabled?"true":"false");
    toggle.textContent=enabled?"Classic":"Adventure";
    try{localStorage.setItem("curiosity_adventure",enabled?"on":"off")}catch(error){}
    if(enabled){stage.scrollIntoView({block:"start",behavior:reduced?"auto":"smooth"});viewport.focus({preventScroll:true})}
  }
  toggle.addEventListener("click",()=>setMode(!enabled));
  stage.querySelector(".adventure-close").addEventListener("click",()=>setMode(false));
  setMode(enabled);

  let x=170,y=0,vy=0,facing=1,walking=false,grounded=true,collected=false;
  const keys=new Set();
  function clamp(value,min,max){return Math.min(max,Math.max(min,value))}
  function render(){
    character.style.left=x+"px";
    character.style.bottom=(78+y)+"px";
    character.classList.toggle("is-facing-left",facing<0);
    character.classList.toggle("is-walking",walking&&grounded);
    character.classList.toggle("is-idle",!walking&&grounded);
    character.classList.toggle("is-jumping",!grounded);
    const camera=Math.round(clamp(viewport.clientWidth/2-x,-400,0));
    world.style.transform="translate3d("+camera+"px,0,0)";
  }
  function jump(){
    if(!grounded||reduced)return;
    vy=13;grounded=false;
  }
  function step(){
    if(!enabled){requestAnimationFrame(step);return}
    const left=keys.has("arrowleft")||keys.has("a");
    const right=keys.has("arrowright")||keys.has("d");
    walking=(left||right);
    if(left){x-=4.2;facing=-1}
    if(right){x+=4.2;facing=1}
    x=clamp(x,20,1300);
    if(!grounded){y+=vy;vy-=0.72;if(y<=0){y=0;vy=0;grounded=true}}
    if(!collected){
      const cx=870,cy=356;
      if(Math.abs(x-cx)<58&&y+110>cy-38){
        collected=true;collectible.hidden=true;
      }
    }
    render();
    requestAnimationFrame(step);
  }
  window.addEventListener("keydown",event=>{
    if(!enabled)return;
    const key=event.key.toLowerCase();
    if(["arrowleft","arrowright","a","d"," ","arrowup","w"].includes(key))event.preventDefault();
    keys.add(key);
    if(key===" "||key==="arrowup"||key==="w")jump();
  });
  window.addEventListener("keyup",event=>keys.delete(event.key.toLowerCase()));
  viewport.addEventListener("pointerdown",()=>{
    if(!enabled)return;
    viewport.focus({preventScroll:true});
  });
  render();
  requestAnimationFrame(step);
})();
