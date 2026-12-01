export function moveToward(current,target,maxDelta){
  if(current<target)return Math.min(current+maxDelta,target);
  if(current>target)return Math.max(current-maxDelta,target);
  return target;
}

export function overlaps(a,b){
  return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
}

export function rectFor(element,world,scale=1){
  const x=Number.parseFloat(element.dataset.worldX||element.style.left)||0;
  const y=Number.parseFloat(element.dataset.worldY||0);
  const rect=element.getBoundingClientRect();
  return {left:x,right:x+rect.width*scale,top:y,bottom:y+rect.height*scale,width:rect.width*scale,height:rect.height*scale};
}
