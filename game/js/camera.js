export class Camera{
  constructor(viewport,world){
    this.viewport=viewport;
    this.world=world;
    this.x=0;
  }
  update(playerX,worldWidth=null){
    if(document.hidden)return;
    const width=this.viewport.clientWidth;
    const target=worldWidth
      ?Math.max(width-worldWidth,Math.min(0,width*.5-playerX))
      :Math.max(-250,Math.min(250,width*.5-playerX));
    this.x+=(target-this.x)*.07;
    this.world.style.transform=`translate3d(${this.x}px,0,0)`;
  }
}
