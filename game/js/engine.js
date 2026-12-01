export const XP_FOR_LEVEL=[0,100,250,450,700];

export function levelForXP(xp){
  let level=1;
  for(let i=1;i<XP_FOR_LEVEL.length;i++){
    if(xp>=XP_FOR_LEVEL[i])level=i+1;
  }
  return level;
}

export function xpForNext(level){
  return XP_FOR_LEVEL[level]||XP_FOR_LEVEL[XP_FOR_LEVEL.length-1];
}
