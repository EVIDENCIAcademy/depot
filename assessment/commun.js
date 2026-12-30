var API='https://kmjmmyymmkczlaauyzlx.supabase.co/rest/v1/rpc/',CLE_PUB='sb_publishable_QVgT8RcDyY65O_wNODodVA_8rXbOvkJ';
function rpc(f,b){return fetch((window.API_ESSAI||API)+f,{method:'POST',headers:{'Content-Type':'application/json',apikey:CLE_PUB},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json()})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
