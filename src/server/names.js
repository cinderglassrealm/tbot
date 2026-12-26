/* ===== Name filter (2026-11-16) — copied from Oakharrow; used by the server =====
   Blocks offensive account and character names, and names that pretend to be staff or the game's own
   characters. Letters are normalized first (case, spaces, - ' _ removed; 0→o, 1→i, 3→e, 4→a, 5→s, 7→t, @→a, $→s),
   so "Sh1t Head" and "s-h-i-t" are caught. Long words are matched anywhere in the name; short words only as a
   whole word, so names like Cassandra or Hancock pass. */
export const NameFilter=(function(){
 const ANY=['fuck','shit','cunt','bitch','nigger','nigga','faggot','fagot','retard','whore','slut','penis','vagina','pussy','asshole','dickhead','cocksucker','motherfuck','rapist','nazi','hitler','kkk','molest','pedo','paedo','tranny','chink','kike','wetback','gook','beaner','jizz','porn','dildo','titties','twat','bollock','bastard','killyourself','heilhitler','siegheil'];
 const WORD=['ass','fag','dick','cock','hoe','fap','sex','homo','coon','negro','crap','piss','arse','knob','tit','tits','cum','anal','rape','spic','dyke','kys','boner','clit','wank'];
 const STAFF=['admin','administrator','moderator','mod','gm','gamemaster','staff','support','official','system','server','turnipbottom','tbot','oakharrow','anthropic','claude','maren','pip','bram'];
 const leet=s=>String(s||'').toLowerCase().replace(/[0@4]/g,c=>({'0':'o','@':'a','4':'a'}[c])).replace(/1|!|\|/g,'i').replace(/3/g,'e').replace(/[5$]/g,'s').replace(/7/g,'t');
 function check(name){const l=leet(name),flat=l.replace(/[^a-z]/g,''),words=l.split(/[^a-z]+/).filter(Boolean);
  if(ANY.some(w=>flat.includes(w)))return'That name isn’t allowed. Please pick another.';
  if(words.some(w=>WORD.includes(w))||WORD.includes(flat))return'That name isn’t allowed. Please pick another.';
  if(STAFF.includes(flat)||/^(admin|moderator|gamemaster|official)/.test(flat)||/^(mod|gm|staff)([^a-z]|$)/.test(l))return'That name is reserved. Please pick another.';
  return''}
 return{check}})();
// Rude words only (reserved names like Pip are fine in chat)
export const isRude=t=>/allowed/.test(NameFilter.check(t));
