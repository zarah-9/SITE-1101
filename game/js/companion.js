export class Companion{
  constructor(element){
    this.element=element;
    this.x=110;
  }
  update(playerX,grounded){
    const target=Math.max(20,playerX-(playerX>this.x?92:42));
    this.x+=(target-this.x)*.045;
    this.element.style.left=this.x+"px";
    this.element.style.bottom=(grounded?78:118)+"px";
  }
  react(){
    this.element.classList.remove("is-celebrating");
    void this.element.offsetWidth;
    this.element.classList.add("is-celebrating");
  }
}
