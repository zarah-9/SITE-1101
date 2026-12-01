export const STORAGE_KEY="curiosity_game_v1";

export function loadState(){
  const fallback={xp:0,level:1,collected:{},completed:[],discoveries:[],unlocked:[],sound:false};
  try{
    const value=JSON.parse(localStorage.getItem(STORAGE_KEY));
    if(!value||typeof value!=="object")return fallback;
    return {...fallback,...value,collected:value.collected&&typeof value.collected==="object"?value.collected:{},
      completed:Array.isArray(value.completed)?value.completed:[],
      discoveries:Array.isArray(value.discoveries)?value.discoveries:[],
      unlocked:Array.isArray(value.unlocked)?value.unlocked:[]};
  }catch(error){return fallback}
}

export function saveState(state){
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));return true}catch(error){return false}
}
