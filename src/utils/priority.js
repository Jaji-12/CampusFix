// Transparent rule-based suggestion (no AI). Returns {level, reason}.
const HIGH=['electricity','power cut','power failure','blackout','fire','smoke','short circuit','sparking','flood','leak','gas','water supply','entire block','whole block','all classrooms','everyone','unsafe','danger','exam'];
const LOW=['minor','small','paint','scratch','dust','cosmetic','loose','sticker','poster','bulb','broken chair','fan noise'];
export function suggestPriority(text=''){
  const t=text.toLowerCase();
  const h=HIGH.find(k=>t.includes(k)); if(h) return {level:'High',reason:`Contains "${h}" – safety or large-scale impact.`};
  const l=LOW.find(k=>t.includes(k)); if(l) return {level:'Low',reason:`Contains "${l}" – minor issue.`};
  if(t.trim().length>15) return {level:'Medium',reason:'Affects normal use of a room or service.'};
  return null;
}
