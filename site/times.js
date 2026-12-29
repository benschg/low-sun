// A time as minutes, seconds and tenths, where times are compared: at the finish and in the lists. By itself, because the start screen needs it before any road is there
export const exact=t=>{const d=Math.round(Math.max(0,t)*10),s=Math.floor(d/10)%60;return`${Math.floor(d/600)}:${String(s).padStart(2,'0')}.${d%10}`};
// Nico's time before anybody has ridden there is only known to the second
export const round=t=>{const s=Math.round(t);return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
