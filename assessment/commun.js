var API='https://kmjmmyymmkczlaauyzlx.supabase.co/rest/v1/rpc/',CLE_PUB='sb_publishable_QVgT8RcDyY65O_wNODodVA_8rXbOvkJ';
function rpc(f,b){return fetch((window.API_ESSAI||API)+f,{method:'POST',headers:{'Content-Type':'application/json',apikey:CLE_PUB},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json()})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* parcours du manager : code, question, choix, plusieurs réponses ; mêmes libellés dans le questionnaire et le rapport */
window.PARC=[
['p',"Aujourd'hui, vous dirigez",[['exp','Pas encore d\'équipe'],['eq','Une équipe ou un projet'],['serv','Un service'],['fonc','Une direction'],['dir','L\'entreprise']]],
['x','Expérience professionnelle',[['a','Moins de 5 ans'],['b','5 à 10 ans'],['c','11 à 20 ans'],['d','Plus de 20 ans']]],
['m','Expérience de manager',[['a','Aucune'],['b','Moins de 3 ans'],['c','3 à 5 ans'],['d','6 à 10 ans'],['e','Plus de 10 ans']]],
['e','Personnes encadrées',[['a','Aucune'],['b','1 à 5'],['c','6 à 15'],['d','16 à 50'],['e','Plus de 50']]],
['d','Postes déjà occupés',[['com','Commerce et marketing'],['fin','Finance et comptabilité'],['rh','Ressources humaines'],['ops','Production et logistique'],['proj','Projets et technique'],['num','Informatique et digital'],['qual','Qualité et sécurité'],['adm','Administration et juridique'],['dg','Direction générale'],['aut','Autre domaine']],1],
['o','Vous aspirez à devenir',[['dg','Directeur général'],['du','Directeur d\'unité ou d\'agence'],['df','Directeur de fonction'],['ms','Manager dans une spécialité'],['ent','Entrepreneur'],['gest','Gestionnaire dans un domaine']]],
['od','Dans quel domaine ?',[['gen','Direction générale'],['com','Commerce et marketing'],['fin','Finance'],['rh','Ressources humaines'],['ops','Production et logistique'],['proj','Projets'],['num','Digital et IA'],['qual','Qualité et sécurité'],['aut','Autre']]]];
