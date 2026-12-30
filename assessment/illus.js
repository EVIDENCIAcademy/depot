// Illustrations de l'assessment : une par module, l'accueil et la partie comportementale. Dessins vectoriels, nets à toute taille.
window.IL=(function(){
var N='#072F61',S='#38B6FF',G='#7281A4',W='#fff',P='#A9DBFB',L='#D3DEEC',V='#0E7A57',M='#8FE0BF';
// buste : x = centre, y = bas du buste
function b(x,y,k,c,t,h){return '<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-32 0v-8c0-20 12-32 32-32s32 12 32 32v8z" fill="'+c+'"/><path d="M-8-52h16v14l-8 8-8-8z" fill="'+t+'"/><circle cy="-63" r="17" fill="'+t+'"/>'+(h==1?'<path d="M-19-62c-2-24 12-27 20-27 13 0 22 9 18 27-4-9-11-13-20-13-8 0-14 4-18 13z" fill="'+N+'"/>':h==2?'<path d="M-20-44c-5-32 4-46 20-46s25 14 20 46h-7c3-14 2-24-3-27-8 1-16-1-21-5-4 5-6 16-2 32z" fill="'+N+'"/>':'')+'</g>'}
function r(x,y,w,h,q,c,p){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+q+'" fill="'+c+'" '+(p||'')+'/>'}
function t(d,c,w,p){return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+(p||'')+'/>'}
function o(x,y,q,c,p){return '<circle cx="'+x+'" cy="'+y+'" r="'+q+'" fill="'+c+'" '+(p||'')+'/>'}
function f(d,c,p){return '<path d="'+d+'" fill="'+c+'" '+(p||'')+'/>'}
function roue(x,y,q,c,i){for(var a=0,s='';a<8;a++)s+='<rect x="'+(-q*.2)+'" y="'+(-q*1.32)+'" width="'+q*.4+'" height="'+q*.6+'" rx="2" fill="'+c+'" transform="rotate('+a*45+')"/>';return '<g transform="translate('+x+' '+y+')">'+s+'<circle r="'+q+'" fill="'+c+'"/><circle r="'+q*.42+'" fill="'+i+'"/></g>'}
function fond(c){return r(0,0,400,300,24,'#E1F1FD')+(c||o(292,120,128,'#CDE8FB'))}
function carte(x,y,w,h){return r(x,y,w,h,12,W,'stroke="#C5D9EC" stroke-width="2"')}
var I={
org:['Un organigramme relie un responsable à trois équipes',fond()+t('M200 118v34M80 178v-26h240v26M200 152v26',N,4)+
 carte(136,30,128,90)+b(172,106,.72,N,P,1)+r(202,56,46,9,4,N)+r(202,74,34,7,3,L)+r(202,88,40,7,3,L)+
 [[80,S,2],[200,G,1],[320,S,1]].map(function(a){return carte(a[0]-48,178,96,88)+b(a[0],238,.66,a[1],P,a[2])+r(a[0]-28,246,56,7,3,L)}).join('')+roue(338,60,20,S,'#CDE8FB')+roue(372,92,13,G,'#CDE8FB')],
lead:['Une personne partage une vision avec son équipe',fond(o(200,118,118,'#CDE8FB'))+
 carte(112,24,176,92)+f('M126 104l38-46 22 24 30-44 58 66z',P)+f('M176 104l40-66 58 66z',S)+t('M216 38V26',N,3)+f('M217 22h22l-6 6 6 6h-22z',N)+t('M190 104c4-12 24-10 20-22s6-14 6-22',W,4,'stroke-dasharray="1 8"')+
 b(66,262,.95,G,P,1)+b(334,262,.95,G,P,2)+b(126,270,1.05,S,P,2)+b(274,270,1.05,S,P,1)+b(200,284,1.42,N,P,1)+f('M200 230l-9 10 9 34 9-34z',S)+r(0,276,400,24,0,'#B9DCF5')+r(0,276,400,4,0,N)],
ia:['Un ordinateur portable relié à une puce d\'intelligence artificielle',fond()+
 r(56,92,214,142,12,N)+r(68,104,190,118,5,W)+f('M34 234h258l-14 20a8 8 0 0 1-7 4H55a8 8 0 0 1-7-4z',G)+r(136,234,54,7,3,N)+
 r(80,118,70,8,4,N)+r(80,134,52,6,3,L)+r(80,146,60,6,3,L)+[[84,186,24],[102,172,38],[120,178,32],[138,160,50]].map(function(a,i){return r(a[0],a[1],12,a[2],2,i==3?S:P)}).join('')+
 t('M170 192l20-18 18 10 34-36',S,5)+o(242,148,6,N)+t('M170 210h74',L,4)+
 t('M306 122v44h-40M322 122v66h-30M290 122v20h-20M280 60V36h-24M306 60V28M332 60V36h26M342 76h30M342 92h36M342 108h26',G,3)+
 [[266,166],[292,188],[256,36],[306,28],[358,36],[372,76],[378,92],[368,108]].map(function(a){return o(a[0],a[1],5,S)}).join('')+r(270,56,74,70,12,N)+r(282,68,50,46,7,S)+'<text x="307" y="99" font-family="Nunito,Arial" font-weight="900" font-size="24" text-anchor="middle" fill="'+N+'">IA</text>'],
strat:['Un cavalier d\'échecs et un itinéraire vers l\'objectif',fond()+
 (function(){for(var s='',y=0;y<3;y++)for(var x=0;x<8;x++){var a=function(u,v){return (200+(u-4)*(38+v*7))+' '+(204+v*25)};s+=f('M'+a(x,y)+'L'+a(x+1,y)+'L'+a(x+1,y+1)+'L'+a(x,y+1)+'z',(x+y)%2?W:P)}return s})()+
 f('M36 279h328v10a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z',G)+
 f('M84 262h100c2-12-6-20-14-26-10-9-9-22 0-36 16-26 18-62-6-88-8-9-18-14-30-16l-10-16-9 17c-16 6-26 19-33 36l-25 35c-4 7-3 12 1 17l7 8c5 5 10 5 16 2l15-9c8-1 14-3 20-8-1 22-22 34-28 54-3 11-3 20-4 30z',N)+
 t('M136 104c22 12 30 42 18 74',S,6)+o(106,136,5,W)+r(76,256,116,14,6,N)+r(70,268,128,12,5,G)+
 t('M222 238h46v-58h56v-52',S,6,'stroke-dasharray="2 13"')+o(222,238,9,N)+o(324,96,34,W,'stroke="'+N+'" stroke-width="6"')+o(324,96,19,S)+o(324,96,7,N)],
fin:['Des pièces, un graphique en hausse et une calculatrice',fond()+carte(130,34,216,150)+
 t('M152 160h174',L,4)+[[160,34,P],[194,52,P],[228,46,G],[262,76,S],[296,98,N]].map(function(a){return r(a[0],158-a[1],22,a[1],4,a[2])}).join('')+t('M156 104l38-20 34 8 34-32 42-14',S,5)+f('M294 38l20 5-13 15z',S)+
 r(268,152,96,116,12,N)+r(280,164,72,26,5,P)+t('M322 178h20',N,5)+[0,1,2].map(function(y){return [0,1,2].map(function(x){return r(280+x*26,200+y*20,20,14,4,x==2&&y==2?S:W)}).join('')}).join('')+
 [[70,5,S],[134,8,S],[198,3,S]].map(function(a){for(var s='',i=0;i<a[1];i++)s+=r(a[0]-30,252-i*15,60,17,8,i%2?S:P,'stroke="'+N+'" stroke-width="3"');return s}).join('')+r(28,268,344,6,3,N)],
mkt:['Une cible et des groupes de clients, dont un est choisi',fond(o(142,140,132,'#CDE8FB'))+
 o(142,140,100,N)+o(142,140,80,W)+o(142,140,60,S)+o(142,140,38,W)+o(142,140,17,N)+t('M142 140L232 50',G,7)+f('M222 60l4-28 22-20 2 20 20 2-20 22z',S,'stroke="'+N+'" stroke-width="4" stroke-linejoin="round"')+
 t('M92 236l-22 42M192 236l22 42',N,9)+
 r(254,92,122,84,14,W,'stroke="'+S+'" stroke-width="5"')+b(292,164,.72,N,P,2)+b(338,164,.72,S,P,1)+o(372,96,15,N)+t('M365 96l5 6 9-11',W,4)+
 r(254,192,122,84,14,'#EDF5FC')+b(284,262,.56,L,L,0)+b(315,262,.56,L,L,0)+b(346,262,.56,L,L,0)],
rh:['Un profil de compétences et un parcours d\'évolution',fond()+carte(30,34,152,206)+r(30,34,152,64,12,P)+b(106,132,1,N,W,2)+r(66,144,80,9,4,N)+
 [[166,84,S],[188,108,S],[210,62,G]].map(function(a){return r(48,a[0],116,10,5,L)+r(48,a[0],a[1],10,5,a[2])}).join('')+
 r(204,226,52,44,5,P)+r(256,190,52,80,5,S)+r(308,150,58,120,5,N)+r(20,268,360,6,3,N)+
 b(230,226,.72,G,W,1)+b(282,190,.72,N,W,1)+b(337,150,.78,S,W,1)+t('M222 134c14-32 40-52 74-62',N,4,'stroke-dasharray="2 9"')+f('M337 24l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z',S)],
proj:['Un planning de projet avec ses jalons',fond()+carte(34,40,270,200)+r(34,40,270,34,12,N)+r(34,60,270,14,0,N)+[0,1,2,3,4].map(function(i){return r(116+i*37,53,22,7,3,i==2?S:G)}).join('')+
 t('M108 74v166M145 74v166M182 74v166M219 74v166M256 74v166','#E3ECF5',2)+[92,124,156,188].map(function(y,i){return r(48,y+4,[44,34,48,38][i],8,4,L)}).join('')+
 r(112,90,66,18,9,S)+r(150,122,72,18,9,G)+r(186,154,74,18,9,S)+r(224,186,62,18,9,N)+t('M178 99h8v23M222 131h8v23M260 163h8v23',N,3)+f('M200 212l10 10-10 10-10-10z',S)+t('M200 74v136',S,3,'stroke-dasharray="3 7"')+
 o(322,214,50,W,'stroke="'+N+'" stroke-width="8"')+t('M322 184v32l20 12',N,7)+o(322,214,6,S)+t('M322 172v4M322 252v4M280 214h4M360 214h4',G,5)+r(306,146,32,12,4,N)+
 o(330,76,24,S)+t('M319 77l8 9 15-19',W,6)],
inno:['Une ampoule entourée d\'idées et d\'essais',fond(o(200,136,122,'#CDE8FB'))+
 t('M200 22V8M116 58l-11-11M284 58l11-11M86 136H70M314 136h16',S,6)+
 f('M200 36c-50 0-84 36-84 80 0 30 15 48 30 66 9 11 12 20 13 32h82c1-12 4-21 13-32 15-18 30-36 30-66 0-44-34-80-84-80z',W,'stroke="'+N+'" stroke-width="7"')+
 roue(184,118,24,S,W)+roue(228,150,16,G,W)+t('M186 214v-40M214 214v-32',N,4)+
 r(160,212,80,15,6,N)+r(164,231,72,13,6,G)+r(170,248,60,12,6,N)+f('M184 262h32c-2 10-8 14-16 14s-14-4-16-14z',G)+
 '<g transform="rotate(-7 60 214)">'+r(24,176,74,70,6,S)+t('M38 196h46M38 212h34M38 228h40',N,5)+'</g><g transform="rotate(6 338 214)">'+r(302,176,74,70,6,P)+f('M328 194l28 17-28 17z',N)+'</g>'+t('M104 222c12 8 24 10 36 8M260 230c12 2 24-2 34-10',N,3,'stroke-dasharray="2 8"')],
perf:['Un tableau de bord avec un cadran, une courbe et des objectifs',fond()+r(32,34,336,210,16,N)+r(46,48,308,182,8,W)+f('M172 244h56l8 26h-72z',G)+r(136,268,128,10,5,N)+
 t('M72 150a56 56 0 0 1 112 0',L,16)+t('M72 150a56 56 0 0 1 88-46',S,16)+t('M128 150l26-34',N,6)+o(128,150,10,N)+r(100,172,56,9,4,N)+r(108,188,40,7,3,L)+
 r(206,62,134,74,8,'#EDF5FC')+t('M218 122l26-20 24 10 28-28 30-6',S,5)+o(326,78,6,N)+
 [150,176,202].map(function(y,i){return r(208,y,18,18,5,i<2?S:L)+(i<2?t('M212 '+(y+9)+'l4 5 7-9',W,3):'')+r(236,y+5,[96,78,88][i],8,4,L)}).join('')],
// tête de profil, cerveau et comportements
cerveau:['Un visage de profil, son cerveau, et les comportements du manager : décider, déléguer, communiquer, conduire le changement',
 o(200,150,146,'#7CCFFF')+
 f('M150 286v-44c-32-20-50-52-50-90 0-60 46-106 106-106 56 0 98 38 102 92l22 38c3 6 1 11-5 13l-15 4v24c0 16-10 25-26 25h-22v44z',W)+
 f('M196 74c-13-10-31-6-37 7-17-1-29 12-26 28-14 9-15 29-2 39 0 17 17 28 32 22 9 9 24 9 33 1z',S)+
 f('M200 74c12-11 31-8 38 5 17-2 30 12 27 27 14 9 14 30 0 39-2 17-19 26-33 20-9 9-23 11-32 6z',V)+
 t('M160 82c-1 11 7 18 17 17M134 112c10-2 18 4 20 13M132 147c8 3 17 0 21-8M164 169c-3-10 3-19 13-20M178 124c-8-3-10-13-4-19',N,4.5)+
 t('M237 80c1 11-6 18-16 18M264 108c-10-2-18 4-20 13M264 144c-8 3-16 0-20-7M232 165c3-9-2-18-11-20M220 122c8-2 11-11 6-18',W,4.5)+t('M198 74v98',W,5)+f('M190 172h20c2 14-2 24-8 34h-12c4-12 4-22 0-34z',P)+
 t('M112 72L78 56M104 220L70 240M296 74l28-22M314 226l18 12',N,4,'stroke-dasharray="2 9"')+
 o(50,50,38,M)+t('M50 72V52M50 52L34 36M50 52l16-16M34 46V35h11M66 46V35H55',N,5.5)+
 o(46,250,38,W)+b(32,268,.5,N,N,0)+b(62,268,.5,V,V,0)+t('M36 226h20m-6-6l6 6-6 6',G,4)+
 o(350,46,38,W)+f('M330 30h40a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6h-20l-12 11V60h-8a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6z',N)+t('M334 41h32M334 50h20',M,4)+
 o(356,250,38,M)+t('M336 254a20 20 0 0 1 34-17M376 246a20 20 0 0 1-34 17M371 226v12h-12M341 274v-12h12',N,5.5)],
accueil:['Dix marches, une par module, mènent au diplôme',fond(o(286,120,120,'#CDE8FB'))+
 [0,1,2,3,4,5,6,7,8,9].map(function(i){return r(24+i*35.4,256-i*13,33,18+i*13,4,i==9?N:i%3==2?S:i%3==1?G:P)}).join('')+r(16,272,368,6,3,N)+
 t('M44 222C120 214 190 190 262 142',S,5,'stroke-dasharray="2 12"')+b(62,254,.8,N,W,2)+
 f('M292 56l74 28-74 28-74-28z',N)+f('M252 101v28c0 10 18 18 40 18s40-8 40-18v-28l-40 15z',S)+t('M292 84l60 10v30',G,5)+f('M345 120h14l4 24h-22z',G)]
};
var X={};Object.keys(I).forEach(function(k){X[k]=function(c,muet){return '<svg class="'+(c||'vis')+'" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" '+(muet?'aria-hidden="true"':'role="img" aria-label="'+I[k][0].replace(/"/g,'')+'"')+'><g clip-path="inset(0 round 24px)" style="clip-path:inset(0 round 24px)">'+I[k][1]+'</g></svg>'}});return X})();
