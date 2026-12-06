import {moveToward} from "./physics.js";

export class Player{
  constructor(element,viewport,maxX=1450){
    this.element=element;
    this.viewport=viewport;
    this.maxX=maxX;
    this.x=170;
    this.y=0;
    this.vx=0;
    this.vy=0;
    this.facing=1;
    this.grounded=true;
    this.coyote=0;
    this.jumpBuffer=0;
    this.state="idle";
  }
  setKeys(keys){
    this.keys=keys;
  }
  jump(power=13.2){
    this.jumpBuffer=.12;
    this.jumpPower=power;
  }
  update(dt){
    const left=this.keys.has("arrowleft")||this.keys.has("a");
    const right=this.keys.has("arrowright")||this.keys.has("d");
    const running=this.keys.has("shift");
    const speed=running?7.2:4.6;
    const target=(right?speed:0)+(left?-speed:0);
    this.vx=moveToward(this.vx,target,target?Math.max(.5,Math.abs(target)*.12):.48);
    if(left)this.facing=-1;
    if(right)this.facing=1;

    this.coyote=this.grounded?.12:Math.max(0,this.coyote-dt);
    this.jumpBuffer=Math.max(0,this.jumpBuffer-dt);
    if(this.jumpBuffer>0&&this.coyote>0){
      this.vy=this.jumpPower||13.2;
      this.grounded=false;
      this.coyote=0;
      this.jumpBuffer=0;
    }
    if(!this.keys.has(" ")&&!this.keys.has("w")&&this.vy>5)this.vy*=.94;

    this.vy-=29*dt;
    this.x+=this.vx;
    this.y+=this.vy;
    if(this.y<=0){
      if(!this.grounded)this.state="landing";
      this.y=0;
      this.vy=0;
      this.grounded=true;
    }else{
      this.grounded=false;
    }
    this.x=Math.max(20,Math.min(this.maxX,this.x));

    if(!this.grounded)this.state=this.vy>0?"jumping":"falling";
    else if(Math.abs(this.vx)>.35)this.state=running?"running":"walking";
    else this.state="idle";
    this.render();
  }
  render(){
    this.element.style.left=this.x+"px";
    this.element.style.bottom=(78+this.y)+"px";
    this.element.classList.toggle("is-facing-left",this.facing<0);
    this.element.classList.toggle("is-walking",this.state==="walking"||this.state==="running");
    this.element.classList.toggle("is-running",this.state==="running");
    this.element.classList.toggle("is-idle",this.state==="idle");
    this.element.classList.toggle("is-jumping",this.state==="jumping");
    this.element.classList.toggle("is-falling",this.state==="falling");
  }
}
