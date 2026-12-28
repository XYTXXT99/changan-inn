/* 归燕小像 — original, hand-drawn modular character art.
 * Each numbered choice is a heritable feature. Coordinates use a 300-unit sheet.
 * The gradient and clip names are scoped for multiple copies of the same sitter. */
(function(){
'use strict';
let serial=0;
const eight=new Set(['hair','eye','brow','nose','lip']);
 // An ultralight dry-paper weave. A repeating SVG path is cheap on iPhone screens.
 let dots='',lite='';
 for(let i=0;i<167;i++){
   const x=(i*57+Math.floor(Math.sin(i*48)*113)+300)%290/10;
   const y=(i*19+Math.floor(Math.cos(i*63)*97)+300)%310/10;
   const tick='M'+x+' '+y+'l.31 -.17';
   if(i%2) dots+=tick;else lite+=tick;
 }

window.Portrait=function(p,age){
 const g=p.genes||{},v=k=>Math.abs(g[k]|0)%(eight.has(k)?8:6);
 const male=p.sex==='男', baby=age<4, child=age<13,teen=age<18, m=male&&!teen, old=age>=56, mid=age>=41;
 const pick=(k,...a)=>a[v(k)], uid='portrait'+(++serial)+'_',url=k=>'url(#'+uid+k+')';
 const path=(d,f,s='none',w=1,o=1)=>'<path d="'+d+'" fill="'+f+'"'+(s==='none'?'':' stroke="'+s+'" stroke-width="'+w+'"')+(o===1?'':' opacity="'+o+'"')+'/>';
 const brush=(d,s,w=.75,o=1)=>path(d,'none',s,w,o);
 const oval=(x,y,rx,ry,f,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(o===1?'':' opacity="'+o+'"')+'/>';
 const group=(a,b)=>'<g '+a+'>'+b+'</g>', T=(t,b)=>group('transform="'+t+'"',b), fade=(o,b)=>group('opacity="'+o+'"',b);
 const F=(x,y,sx,sy,b)=>T('translate('+x+' '+y+') scale('+sx+' '+sy+') translate('+(-x)+' '+(-y)+')',b);
 const both=d=>d+T('translate(300) scale(-1 1)',d);
 const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const rot=(a,x,y,b)=>T('rotate('+a+' '+x+' '+y+')',b);
 const ink='#482720',nib='#321b1d', vermilion='#9e3527', blush='#d87355', jade='#436353', ivory='#fff0cc', gold='#e9ac50';
 const [s0,s1,s2,s3]=pick('skin',
 ['#fff1da','#ffd8b7','#e6a181','#aa5d45'],['#fff5eb','#ffe0cd','#eeb49f','#b66a5a'],
 ['#fff0dc','#f7c5a4','#dc9065','#a3553d'],['#ffedcb','#f0bb8f','#d38d5f','#994e37'],
 ['#ffefe6','#ffd2bc','#e99f87','#a95f52'],['#ffdfbb','#e9ad86','#c17954','#884932']);
 const drawEye=v('eye'), hairNo=v('hair'),part=v('fringe'),hood=v('robe'),dec=v('orn'),alt=part>=3;
 const frosted=!alt&&((male&&hairNo===6)||(!male&&hairNo===7));
 const [h0,h1,h2,h3]=old?['#27212a','#514950','#948585','#e7d5bd']:frosted?pick('hairColor',
 ['#36333c','#6a6369','#aca5a1','#f3ebe3'],['#23293e','#535a74','#999cb7','#e2e6ff'],
 ['#422c26','#876250','#bfa08d','#ffece3'],['#33212a','#71505b','#b68f92','#ffe3da'],
 ['#2b2237','#615067','#a893b8','#f5e6ff'],['#1f3334','#456264','#829f9f','#ddf4f1']):pick('hairColor',
 ['#1f171b','#3e2725','#744c3c','#c19b71'],['#141421','#282534','#525069','#9f9ab4'],
 ['#321b18','#663321','#a95d3b','#e8b477'],['#221522','#472332','#884149','#eaaa82'],
 ['#1a1620','#342333','#6b475c','#c09798'],['#17242a','#292f35','#536569','#94aaa4']);
 const [coat,dye,trim,o2]=pick('cloth',['#7b906a','#304d45','#ced3a1','#ac4533'],['#a44037','#542431','#db9470','#39303c'],['#628993','#2c515e','#adc9be','#594638'],['#49506b','#292b45','#8c91ab','#8e492c'],['#d89641','#8e492c','#eed188','#623831'],['#957191','#54374e','#dfadc0','#553d59']);
 const [eyeDark,eyeLight]=pick('iris',['#542f29','#b5783f'],['#292737','#686f99'],['#6c3430','#d26b40'],['#332726','#855032'],['#294448','#6a9b81'],['#48304a','#a36783']);
 const Stops=(stops)=>stops.map((s,i)=>'<stop offset="'+(i/(stops.length-1))+'" stop-color="'+s[0]+'" stop-opacity="'+s[1]+'"/>').join('');
 const grad=(k,rad,col,attribs='')=>{const tag=rad?'radialGradient':'linearGradient';return '<'+tag+' id="'+uid+k+'" '+attribs+'>'+Stops(col.map(c=>typeof c==='string'?[c,1]:c))+'</'+tag+'>'};
 const vertical='x1="0" y1="0" x2="0" y2="1"',diag='x1="0" y1="0" x2="0.8" y2="1"';
 let defs=grad('paper',1,['#fff8e6','#f6e8cc','#edd4b0'],'cx=".5" cy=".4" r=".75"')+
 grad('skin',1,[s0,s1,s2],'cx=".51" cy=".52" r=".62" fx=".46" fy=".44"')+
 grad('neck',0,[s3,s2,s1],vertical)+grad('shade',0,[[s3,.47],[s3,0]],vertical)+grad('lip',0,male?['#823b2c','#ae6654','#cd916c']:['#9e4135','#cc5747','#ec9972'],vertical)+
 grad('cheek',1,[['#fc7858',.42],['#f58763',.23],['#ee7150',0]])+
 grad('shadeEye',1,[[s3,.56],[s3,.24],[s2,0]])+grad('sclera',0,['#a2695b','#ffece0','#fff8df'],vertical)+grad('iris',0,['#130e16',eyeDark,eyeLight],vertical)+
 grad('hair',0,[h0,h2,h1,h0],diag)+grad('glow',0,[h1,h2,h1,h0],diag)+grad('locks',0,[h1,h0,h2,h1,h0])+
 grad('robe',0,[dye,coat,trim,coat,dye]) +grad('coat',0,[trim,coat,dye],diag)+grad('gold',0,['#a3682d','#ffe7a5','#c5853a','#ffdb88'],diag)+
 grad('cloth',0,[dye,o2,dye],diag);
 if(!male)defs+=grad('petal',0,['#fe9773','#c8422c','#7f1c24'],vertical);
 const gu=url('gold'),cg=url('coat'),mg=url('robe'),fg=url('skin'),hg=url('hair'),lg=url('locks'),gl=url('glow');
 // A plum blossom, inlaid jade, and tiny engraved heads of dress pins.
 function bloom(x,y,r,cloth=false){
   const pet=path('M0 1 Q-14 -5 -9 -14 Q-5 -20 0 -16 Q5 -21 8 -15 Q14 -8 0 1',cloth?trim:url('petal'),cloth?trim:'#812729',.6)+brush('M-5 -12 Q-2 -9 0 -2 M4 -11 Q2 -6 .3 0',cloth?coat:'#fcba8d',.64,.65);
   return T('translate('+x+' '+y+') scale('+(r/18)+')',loop(5,i=>rot(i*72,0,0,pet))+loop(7,i=>rot(i*51,0,0,brush('M0 0L-1 -7',ivory,.78)+oval(-1,-7,1.2,1.2,gold)))+oval(0,0,2.5,2.5,gu));
 }
 function stud(x,y,r,c=gu){return oval(x,y,r+.7,r+.7,ink)+oval(x,y,r,r,c)+oval(x-r*.19,y-r*.28,r*.4,r*.4,'#fff0bd',.86)}
 function tassel(x,y,len,c){
  return brush('M'+x+' '+y+'v'+len,ink,.92)+stud(x,y+5,2.4)+stud(x,y+len*.72,2.2,c)+T('translate('+x+' '+(y+len)+')',path('M0 -1Q-4 5 -3 14Q0 18 4 14Q4 7 0 -1',c,ink,.65)+brush('M-1 13L0 3 2 14',ivory,.55,.7));
 }
 // Hand-inked Hanfu: upper, lower and alternate lapels stay independent of palette.
 const dressBase='M-2 305 Q15 262 44 253 Q80 241 113 222 L119 208 Q150 199 181 208 L187 222 Q207 236 246 247 Q283 254 303 305Z';
 const brocade=male?
   brush('M24 287l8 -13 16 4 6 15M29 288l5 -9 10 2 4 9M35 288l2 -5 5 1',trim,1.3):
   bloom(38,283,7,true)+brush('M27 289 Q35 274 46 299 M27 271Q35 291 49 273',ivory,.76);
 defs+='<g id="'+uid+'brocade">'+brocade+'</g>';
 const weave=loop(3,i=>both(T('translate('+(i*18)+' '+(i*-6)+')','<use href="#'+uid+'brocade"/>')));
 const clouds=both(brush('M11 297C42 287 22 268 45 266C65 266 53 281 46 277C40 274 44 270 48 272 M43 266Q51 252 65 265C85 285 60 291 61 278Q64 280 66 275 M16 298C47 288 26 268 45 269 M71 253Q80 256 80 265Q95 257 97 278',trim,1.2,.74));
 const seams=both(path('M43 254Q76 245 87 298L94 301Q86 265 75 257Q101 266 109 302L113 303L99 254Q114 264 129 286L122 235Q71 241 43 254',dye,'none',1,.54)+brush('M68 254Q82 269 86 296 M52 256 Q32 270 21 290 M105 251 Q93 254 109 287',trim,1.1,.62));
 let body=path(dressBase,mg,ink,1.45)+seams+(hood===1||hood===4?clouds:fade(.59,weave));
 body+=both(brush("M6 299Q32 259 59 254 M12 299Q39 259 62 254 M82 248L99 285 M79 251Q90 275 91 303 M62 259L81 303",dye,.76,.61));
 body+=both(path("M89 245Q73 259 65 282L72 274L70 303L93 300Q81 274 89 245",dye,"none",1,.25));
 const neck=path('M120 184Q124 222 112 230Q129 256 162 272L190 231Q180 217 182 180Z',url('neck'),ink,1.1)+path('M121 186Q128 215 161 231L181 199L180 181',s3,'none',1,.5)+brush('M129 214L139 233M179 211Q172 225 173 234',s3,1,.56);
 body+=neck;
 const lapL=path('M118 212Q113 217 110 224Q122 241 151 279L160 265Q141 244 118 212','#faeacb',ink,1.05)+path('M109 224L102 229Q123 271 145 292L155 281Q115 235 109 224',o2,ink,.95);
 const lapR=path('M181 209Q178 232 133 292L141 300Q191 237 190 225Q185 216 181 209','#fff0d7',ink,1.05)+path('M189 222Q183 240 133 302L148 304Q187 254 196 229Z',o2,ink,.96)+brush('M191 229Q175 258 144 298',gold,.92);
 const lC=path('M106 222Q113 239 150 282L136 306Q97 259 90 232Z',cg,ink,1.08)+brush('M96 234Q105 257 138 297',trim,1.5);
 const rC=path('M197 226Q201 239 146 303L169 305Q212 257 213 235Z',cg,ink,1.12)+brush('M206 237Q188 270 161 302',trim,1.25);
 const high=path('M111 216Q149 229 189 216L194 240Q151 256 106 240Z',dye,ink,1.4)+brush('M114 222Q148 232 186 221 M110 237Q149 249 190 238',gu,2);
 body+=lapL+lC+lapR+rC;
 if(hood===0)body+=both(path('M86 236Q75 251 69 275L83 261L92 296Q87 252 100 238Z',dye,'none',1,.43)+brush('M61 255L72 268L88 236M88 282L89 248',trim,.98,.76));
 if(m)body+=path('M121 214L144 244L126 206Z',s3,'none',1,.42);
 if(hood===1)body+=both(path('M-2 302Q6 266 43 246Q96 221 106 228Q120 257 147 298L134 304Q93 246 15 297Z',url('cloth'),ink,1.1)+brush('M9 285Q63 236 96 238L120 267 M22 279Q69 249 87 259 M48 257Q65 262 74 251M77 261Q94 238 110 270',gold,1.2))+stud(206,245,8);
 if(hood===2)body+=both(path('M41 255Q74 228 106 222Q113 238 136 266L128 277Q104 259 41 255Z',cg,dye,.83)+brush('M57 254Q100 245 128 273 M66 242Q95 225 117 254',trim,1.05)+stud(94,248,6,jade))+(male?both(brush('M73 241L91 233L108 242',gu,1.65)):brush('M92 248Q130 282 209 248',gold,1.2));
 if(hood===3)body+=high+path('M105 235Q151 248 198 235L224 302H76Z',mg,ink,1.02)+brush('M170 243Q161 270 165 302',dye,1.5)+loop(3,i=>brush('M155 '+(250+i*19)+'h19',ink,2.6)+stud(165,250+i*19,3.2));
 if(hood===4)body+=path('M106 212Q85 217 49 248Q75 243 98 271Q141 276 177 303L232 301Q169 266 139 248Q114 231 106 212',url('cloth'),ink,1.2)+brush('M74 240Q106 250 127 270M94 225Q129 267 211 298',trim,2)+stud(126,252,6);
 if(hood===5)body+=path('M88 233Q151 265 212 234Q227 236 246 250Q178 284 144 283Q97 285 52 248Z',url('cloth'),ink,1.07)+brush('M66 250Q113 267 141 270Q172 277 238 249 M91 240Q137 267 201 243',trim,1.23)+stud(151,270,6.5,jade);
 if(!male&&hood!==3&&!baby)body+=brush('M119 223Q151 241 181 222',gu,1.14)+stud(150,232,4.35,dec===1?jade:gu);
 if(child)body=T('translate(0 '+(baby?-15:-9)+')',F(150,213,baby?.85:.93,1.22,body));
 if(baby)body+=path("M117 195 Q150 206 181 195L204 218Q181 247 152 264Q119 242 98 219Z",cg,ink,1)+path("M106 216Q151 248 194 215Q151 255 106 216",trim)+stud(150,249,6,gu);
 if(m)body=F(150,218,1.055,1.025,body);
 // Ears, jawline and translucent planes of the face
 let ears=both(path('M96 132Q86 121 83 133Q80 150 94 163Q103 172 108 160L103 139Z',fg,ink,1)+path('M97 139Q88 126 87 137Q84 144 94 155L100 153Z',s3)+brush('M90 150Q93 141 98 145M94 153L99 155',ink,.72,.63));
 const jaw=pick('face',2,-1,4,1,-1,3.8), tall=pick('face',-.2,3.5,-2.2,0,1,2.5), chin=pick('face',1.5,0,3,-1.8,4,-1);
 const cy=(baby?197:child?203:m?214:207)+tall, W=90-jaw-(m?2:0), J=102-jaw-(m?3:0)-(child?1:0), point=(m?10:8)+chin+(child?3:0);
 let faceD='M150 54 Q'+(W-3)+' 52 '+W+' 116 C'+W+' 132 '+(W+5)+' 149 '+J+' '+(m?178:174)+' Q'+(J+3)+' 185 '+(150-point)+' '+(cy-2)+' Q150 '+(cy+2)+' '+(150+point)+' '+(cy-2)+' Q'+(297-J)+' 185 '+(300-J)+' '+(m?178:174)+' C'+(295-W)+' 149 '+(300-W)+' 132 '+(300-W)+' 116 Q'+(303-W)+' 52 150 54Z';
 if(child)faceD='M150 54Q80 55 89 118C91 148 91 168 107 181Q128 '+cy+' 150 '+cy+'Q172 '+cy+' 193 181C209 168 209 148 211 118Q220 55 150 54Z';
 if(m)faceD='M150 54Q84 52 '+W+' 116Q'+(W+4)+' 163 '+(W+12)+' '+(176+chin*.52)+'Q'+(W+16)+' 186 '+(150-point)+' '+(cy-4)+' Q150 '+(cy+1)+' '+(150+point)+' '+(cy-4)+' Q'+(284-W)+' 186 '+(288-W)+' '+(176+chin*.52)+'Q'+(296-W)+' 163 '+(300-W)+' 116Q216 52 150 54Z';
 let face=path(faceD,fg,ink,1.45)+
 path('M95 136L105 177Q110 184 122 191Q109 178 110 159Z',s3,'none',1,.14)+
 path('M101 103Q100 152 109 162Q96 138 95 126Z',s3,'none',1,.37)+
 oval(150,135,40,52,s0,.17)+
 path('M93 107Q138 77 156 87Q176 75 207 115L198 71L149 62L114 65Z',url('shade'),'none',1,.45);
 // Subtle pink under-eye color, tapering double eyelid and a clipped, ringed iris
 function eye(){
  const type=drawEye;
  const x=121, y=134;
  const [upper,lower,tilt,width]=(male?[
   [5.4,4.3,4.6,1.02],[5.5,3.5,.5,.95],[6.5,5.2,2.2,1],[4.8,4.5,-.3,1],
   [5.7,5.5,1.4,.96],[4.9,4.1,5.9,1.07],[4.2,3.6,2.4,1.1],[6.8,5.3,.2,1.04]
  ]:[
   [6.3,5.8,3.5,1],[6,6.2,-.8,.96],[6.4,6.5,-.2,1.06],[7.3,5.8,4.7,1.04],
   [5.9,4.2,.7,.95],[5.6,4.6,5.8,1.06],[6.8,7.1,2.1,.92],[8.2,6.6,1,1.03]
  ])[type];
  const oh=upper+(male&&teen?1:0),lo=lower+(male&&teen?1:0);
  const crest=' C110 '+(y-oh*1.37)+' 127 '+(y-oh*1.65)+' 138 137', top='M101 '+(y-tilt)+crest,
        edge='C126 '+(136+lo*.9)+' 108 '+(135+lo*1.23)+' 101 '+(y-tilt);
  const eyeD=top+edge+'Z',size=(baby?10.1:child?9.7:male?7.45:8.3)+(type===7?.5:0);
  const id=uid+'eyeball';
  defs+='<clipPath id="'+id+'"><path d="'+eyeD+'"/></clipPath>';
  const iris=oval(x,y,size,size+1.5,eyeDark)+oval(x,y,size-.86,size+.94,url('iris'))+
    oval(x,133,size*.57,size*.89,'#1e141c')+brush('M116 137Q120 143 126 137',eyeLight,1,.9)+
    oval(117.8,131.7,1.79,1.37,'#fff9ed',.94)+oval(124.1,136.8,.9,.76,ivory,.89)+oval(116.3,135,.63,.66,ivory,.58);
  const lash=path(top+'C127 '+(y-oh*1.65-(m?3.2:4))+' 111 '+(y-oh*1.37-(m?2.8:4.5))+' 102 '+(y-tilt-2.4)+'L'+(m?'96':'94')+' '+(y-tilt-4.6)+'Q99 '+(y-tilt+.85)+' 104 '+(y-tilt+2)+'Z',h0,nib,.46);
  let eyeLayer=oval(120,131,22,13,url('shadeEye'),.68)+
     path('M102 130Q119 113 138 129Q117 122 108 136Z',s2,'none',1,.48)+
     path(eyeD,url('sclera'),s3,.81)+group('clip-path="url(#'+id+')"',iris+path('M97 130Q120 '+(y-oh*1.55)+' 139 136L140 116L97 116',h1,'none',1,.38))+
     brush('M105 '+(y-tilt+3.3)+'Q112 '+(y+lo+5.5)+' 126 '+(y+lo+4.6),s3,.79,.75)+
     brush('M105 '+(y-tilt-4.7)+'Q124 '+(y-oh*1.98-8)+' 136 131',ink,.73,.7)+
     brush('M101 '+(y-tilt)+'Q109 '+(y+lo+3.2)+' 123 '+(y+lo+.4),nib,.86,.83)+
     brush('M134 131Q136 133 138 137',s3,.65)+lash;
  if(!male)eyeLayer+=path('M108 '+(y-tilt-2)+'l-7 -5.2q.8 3 3 5.6 M113 '+(y-tilt-3.8)+'l-4.8 -4.6q1 4 1.6 4.8 M109 '+(y-tilt-2.4)+'l-4 -5.4q.3 3 2 5.2',h0)+brush('M108 137l-2 1M111 139l-1.5 1',h0,.55);
  return T('translate(0 '+(m?-1:0)+')',F(121,135,width,m?.79:child?1.11:.89,eyeLayer));
 }
 function eyebrow(){
  const [inner,arch,yo,thick]=(male?[
   [119,114,116,6.6],[121,111,106,5.3],[120,110,114,6.1],[121,108,110,6.8],
   [117,110,120,4.9],[122,114,111,7.2],[121,105,119,4.2],[117,112,117,3.6]
  ]:[
   [119,107,118,3.5],[121,113,114,4.9],[116.7,112,118,3],[117,107,113,2.5],
   [120,110,113,4.5],[115,112,116,4],[121,103,120,3.1],[118,105,114,4.1]
  ])[v('brow')];
  const y=inner+(m?1:0),w=thick*(male&&teen?.74:1);
  return (male?path('M95 '+(yo+1)+'Q112 '+(arch-2)+' 118 '+(arch-.8)+'L140 '+(y-4)+'Q142 '+(y-1)+' 138 '+y+'Q117 '+(arch+3)+' 95 '+(yo+1),h1,'none',1,.86):'')+path('M97 '+yo+' Q115 '+(arch-1)+' 137 '+(y-w)+' Q141 '+(y-w+2)+' 139 '+y+' Q115 '+(arch+3)+' 97 '+yo,h1,ink,.38)+
    brush('M97 '+(yo+1.5)+'Q116 '+(arch+1.3)+' 137 '+y,h0,.62,.62)+
    brush('M137 '+y+'q-1 -2 -4 -4M140 '+y+'q-2 -3 -4 -4 M135 '+y+'l-4 -4',h2,.56,.95);
 }
 let eyes=both(oval(117,151,24,17,url('cheek'),male?.61:.92)+
  brush('M127 145Q123 148 115 147',s0,1.06,.8)+eye()+eyebrow());
 if(old) eyes+=both(brush('M107 139l-7 3m9 .2l-6 4m5 -8l-6 .5M111 147Q122 154 130 146M135 120L140 123',s3,.92,.8)+
 path('M129 165Q118 173 120 183Q115 172 129 165Z',s3,'none',1,.48));
 if(mid)eyes+=both(brush('M115 145Q120 149 127 145 M134 166Q125 169 125 176',s3,.75,.74));
 const nose=v('nose');
 const [nw,nh,ridge]=(male?[
   [1.05,1,144],[1.03,2.3,147],[1.12,3.7,143],[.93,.6,145],
   [1.23,1,144],[1.15,2.6,142],[.99,-.6,146],[1.09,3.9,146]
 ]:[
   [.94,0,145],[.98,1.8,144],[.86,-1.7,145],[.96,-1.1,146],
   [1.14,0,145],[1,-2.5,144],[.79,1.1,144],[.9,-2,147]
 ])[nose];
 let nasal=F(150,132,nw,(35+nh)/35,oval(150,160,14,13,url('cheek'),.65)+
   path('M145 132Q146 143 141 156Q137 165 150 166Q144 159 150 144Z',url('shade'),'none',1,.67)+
   path('M141 161Q147 164 151 164L158 162Q151 172 141 161',s3,'none',1,.65)+
   brush('M140 153Q136 161 142 162M161 156Q163 159 159 162',s3,.76,.72)+
   path('M141 162Q144 159 147 164Q144 162 141 162M154 164Q157 159 160 162Q157 162 154 164',ink)+
   oval(151,157,1.64,1.23,s0,.92)+brush('M149.3 140L149 150',s0,1.65,.86)+
   (male?brush('M138 121Q149 128 '+ridge+' 145L140 154',s3,.85,m?.88:.46)+path('M133 117Q145 125 145 137Q148 122 133 117',s2,'none',0,.75):
      brush('M'+ridge+' 137Q146 148 141 155',s3,.59,nose===1?.74:.43)));
 const lip=v('lip');
 const [lift,span,tip,depth,gap]=(male?[
   [0,18,0,189,0],[-5,20,0,197,9],[.6,15.7,0,187,0],[-1.1,16.5,0,190,0],
   [-2.5,19,2,193,0],[-3.5,18.6,0,192,0],[1,19,0,190,0],[-1,17.6,3,190,0]
 ]:[
   [-3,18,0,192,0],[.6,15,0,192,0],[-.8,16.6,0,196,4],[-1.2,14.5,0,195,0],
   [-2.5,17.4,0,193,0],[-1,17,1.3,194,0],[-4.3,18.2,0,198,8],[-1,13,0,193,0]
 ])[lip];
 const A=150-span,B=150+span,Y=178+lift,end=Y-tip;
 const line='M'+A+' '+Y+' Q143 179 150 178 Q159 178 '+B+' '+end;
 let mouth=path('M'+A+' '+Y+'Q137 178 146 175L150 176Q154 174 158 176L'+B+' '+end+'Q151 '+depth+' '+A+' '+Y, url('lip'),'none',1,male?.47:.92)+
   (gap?path(line+'Q148 '+(182+gap)+' '+A+' '+Y,ink)+path(line+' Q149 '+(178+gap)+' '+A+' '+Y,'#fff6dc'):'')+
   brush(line,nib,1.26)+oval(A,Y,1.45,1.07,ink)+oval(B,end,1.4,1.13,ink)+
   brush('M146 182Q149 183 153 182',s0,.89,.78)+oval(149,188,7,1.15,s3,.46);
 if(m&&(mid&&(dec===1||dec===4||old)||age>30&&dec===1&&hood===3))mouth+=path('M147 171Q133 169 123 185L128 182L127 185Q136 178 149 177L148 173Z M151 171Q167 169 177 185L172 182L173 185Q164 178 151 177Z',hg)+
 path('M135 198L141 202L144 195L147 201L152 192L156 199L161 195L161 200L165 198Q164 206 151 216Q139 211 135 198',gl);
 if(m) mouth=T('translate(0 3)',mouth);
 if(!male&&!child)mouth+=path("M140 181Q148 186 159 180Q150 189 140 181",vermilion,'none',1,.48)+brush("M146 182L152 182","#fff4d7",.6,.72);
 if(!child)eyes+=both(brush("M106 152l4 -5m-1 7l6 -7m-2 8l4 -5m-1 6l4 -5m-1 5l5 -6",blush,.48,m?.22:.49));
 if(m)eyes+=both(path("M108 153Q110 166 119 176Q105 165 108 153",s3,"none",1,.22));
 let details=eyes+nasal+mouth;
 if(teen)details=T('translate(0 '+(baby?13:child?8:3)+')',F(150,130,baby?.95:1,baby?.65:child?.82:.95,
   F(150,133,1,baby?1.9:child?1.43:1.18,eyes)+F(150,151,.87,.9,nasal)+F(150,178,.81,.88,mouth)));
 if(baby)details+=both(oval(115,159,15,10,url('cheek'),.9)+oval(114,154,2.24,1.17,s0,.81));

 if(dec===4)details+=oval(184,146,1.12,.88,ink);
 if(male&&dec===2&&!child)details+=path('M183 102L166 123L168 119Z',s3,'none',1,.81);
 // A lock is a pair of cubic ink strokes with fine silk highlights following the same tangents.
 function lock(a,b,c,d,e,f,h,i,w1,w2,z1,z2,tone=gl,fine=false){
   const q=(n)=>Math.round(n*10)/10;
   const line=t=>'M'+a+' '+b+'C'+q(c+w1*t)+' '+q(d+w2*t)+' '+q(e+z1*t)+' '+q(f+z2*t)+' '+h+' '+i;
   return path(line(-.5)+' C'+q(e+z1/2)+' '+q(f+z2/2)+' '+q(c+w1/2)+' '+q(d+w2/2)+' '+a+' '+b,tone,h0,fine?.35:.7)+
    brush(line(-.32),h3,fine?.42:.74,.63)+brush(line(.27),h0,fine?.45:.82,.84)+
    (fine?'':brush(line(.09),h3,.55,.44)+brush(line(.17),h2,.8,.94));
 }
 const waved=lock(144,43,53,28,98,122,56,127,16,25,21,-7)+lock(145,42,57,49,98,109,72,124,14,27,13,16)+
    brush('M132 43Q75 43 74 100T58 128M98 64Q75 72 79 125Q80 153 63 145',h2,.65,.89);
 const halo=path('M149 28C87 27 64 77 80 123L97 158L107 172L193 172L204 158L221 121C236 79 207 26 149 28',hg,h0,1.2)+both(lock(87,136,97,166,112,180,97,192,-15,5,10,-2,hg,true));
 // Each silhouette has its own rear arrangement and mantle.
 const longHalf=path('M125 54C68 54 97 164 63 224Q48 255 47 278L125 256L145 165L150 67Z',lg,h0,1.2)+
  lock(112,68,77,98,109,181,44,253,21,16,-30,-9,lg)+lock(113,76,92,132,98,234,74,269,32,10,17,11,gl)+
  brush('M84 129C87 203 25 208 49 256M81 177Q33 246 37 263M100 208Q95 249 43 263',h1,.78);
 function bun(x,y,sz){
  return T('translate('+x+' '+y+') scale('+sz+') translate(-148 -42)',oval(148,42,43,34,hg)+
    lock(113,59,75,21,149,-9,178,24,-8,24,12,19)+lock(117,58,94,17,181,-6,189,41,6,31,10,21)+
    lock(177,58,211,24,157,-12,129,23,7,25,1,20)+lock(116,57,114,21,145,9,165,13,22,17,18,3)+
    lock(130,61,117,1,187,1,186,44,22,-7,5,28)+lock(121,43,151,6,190,28,190,57,24,6,13,9)+
    brush('M107 53Q92 34 118 13Q135 2 156 8Q183 8 188 31M164 13C132 -1 111 30 109 48',h0,.79));
 }
 // The two wardrobes interpret the same inherited hair number independently.
 function plait(x,y,sx=1){
  return T('translate('+x+' '+y+') scale('+sx+' 1) rotate(9)',loop(7,i=>T('translate('+(Math.cos(i*.45)*4)+' '+(i*13)+') scale('+(1.02-i*.033)+')',
    path('M-10 0Q-22 12 1 23Q7 8 12 2L4 -5Z',hg,h0,.81)+path('M11 0Q20 12 -3 22Q-6 13 11 0Z',gl,h0,.76)+brush('M-10 4Q-7 12 0 13M11 4Q6 13 -1 16',h3,.75)))+
    path('M2 96Q-13 119 -6 136Q12 120 2 96',lg,h0,.7)+path('M-5 94L9 96L8 102L-6 100Z',o2,h0,.8));
 }
 const tail=path('M161 32C100 -5 73 107 50 191Q45 240 2 282Q66 274 92 195Q115 121 153 29Z',lg,h0,1.4)+
   lock(150,35,30,-20,76,163,8,256,10,28,44,-5)+lock(145,41,50,21,117,188,20,271,7,58,31,-4,lg)+
   lock(131,43,67,72,111,182,67,229,17,0,15,5,hg)+
   brush('M129 28Q86 24 75 82C63 158 17 167 43 230M52 208C63 163 18 188 19 248M92 57Q77 67 70 151',h1,.78);
 const wisps=both(lock(96,80,81,135,101,206,78,255,17,22,29,5));
 const pin=(c)=>path('M92 31L207 16L203 21L97 33Z',c,h0,.85)+brush('M118 28L198 18',ivory,.64);
 const band=c=>path('M78 84Q147 44 222 84L218 101Q150 65 82 101Z',c,h0,1.16)+
    brush('M81 86Q150 48 219 86M85 96Q148 63 215 96',trim,1.08);
 let back='',extra='',over='',cap='';
 if(baby){
   const r=hairNo*.02;
   back=male?bun(141+hairNo*3,43,.53+r):both(bun(92+hairNo,54,.53+r));
   extra=both(lock(150,44,74,22,59,113,89,147,17,-11,-6,-18));
 }else if(male){
   const silk=alt?['#81765c','#445e8f',gu,h0,'#f6e9ca','#8c3329',jade,h0][hairNo]:url('cloth');
   const knot=path('M117 33L120 22Q151 15 180 22L181 34Q151 26 117 33',silk,h0,1.05)+brush('M122 24Q147 18 178 24',trim,1.06);
   if(hairNo===0){
     back=both(longHalf)+bun(150,36,.82);extra=alt?knot:pin('#784127');
   }else if(hairNo===1){
     back=bun(150,38,1.02);
     extra=knot+both(lock(147,27,95,29,64,60,78,108,-5,22,11,8,hg));
   }else if(hairNo===2){
     back=tail+bun(139,44,.75);
     extra=knot+lock(137,37,119,0,57,82,44,168,9,17,-20,4,silk);
   }else if(hairNo===3){
     back=both(longHalf);
     cap=alt?path('M102 56L118 12Q150 -1 182 12L199 56Q167 71 102 56Z',h1,h0,1.3)+
       path('M87 74Q80 42 113 30Q174 14 205 44Q219 55 211 78Q157 39 87 74',lg,h0,1.43)+
       brush('M90 68Q127 34 209 65M120 16Q151 4 179 17',gu,2):band(cg);
   }else if(hairNo===4){
     back=wisps+bun(150,33,.84);
     cap=path('M114 43L118 16L131 21L150 6L169 21L182 16L186 43Q150 29 114 43Z',alt?silk:jade,ink,1.4)+
       brush('M121 37L125 24L132 27L150 12L168 27L175 24L179 37M150 12V34',gu,1.45)+pin(gu);
   }else if(hairNo===5){
     back=bun(150,36,.87);extra=knot;
     over=plait(212,144,-1.05);
   }else if(hairNo===6){
     back=both(longHalf)+wisps;
     extra=both(waved)+both(lock(149,34,88,20,96,142,64,154,-4,27,19,3,gl));
     if(alt)cap=path('M103 57Q149 33 197 57L202 66Q149 44 98 66Z',jade,h0,.92)+brush('M105 59Q149 37 195 59',gu,1.4);
   }else{
     back=both(longHalf)+bun(148,39,.73);
     cap=path('M102 48L113 16Q148 3 187 16L198 48Q151 32 102 48',silk,h0,1.36)+
       brush('M109 43L117 22Q150 11 183 22L191 43 M116 33H184',gu,1.5)+
       path('M96 50Q148 27 204 50L207 61Q153 43 93 61Z',silk,h0,.94);
   }
 }else if(hairNo===0){
   back=bun(145,39,1);
   extra=both(lock(153,42,87,22,41,149,90,155,8,26,48,-7,hg)+lock(137,39,95,29,30,161,91,135,8,18,30,-4,hg));
   over+=brush('M82 113Q55 145 82 161Q99 181 75 197M87 150Q75 159 82 174',h1,.8);
   if(alt)extra+=pin(jade);
 }else if(hairNo===1){
   back=both(bun(103,125,.89))+(alt?both(longHalf):'');
   extra=both(waved);
 }else if(hairNo===2){
   back=both(longHalf)+wisps;
   extra=both(waved);if(alt)over=both(plait(81,144,.85));
 }else if(hairNo===3){
   back=both(longHalf)+both(bun(93,66,.79));
   extra=both(waved);
   if(alt)cap=both(loop(5,i=>stud(86+i*9,45-i*2,2.8,ivory)));
 }else if(hairNo===4){
   back=bun(150,42,1.12)+wisps;
   extra=both(waved);
   if(!alt)cap=both(path('M150 40Q108 37 86 63L72 27L101 41L111 17L135 35L150 9Z',gu,ink,.8)+
     brush('M85 41Q109 49 143 37L114 25L124 38',o2,1.6)+stud(110,36,4,jade))+stud(150,30,6,vermilion);
 }else if(hairNo===5){
   back=bun(204,132,.61)+bun(101,139,.94);
   extra=both(lock(149,38,78,19,35,119,91,137,24,18,52,7,lg)+waved);
   over=plait(81,144);
   if(alt)cap=band(cg);
 }else if(hairNo===6){
   const hoop=brush('M100 67C71 28 30 49 70 102Q95 123 91 85',h0,16)+
     brush('M100 67C71 28 30 49 70 102Q95 123 91 85',gl,13)+
     brush('M100 63C71 22 23 47 66 103M100 70C78 34 37 51 73 96',h3,.9,.73);
   back=alt?longHalf+bun(210,127,.83):both(hoop);
   extra=both(waved);if(alt)cap=T('translate(11 24)',pin(gu));
 }else{
   back=tail+bun(133,39,.88);
   extra=path('M107 42Q121 17 161 24L169 33L134 66Z',alt?ivory:o2,ink,.9)+brush('M153 29Q86 101 73 189M140 34Q101 65 50 182',alt?ivory:o2,3);
 }
 const crown=path('M151 85 Q144 75 133 80L105 100Q98 134 97 151Q81 127 76 96C64 9 235 -2 224 98Q222 119 205 150Q200 136 194 103Q188 84 171 82L160 80Z',hg,h0,1.01)+
   both(lock(146,81,103,62,74,138,92,155,10,15,17,3)+
   lock(151,77,133,30,60,100,86,124,-5,-21,-25,4,gl)+
   lock(149,75,146,0,58,87,72,101,2,-8,15,-11)+
   lock(150,78,137,16,80,51,82,74,-4,15,-2,-23,gl)+
   brush('M149 78Q136 43 91 62M149 78Q108 52 84 107M146 81Q134 65 105 107',h3,.64,.73));
 // Fringe variants, layered above all rear silhouettes
 const halfPart=lock(150,85,135,32,89,116,67,121,1,-26,-33,-7)+lock(150,84,118,53,101,115,97,154,10,-13,-21,0,gl)+
  lock(151,84,120,57,114,117,90,136,-8,-5,-9,-5,hg,true)+
  brush('M147 82C111 47 75 139 66 98 M137 73Q106 90 108 113 M104 117Q91 139 97 156',h1,.71);
 const tendril=lock(115,83,120,120,64,166,105,189,4,3,-17,5,gl,true)+brush('M112 96C103 154 58 149 94 198M107 117Q89 122 86 164',h0,.83);
 let front=crown;
 if(baby){
   front+=both(halfPart)+lock(148,65,130,93,169,100,146,111,32,10,9,7,gl);
 }else if(male){
   const temple=lock(144,70,114,67,78,96,101,163,4,-17,-21,-6,hg)+
      lock(139,61,113,50,72,90,78,132,-1,11,12,3,lg)+brush('M101 85Q83 117 97 157',h2,.97);
   const strand=lock(153,65,144,84,111,88,112,126,-17,-7,-6,1)+
      lock(142,68,125,104,92,87,95,176,-4,-8,-13,3,lg,true);
   front+=both(temple);
   if(part===0)front+=both(lock(148,75,129,29,88,97,75,114,-7,5,-4,-8));
   if(part===1)front+=strand;
   if(part===2)front+=T('translate(300) scale(-1 1)',strand);
   if(part===3)front+=both(lock(148,69,128,58,95,78,71,101,6,-14,-10,-14));
   if(part===4)front+=lock(173,55,139,82,111,103,80,100,12,-18,7,14)+lock(169,61,153,88,118,85,115,117,11,-12,-7,2);
   if(part===5)front+=lock(119,60,148,93,188,74,202,139,8,-16,16,-6)+lock(122,60,134,84,205,76,208,103,2,-18,18,-6);
 }else{
 if(part===0)front+=both(halfPart)+tendril+lock(185,86,240,170,187,192,225,223,8,5,4,3,hg,true)+brush('M201 137Q224 166 214 187C206 202 212 215 226 218',h1,.75);
 if(part===1)front+=both(halfPart)+lock(176,58,152,88,115,80,91,159,-13,-18,-17,3,gl)+
    lock(167,66,182,101,213,123,202,164,-13,-2,-9,0,lg,true)+brush('M171 74Q171 98 132 102T98 150',h0,.77);
 if(part===2)front+=both(halfPart+tendril)+lock(160,59,143,80,120,96,136,132,-28,-15,-5,-5)+
    lock(151,73,163,88,176,100,163,118,4,-4,7,5,gl,true);
 if(part===3)front+=both(halfPart)+loop(7,j=>{const x=113+j*12;return lock(x+(150-x)*.56,56,x+6,80,x+(j%2?3:-2),106,x-7,109+(j%3)*3,-22,5,-14,2,gl);});
 if(part===4)front+=both(halfPart)+lock(117,59,143,90,214,96,206,149,11,-26,24,0)+
    lock(127,59,140,95,196,91,194,130,2,13,-12,0)+lock(125,78,116,98,80,104,86,179,-11,-8,-14,8,gl)+
    brush('M127 69Q126 90 174 105Q192 113 193 162',h0,.77);
 if(part===5)front+=both(halfPart+lock(147,68,124,43,107,96,63,99,-5,-13,-17,-10)+
    lock(134,75,86,92,122,160,68,179,-17,1,-28,4,lg,true)+brush('M105 113Q103 143 77 152T79 203',h0,.84));
 }
 if(!baby&&(male?hairNo===6:hairNo===2&&!alt)){
  over+=both(lock(91,133,104,172,59,267,93,312,-13,6,-30,21,hg)+
    brush('M88 163C76 219 58 294 101 311M89 161C92 221 73 283 108 302',h1,.82));
 }
 // Hair ornaments are selected by sex even before adulthood. A boy's topknot
 // uses only a bound ribbon or a flush buckle, never an earring or a tassel.
 let jewel='';
 if(male){
   const y=baby?36:hairNo===3&&!alt?76:hairNo===4?26:cap?38:43;
   const buckle=c=>path('M139 0L150 -8L161 0L150 8Z',c,ink,1.18)+brush('M144 0L150 -4L156 0L150 4Z',ivory,.9);
   const metal=dec===1?'#ae633b':dec===2?jade:gu;
   if(dec===1||dec===2||dec===4)jewel=T('translate(0 '+y+')',buckle(metal)+(dec===4?both(brush('M125 0H138M128 -3L138 0L128 3',gu,1.3)):''));
   if(dec===3)jewel=T('translate(0 '+y+')',path('M126 -5Q152 -9 174 -5L170 3L130 3Z','#344a72',ink,.82)+brush('M131 -3H170M144 -5L150 1L156 -5',ivory,.94));
   if(dec===5)jewel=T('translate(0 '+(hairNo===3&&!alt||hairNo===6?20:0)+')',path('M118 41L198 18L205 20L196 24L120 44Z','#c6cac9',ink,1)+brush('M119 42L200 20',ivory,1));
   if(baby)jewel=F(150,36,.68,.68,jewel);
 }else if(baby){
   jewel=both(stud(86,63,5,dec%2?o2:gu));
 }else if(dec===1){
   jewel=path('M150 113Q141 106 150 100Q158 106 150 113M150 116Q148 113 150 113Q152 113 150 116',vermilion);
 }else if(dec===2){
   jewel=path('M193 44L243 32L244 36L195 49Z',gu,ink,.98)+stud(241,34,4.4,gu)+stud(204,44,7.1,o2)+tassel(236,35,25,ivory);
 }else if(dec===3){
   jewel=rot(-12,80,67,path('M55 65h59l-13 3H55Z',gu,ink,.9)+stud(56,66,4.3,jade))+stud(98,63,4.2,jade);
 }else if(dec===4){
   jewel=rot(17,184,49,path('M171 48Q217 12 238 44Q206 36 183 65Z',jade,ink,.78)+brush('M186 47Q204 33 229 41',trim,1))+bloom(183,49,19)+bloom(202,60,8);
 }else if(dec===5){
   jewel=path('M75 79Q74 46 125 25Q91 47 83 80Z',gu,ink,.84)+stud(83,74,7.1,jade)+tassel(81,77,46,o2)+tassel(75,78,29,gu);
 }
 // Silk wisps, fine stray hairs and highlights around the tied sections.
 if(mid&&!old)front+=both(brush("M94 133Q94 105 121 90M93 128Q95 99 134 76M96 118Q104 102 120 98",ivory,.7,.56));
 if(!baby&&part!==3&&part!==2)front+=both(brush("M124 77Q100 85 106 104T100 134M107 140Q91 108 117 86",h0,.61,.73));
 if(!baby&&hairNo!==5)front+=both(brush("M129 69Q100 58 94 92Q78 126 86 137M87 99Q86 122 73 119M93 158Q84 177 100 189",h2,.58,.91));
 if(!male&&!child&&dec)jewel+=both(stud(94,162,2.8,gu)+(dec%2===0?brush('M94 164L94 175',gold,.88)+stud(94,176,2.7,dec===4?ivory:jade):''));
 const headAngle=pick('face',-3,1.8,3,0,-1.7,1);
 let head;
 // Lower neck and cloth need to fall underneath the jaw, above the back hair.
 const paper=path('M0 0H300V300H0Z',url('paper'));
 const outline=rot(headAngle,150,187,back+halo+extra);
 if(m&&hairNo!==3&&hairNo!==2)over+=both(lock(81,100,105,134,88,164,109,179,11,1,7,2,lg,true));
 head=rot(headAngle,150,187,ears+face+details+front+cap+over+jewel);
 defs+='<pattern id="'+uid+'dust" width="29" height="31" patternUnits="userSpaceOnUse">'+brush(dots,"#643b29",.76,.107)+brush(lite,"#fff4c5",.83,.125)+'</pattern>';
 const pat=path('M0 0H300V300H0Z',url('dust'));
 return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="100%" height="100%" viewBox="0 0 300 300" style="display:block" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+paper+outline+body+head+pat+'</svg>';
};
})();
