(()=>{"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY="careconnect_demo_v1", AUTH="careconnect_user_v1";
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{assessments:[],appointments:[],alerts:[],profile:{}}}catch{return{assessments:[],appointments:[],alerts:[],profile:{}}}};
let db=read(), user=JSON.parse(localStorage.getItem(AUTH)||"null")||{name:"Patient Demo",email:"demo@careconnect.local",role:"Patient"};
const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateStr=d=>new Date(d).toLocaleString([], {dateStyle:"medium",timeStyle:"short"});
function toast(msg){let t=document.createElement("div");t.className="toast";t.textContent=msg;$("#toastWrap").append(t);setTimeout(()=>t.remove(),3300)}
function showModal(html){$("#modalContent").innerHTML=html;$("#modalBackdrop").classList.remove("hidden")}
function closeModal(){$("#modalBackdrop").classList.add("hidden")}
function go(page){$$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+page));$$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#pageCrumb").textContent=({overview:"Overview",triage:"Symptom checker",appointments:"Appointments",records:"Health records",clinician:"Clinician dashboard",alerts:"Emergency alerts"})[page]||"Overview";$("#sidebar").classList.remove("open");if(page==="overview")renderOverview();if(page==="appointments")renderAppointments();if(page==="records")renderRecords();if(page==="clinician")renderClinician();if(page==="alerts")renderAlerts();window.scrollTo({top:0,behavior:"smooth"})}
function priority(text,severity,worsening){
 const s=text.toLowerCase();
 const redFlags=[/chest pain|pressure in (my )?chest|heart attack/,/severe (difficulty|trouble) breathing|cannot breathe|can't breathe|gasping/,/face droop|one[- ]sided weakness|slurred speech|sudden weakness|stroke/,/unconscious|not responding|passed out|seizure/,/heavy bleeding|bleeding won't stop|severe bleeding/,/suicid(al|e) (thoughts|intent)|want to kill myself/];
 if(redFlags.some(r=>r.test(s)))return{level:"Emergency warning",key:"emergency",msg:"Your description includes a possible emergency warning sign. Call your local emergency number now or go to the nearest emergency department. Do not wait for this tool or an online reply."};
 if(Number(severity)>=5||worsening==="Yes"&&Number(severity)>=4)return{level:"Urgent review suggested",key:"urgent",msg:"Your reported severity or worsening symptoms suggest you should seek prompt medical assessment today. Contact a healthcare professional or urgent care service."};
 if(Number(severity)>=3||worsening==="Yes")return{level:"Professional follow-up suggested",key:"moderate",msg:"Arrange a conversation with a healthcare professional, especially if symptoms persist, worsen, or concern you."};
 return{level:"Routine guidance",key:"low",msg:"Monitor how you feel and consider routine advice from a healthcare professional if symptoms persist or you are concerned."};
}
function guidance(key){return key==="emergency"?"A possible emergency keyword was detected. This automated flag may be inaccurate, but it is safest to get emergency help immediately.":key==="urgent"?"Your selected severity or worsening status indicates that prompt in-person assessment may be appropriate.":key==="moderate"?"Keep track of changes and arrange professional follow-up. Seek help sooner if symptoms worsen.":"Stay hydrated if appropriate, rest, monitor symptoms, and seek professional advice if symptoms continue."}
function renderOverview(){
 $("#welcomeName").textContent=(user.name||"there").split(" ")[0];$("#miniName").textContent=user.name||"Patient Demo";$("#miniAvatar").textContent=(user.name||"P")[0].toUpperCase();$("#topAvatar")?.textContent;
 $("#statAssessments").textContent=db.assessments.length;$("#statAlerts").textContent=db.alerts.length;
 const upcoming=db.appointments.filter(a=>a.status!=="Cancelled").sort((a,b)=>a.date.localeCompare(b.date))[0];
 $("#statAppointment").textContent=upcoming?new Date(upcoming.date).toLocaleDateString([],{month:"short",day:"numeric"}):"—";$("#statAppointmentSub").textContent=upcoming?esc(upcoming.type):"No appointment scheduled";
 $("#profileStatus").textContent=db.profile.age?"Updated":"Incomplete";
 $("#activityList").innerHTML=db.assessments.length?db.assessments.slice(0,4).map(a=>`<div class="activity-row"><span class="activity-symbol">⌁</span><div><strong>Symptom assessment · ${esc(a.priority.level)}</strong><p>${esc(a.symptoms.slice(0,90))} · ${dateStr(a.created)}</p></div></div>`).join(""):`<div class="empty-state"><span>⌁</span><strong>No activity yet</strong><p>Your symptom checks and appointments will appear here.</p></div>`;
 $("#alertCount").textContent=db.alerts.length;$("#notificationDot").style.display=db.alerts.length?"block":"none";
}
function renderAppointments(){
 const box=$("#appointmentList");if(!db.appointments.length){box.innerHTML=`<div class="panel empty-state" style="grid-column:1/-1"><span>▣</span><strong>No appointments yet</strong><p>Use “Request appointment” to create a consultation request.</p></div>`;return}
 box.innerHTML=db.appointments.slice().reverse().map(a=>`<article class="appointment-card"><strong>${esc(a.type)}</strong><p>${esc(a.reason||"General consultation")}</p><div class="appointment-meta"><span class="status-tag">${esc(a.status)}</span><span>${new Date(a.date).toLocaleString([], {dateStyle:"medium",timeStyle:"short"})}</span><button data-cancel="${a.id}" ${a.status==="Cancelled"?"disabled":""}>Cancel</button></div></article>`).join("");
 $$("[data-cancel]").forEach(b=>b.onclick=()=>{let a=db.appointments.find(x=>x.id===b.dataset.cancel);if(a){a.status="Cancelled";save();renderAppointments();renderOverview();toast("Appointment request cancelled.")}});
}
function renderRecords(){
 let p=db.profile;$("#healthProfile").innerHTML=[["Full name",p.name||user.name||"Not provided"],["Age",p.age||"Not provided"],["Sex at birth",p.sex||"Not provided"],["Conditions",p.conditions||"None added"],["Medications",p.medications||"None added"],["Allergies",p.allergies||"Not added"]].map(x=>`<div class="detail-item"><small>${x[0]}</small><strong>${esc(x[1])}</strong></div>`).join("");
 $("#assessmentHistory").innerHTML=db.assessments.length?db.assessments.slice().reverse().map(a=>`<div class="history-item"><strong>${esc(a.priority.level)}</strong><p>${esc(a.symptoms.slice(0,120))}</p><small>${dateStr(a.created)}</small></div>`).join(""):`<div class="empty-state"><span>▤</span><strong>No assessments recorded</strong><p>Your completed symptom checks appear here.</p></div>`;
}
function renderClinician(){
 $("#clinTotal").textContent=db.assessments.length;$("#clinUrgent").textContent=db.assessments.filter(a=>["emergency","urgent"].includes(a.priority.key)).length;$("#clinQueue").textContent=db.assessments.filter(a=>a.priority.key==="moderate"||a.priority.key==="low").length;
 $("#clinicianRows").innerHTML=db.assessments.length?db.assessments.slice().reverse().map(a=>`<tr><td><strong>${esc(a.name)}</strong><br><small>${esc(a.age)} years</small></td><td>${dateStr(a.created)}</td><td>${a.severity}/5</td><td><span class="status-tag">${esc(a.priority.level)}</span></td><td><button class="table-action" data-view="${a.id}">Review</button></td></tr>`).join(""):`<tr><td colspan="5" class="table-empty">No submissions yet.</td></tr>`;
 $$("[data-view]").forEach(b=>b.onclick=()=>{let a=db.assessments.find(x=>x.id===b.dataset.view);if(!a)return;showModal(`<h2>Assessment review</h2><p><b>Patient:</b> ${esc(a.name)} · ${esc(a.age)} years</p><p><b>Symptoms:</b><br>${esc(a.symptoms)}</p><p><b>Duration:</b> ${esc(a.duration||"Not specified")} · <b>Severity:</b> ${a.severity}/5</p><p><b>Priority flag:</b> ${esc(a.priority.level)}</p><p>${esc(a.priority.msg)}</p><p><b>Context:</b> ${esc(a.conditions||"None")} · Medications: ${esc(a.medications||"None")} · Allergies: ${esc(a.allergies||"Not provided")}</p><button class="btn btn-primary btn-wide" id="closeReview">Close review</button>`);$("#closeReview").onclick=closeModal});
}
function renderAlerts(){
 $("#alertList").innerHTML=db.alerts.length?db.alerts.slice().reverse().map(a=>`<article class="alert-card ${a.key==="emergency"?"emergency":""}"><span class="alert-icon">!</span><div><strong>${esc(a.title)}</strong><p>${esc(a.message)}</p><small>${esc(a.patient)} · ${dateStr(a.created)} · Local browser alert only</small></div></article>`).join(""):`<div class="panel empty-state"><span>♢</span><strong>No alerts generated</strong><p>High-priority flags from symptom checks will appear here.</p></div>`;
 $("#alertCount").textContent=db.alerts.length;
}
function profileModal(){
 let p=db.profile;showModal(`<h2>Edit health profile</h2><p>Keep these details current for your own reference. Only enter information in this demo if you are comfortable storing it in this browser.</p><form id="profileForm" class="modal-form"><label>Full name<input name="name" value="${esc(p.name||user.name||"")}" required maxlength="70"></label><label>Age<input name="age" type="number" min="1" max="120" value="${esc(p.age||"")}"></label><label>Sex at birth<select name="sex"><option value="">Prefer not to say</option>${["Female","Male","Intersex"].map(v=>`<option ${p.sex===v?"selected":""}>${v}</option>`).join("")}</select></label><label>Existing conditions<input name="conditions" value="${esc(p.conditions||"")}"></label><label>Medications<input name="medications" value="${esc(p.medications||"")}"></label><label>Allergies<input name="allergies" value="${esc(p.allergies||"")}"></label><button class="btn btn-primary btn-wide">Save profile</button></form>`);
 $("#profileForm").onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);db.profile=Object.fromEntries(f.entries());save();closeModal();renderRecords();renderOverview();toast("Health profile updated.")};
}
function appointmentModal(){
 let min=new Date(Date.now()+3600000);min.setMinutes(0,0,0);let minv=new Date(min.getTime()-min.getTimezoneOffset()*60000).toISOString().slice(0,16);
 showModal(`<h2>Request an appointment</h2><p>Submitting a request does not confirm a booking. Your care team would need to contact you to confirm.</p><form id="appointmentForm" class="modal-form"><label>Consultation type<select name="type" required><option value="">Choose a type</option><option>General consultation</option><option>Primary care</option><option>Follow-up visit</option><option>Mental wellbeing support</option><option>Other</option></select></label><label>Preferred date and time<input name="date" type="datetime-local" min="${minv}" required></label><label>Reason for visit<textarea name="reason" rows="3" maxlength="500" placeholder="Briefly describe what you need help with"></textarea></label><button class="btn btn-primary btn-wide">Submit request →</button></form>`);
 $("#appointmentForm").onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));db.appointments.push({...f,id:crypto.randomUUID(),status:"Request submitted"});save();closeModal();renderAppointments();renderOverview();toast("Appointment request saved in this demo.")};
}
$("#triageForm").onsubmit=e=>{
 e.preventDefault();let name=$("#patientName").value.trim(),age=Number($("#patientAge").value),symptoms=$("#symptoms").value.trim(),severity=$("#severity").value;
 if(!name||!Number.isInteger(age)||age<1||age>120||symptoms.length<8||!severity){toast("Please complete the required fields.");return}
 let p=priority(symptoms,severity,$("#worsening").value),created=new Date().toISOString(),a={id:crypto.randomUUID(),name,age,sex:$("#patientSex").value,duration:$("#duration").value,symptoms,severity:Number(severity),worsening:$("#worsening").value,conditions:$("#conditions").value,medications:$("#medications").value,allergies:$("#allergies").value,priority:p,created};
 db.assessments.push(a);
 if(p.key==="emergency"||p.key==="urgent")db.alerts.push({id:crypto.randomUUID(),key:p.key,title:p.level+" flag generated",message:p.msg,patient:name,created});
 db.profile={...db.profile,name,age,sex:a.sex,conditions:a.conditions,medications:a.medications,allergies:a.allergies};save();
 let box=$("#triageResult");box.classList.remove("hidden");box.innerHTML=`<div class="result-header"><div><div class="eyebrow">ASSESSMENT SUMMARY · DEMO</div><h3>Assessment organized</h3></div><span class="result-priority priority-${p.key}">${esc(p.level)}</span></div><p>${esc(p.msg)}</p><p><b>Suggested next step:</b> ${esc(guidance(p.key))}</p><p><b>Symptoms recorded:</b> ${esc(symptoms)}</p><div class="result-actions"><button class="btn btn-secondary" id="viewAlert">View alerts</button><button class="btn btn-primary" id="newCheck">Start another check</button></div><p class="privacy-note">This is a rule-based demonstration, not a clinically validated NLP/GenAI model. No healthcare professional has been notified.</p>`;
 $("#viewAlert").onclick=()=>go("alerts");$("#newCheck").onclick=()=>{$("#triageForm").reset();box.classList.add("hidden");window.scrollTo({top:0,behavior:"smooth"})};
 renderOverview();toast("Symptom information saved.");
 if(p.key==="emergency"){showModal(`<h2 style="color:var(--red)">Emergency warning sign detected</h2><p>${esc(p.msg)}</p><p><b>In India, call 112 for emergency assistance.</b> If you are elsewhere, call your local emergency number. Do not drive yourself if you feel unsafe. This website does not contact emergency services.</p><button class="btn btn-primary btn-wide" id="emergencyOkay">I understand</button>`);$("#emergencyOkay").onclick=closeModal}
 box.scrollIntoView({behavior:"smooth",block:"center"});
};
$$(".nav-link").forEach(b=>b.onclick=()=>go(b.dataset.page));$$("[data-goto]").forEach(b=>b.onclick=()=>go(b.dataset.goto));
$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("open");$("#modalClose").onclick=closeModal;$("#modalBackdrop").onclick=e=>{if(e.target===$("#modalBackdrop"))closeModal()};
$("#newAppointmentBtn").onclick=appointmentModal;$("#editProfileBtn").onclick=profileModal;$("#profileBtn").onclick=profileModal;$("#notificationBtn").onclick=()=>go("alerts");$("#refreshClinician").onclick=()=>{renderClinician();toast("Queue refreshed.")};
$("#emergencyHelp").onclick=()=>showModal(`<h2 style="color:var(--red)">Emergency guidance</h2><p>If someone may be experiencing a life-threatening emergency, call emergency services immediately. In India, dial <b>112</b>. Do not wait for an AI assessment or a response from this website.</p><p>For non-life-threatening concerns, contact a qualified healthcare professional or local urgent care provider.</p><button class="btn btn-primary btn-wide" id="emergencyClose">Close</button>`),$("#emergencyClose").onclick=closeModal;
$("#noticeClose").onclick=()=>$(".notice-strip").classList.add("hidden");
$("#logoutBtn").onclick=()=>{localStorage.removeItem(AUTH);toast("Demo session signed out.");setTimeout(()=>location.href="login.html",350)};
$("#topAvatar")?.addEventListener("click",profileModal);
renderOverview();renderAppointments();renderRecords();
})();