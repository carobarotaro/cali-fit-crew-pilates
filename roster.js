'use strict';
// Roster photos are processed locally in the browser; only confirmed calendar dates are saved.
let rosterMonth='',rosterRows={},rosterText='',rosterPreview='',rosterNotice='',rosterOcrBusy=false,rosterExpanded=false;
const ROSTER_LABELS=['Home / off duty','Hotel / layover','Flight / standby / duty','Recovery / leave'];
const monthDays=m=>{if(!/^\d{4}-\d{2}$/.test(m))return [];const [y,n]=m.split('-').map(Number);return Array.from({length:new Date(y,n,0).getDate()},(_,i)=>m+'-'+String(i+1).padStart(2,'0'))};
function initRoster(m){rosterMonth=m;rosterRows={};for(const d of monthDays(m)){const r=state.days[d];rosterRows[d]=r?.roster?{loc:r.loc,note:r.roster.note||''}:{loc:-1,note:''}}}
function parseRoster(text,m){
 const result={}, dates=monthDays(m),[yyyy,mm]=m.split('-').map(Number);const mons=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
 const matchDate=line=>{let x=line.trim().match(/^(?:[A-Z]{3}\s+)?(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/i);if(x)return +x[1]===yyyy&&+x[2]===mm?+x[3]:null;
 x=line.trim().match(/^(?:[A-Z]{3}\s+)?(\d{1,2})[-/.](\d{1,2})(?:[-/.]\d{2,4})?\b/i);if(x)return +x[2]===mm?+x[1]:null;
 x=line.trim().match(/^(?:[A-Z]{3}\s+)?(\d{1,2})\s*([A-Z]{3,9})\b/i);if(x&&mons.includes(x[2].slice(0,3).toUpperCase()))return mons.indexOf(x[2].slice(0,3).toUpperCase())+1===mm?+x[1]:null;
 x=line.trim().match(/^(?:MON|TUE|WED|THU|FRI|SAT|SUN)?\s*(\d{1,2})\b(?=\s|$)/i);return x?+x[1]:null};
 let current=null;
 for(const raw of String(text).split(/\r?\n/)){let line=raw.trim();if(!line)continue;const day=matchDate(line);if(day&&day<=dates.length)current=dates[day-1];if(!current)continue;const upper=line.toUpperCase();let loc=-1;
 if(/\b(LAYOVER|HOTEL|NIGHT STOP|NIGHTSTOP|REST AT HOTEL)\b/.test(upper))loc=1;
 else if(/\b(FLIGHT|DUTY|STANDBY|STBY|SBY|REPORT|POSITIONING|DEADHEAD|TURNAROUND|TRAINING|SIM|RESERVE)\b|\b[A-Z]{2}\s?\d{2,4}\b/.test(upper))loc=2;
 else if(/\b(RECOVERY|SICK|LEAVE|VACATION|REST)\b/.test(upper))loc=3;
 else if(/\b(OFF|DAY OFF|DO|HOME|FREE)\b/.test(upper))loc=0;
 if(loc!==-1){const prior=result[current];if(!prior||prior.loc!==2||loc===2)result[current]={loc,note:line.slice(0,120)}}
 }return result;
}
function rosterView(){if(!rosterMonth)initRoster(selected.slice(0,7));const days=monthDays(rosterMonth);
 return '<details class="card roster-card" id="rosterPane" '+(rosterExpanded?'open':'')+'><summary><span class="eyebrow">Cabin crew calendar</span><strong>Upload roster & plan training</strong></summary><div style="margin-top:12px"><p>Take a screenshot or photograph of the roster. Scan the image, check each date, then build a flexible training plan around your flights.</p><div class="field"><label for="rosterMonth">Roster month</label><input id="rosterMonth" type="month" value="'+esc(rosterMonth)+'"></div><label class="roster-upload" for="rosterPhoto">＋ Choose roster photo<input id="rosterPhoto" type="file" accept="image/*"></label>'+(rosterPreview?'<img class="roster-preview" src="'+esc(rosterPreview)+'" alt="Selected roster photograph">':'')+'<p class="muted">The image stays on this device. Text recognition runs locally in your browser. Only confirmed dates and notes are saved to your account.</p><button type="button" class="btn full" id="scanRoster" '+(!rosterPreview||rosterOcrBusy?'disabled':'')+'>'+ (rosterOcrBusy?'Reading photo…':'Read roster image')+'</button><div class="notice" id="rosterNotice" role="status">'+esc(rosterNotice||'Check the extracted details; roster layouts vary. You can also assign dates manually.')+'</div><div class="field"><label for="rosterText">Recognized text / paste roster text</label><textarea id="rosterText" rows="4" placeholder="e.g. 10 DEC OFF, 11 DEC FLIGHT, 12 DEC LAYOVER">'+esc(rosterText)+'</textarea><button class="btn secondary full" id="parseRoster">Suggest dates from text</button></div><h3>Review & correct your dates</h3><p class="muted">Unassigned days are left unchanged. Flight and recovery days will never be scheduled as strength sessions.</p><div class="roster-bulk"><button class="btn secondary" id="rosterAllHome">Mark unassigned home</button><button class="btn secondary" id="rosterClear">Clear draft</button></div>'+days.map(d=>{const r=rosterRows[d]||{loc:-1,note:''};const old=state.days[d];let locked=old?.finished||Object.keys(old?.sets||{}).length>0;return '<div class="roster-row"><div><b>'+fmt(d,{weekday:'short',day:'numeric'})+'</b><small>'+esc(r.note||'')+'</small></div><select data-roster-date="'+d+'" aria-label="Roster '+d+'" '+(locked?'disabled':'')+'><option value="-1" '+(r.loc===-1?'selected':'')+'>Unassigned</option>'+ROSTER_LABELS.map((x,i)=>'<option value="'+i+'" '+(r.loc===i?'selected':'')+'>'+x+'</option>').join('')+'</select>'+(locked?'<span class="muted">Workout log preserved</span>':'')+'</div>'}).join('')+'<button class="btn full" id="applyRoster">Confirm dates & build training plan</button><p class="muted">Home and hotel sessions are spaced out, aiming for your weekly training goal. You can adjust equipment, energy and time later.</p></div></details>'}
function applyRosterRows(rows){
 const assigned=Object.entries(rows).filter(([d,r])=>r.loc>=0&&d>=state.profile.start).sort(([a],[b])=>a.localeCompare(b));if(!assigned.length)return {saved:0,strength:0,skipped:0};
 let saved=0,skipped=0,strength=0;
 const protectedDay=r=>r?.finished||Object.keys(r?.sets||{}).length>0;
 const weekKey=d=>Math.floor(daysBetween(state.profile.start,d)/7);
 let reserved=new Set(Object.entries(state.days).filter(([d,r])=>protectedDay(r)&&((r.finished&&r.modeDone==='strength')||(!r.finished&&Object.keys(r.sets||{}).length>0))).map(([d])=>d));
 // Preserve existing plans outside the edited month and all completed/logged days.
 for(const [d,r] of Object.entries(state.days))if(!rows[d]&&r.mode==='strength'&&!r.finished)reserved.add(d);
 for(const [d,item] of assigned){if(protectedDay(state.days[d])){skipped++;continue}
  const r=state.days[d]??={loc:0,equip:0,energy:0,minutes:30,sets:{},swaps:{},meals:{},recovery:{},finished:false,mode:'auto'};
  const oldLoc=r.loc;r.loc=item.loc;r.roster={note:item.note||''};r.mode='recover';if(item.loc!==oldLoc||!r.rosterApplied){if(item.loc===1){r.equip=4;r.minutes=30;r.swaps={}}else if(item.loc===0){r.equip=0;r.minutes=45;r.swaps={}}}r.rosterApplied=true;saved++;
 }
 const eligible=assigned.filter(([d,r])=>!protectedDay(state.days[d])&&r.loc<2);
 for(const [d,item] of eligible){if([...reserved].filter(x=>weekKey(x)===weekKey(d)).length>=state.profile.target)continue;if(reserved.has(shift(d,-1))||reserved.has(shift(d,1)))continue;
  // Prefer recovered days: after a flight use a short, adjustable session.
  const row=state.days[d];row.mode='strength';if(state.days[shift(d,-1)]?.loc===2)row.minutes=15;reserved.add(d);strength++;
 }
 save();return {saved,strength,skipped};
}
function rosterDraw(){if(tab==='plan')render()}
async function scanPhoto(){
 if(!rosterPreview||rosterOcrBusy)return;rosterOcrBusy=true;rosterNotice='Starting on-device text recognition. This can take a minute…';rosterDraw();let worker;
 try{
   if(!window.Tesseract){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js';s.onload=resolve;s.onerror=()=>reject(Error('OCR engine could not load'));document.head.append(s)})}
   const deadline=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(Error('Recognition timed out')),ms))]);
   worker=await deadline(Tesseract.createWorker('eng',1,{logger:m=>{if(m.status==='recognizing text'){rosterNotice='Reading text '+Math.round((m.progress||0)*100)+'%';const el=document.querySelector('#rosterNotice');if(el)el.textContent=rosterNotice}}}),90000);
   const out=await deadline(worker.recognize(rosterPreview),90000);rosterText=out.data.text||'';const found=parseRoster(rosterText,rosterMonth);Object.assign(rosterRows,found);rosterNotice=Object.keys(found).length+' date suggestions found. Review and correct every date before saving. If the roster table could not be read, assign dates using the list.';
 }catch(e){rosterNotice='Photo recognition was unavailable on this device. You can still paste the roster text or assign dates manually.'}finally{if(worker)await worker.terminate().catch(()=>{});rosterOcrBusy=false;rosterDraw()}
}
document.addEventListener('toggle',e=>{if(e.target.id==='rosterPane')rosterExpanded=e.target.open},true);
document.addEventListener('change',e=>{
 if(e.target.id==='rosterMonth'){initRoster(e.target.value);rosterNotice='';rosterDraw()}
 if(e.target.id==='rosterPhoto'){const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith('image/')){rosterNotice='Please select a supported image.';rosterDraw();return}if(f.size>20*1024*1024){rosterNotice='Please select a smaller image (under 20 MB).';rosterDraw();return}const reader=new FileReader();reader.onload=()=>{rosterPreview=String(reader.result);rosterNotice='Photo ready. Tap Read roster image.';rosterDraw()};reader.readAsDataURL(f)}
 if(e.target.dataset.rosterDate){const d=e.target.dataset.rosterDate;rosterRows[d]={...rosterRows[d],loc:+e.target.value}}
});
document.addEventListener('input',e=>{if(e.target.id==='rosterText')rosterText=e.target.value});
document.addEventListener('click',e=>{const id=e.target.closest('button')?.id;if(!id)return;
 if(id==='scanRoster')scanPhoto();
 if(id==='parseRoster'){const found=parseRoster(rosterText,rosterMonth);Object.assign(rosterRows,found);rosterNotice=Object.keys(found).length+' date suggestions found. Review and correct the dates.';rosterDraw()}
 if(id==='rosterAllHome'){for(const r of Object.values(rosterRows))if(r.loc<0)r.loc=0;rosterDraw()}
 if(id==='rosterClear'){for(const d of monthDays(rosterMonth))rosterRows[d]={loc:-1,note:''};rosterDraw()}
 if(id==='applyRoster'){const r=applyRosterRows(rosterRows);rosterNotice=r.saved?'Saved '+r.saved+' dates · '+r.strength+' strength sessions planned · '+r.skipped+' logged dates preserved. Open each date in Today to adjust equipment and energy.':'No new dates were assigned. Choose dates on or after your program start.';rosterDraw()}
});
