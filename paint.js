/* 归燕小像 · 水彩版
 * 所有眼、眉、鼻、唇、发髻和衣襟都取自本地的画稿。按角色的固定外观组合，
 * 不调用世界的随机数。原始版小像只在图片资源不可用时兜底。
 */
window.InkPortrait = (()=>{
'use strict';
const size=512;
const files=['ladies','gents','ages','lotus','jade','spring'];
const canvas=(w=size,h=w)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
const ctx=c=>c.getContext('2d',{willReadFrequently:true});
const cut=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const unit=n=>n<0?0:n>1?1:n;
const smooth=n=>{n=unit(n);return n*n*(3-2*n)};
// 每一幅原画的左右瞳心、鼻尖、口缝和下颌位置。按瞳心倾角对齐脸部部件。
const guides=[
 [232,250,317,239,277,293,281,313,284,366], [244,234,329,233,287,291,289,315,290,363],
 [222,232,305,232,263,287,265,312,265,357], [228,191,308,187,271,238,276,258,278,318],
 [230,190,311,190,269,237,270,264,272,323], [224,183,307,183,265,235,267,261,268,313],
 [225,215,310,212,269,273,272,297,274,350], [224,215,309,207,270,262,280,287,283,349],
 [245,234,329,233,287,291,288,315,289,362], [231,185,314,185,274,239,276,269,276,342],
 [220,206,304,206,262,261,263,286,263,343], [233,195,317,191,279,251,282,275,285,335],
 [228,229,313,228,273,268,273,288,274,350], [217,230,306,230,262,275,263,293,264,350],
 [215,229,301,228,258,263,258,288,258,355], [245,188,332,196,286,239,283,260,276,333],
 [223,183,297,182,259,235,261,262,263,377], [222,237,302,236,263,275,264,294,263,348],
 // Additional hair silhouettes.
 [237,229,319,226,279,282,282,303,285,354], [221,223,308,218,267,274,272,298,272,355],
 [216,214,301,213,261,264,261,286,262,342], [230,207,310,205,270,260,274,286,276,335],
 [224,212,305,211,266,265,267,286,269,336], [225,207,306,205,266,261,269,286,272,336],
 [224,215,305,212,264,271,269,297,270,346], [227,211,307,210,271,261,269,285,270,345],
 [223,211,303,210,264,270,265,294,266,347], [224,193,303,193,263,250,266,272,267,326],
 [230,196,310,194,269,245,272,269,274,330], [233,186,317,186,276,239,279,262,279,325],
 [247,207,329,206,291,259,292,283,292,332], [217,210,302,210,262,259,263,283,263,338],
 [217,208,296,208,257,263,258,286,258,334], [233,202,314,203,274,258,275,283,275,334],
 [221,204,297,204,258,259,260,283,261,334], [235,202,313,201,274,254,276,278,277,328]
];
// The outer line of the jacket from left shoulder to right, traced in atlas coordinates.
const robes=[
 'M0 521 Q22 482 50 441 Q65 421 101 422 L147 421 L174 416 Q202 401 213 382 L220 374 L231 369 L292 442 L334 373 Q348 378 351 393 L360 413 L394 430 L443 433 Q476 439 515 512',
 'M-3 509 Q31 467 60 438 Q94 424 133 412 L158 412 L177 400 L200 393 L219 361 L232 353 L299 440 L339 360 L351 366 L377 408 L405 412 Q471 430 488 447 L515 488',
 'M-3 513 Q28 468 61 436 L115 419 L164 403 L185 362 L196 354 L264 443 L317 359 L329 364 L348 405 L380 422 L459 433 L518 511',
 'M-4 467 L8 445 Q24 417 90 395 L133 384 L152 350 L174 331 L200 318 L222 317 L277 390 L326 320 L353 326 L382 349 L419 397 L468 408 Q497 424 515 460',
 'M-4 439 Q27 407 93 393 L145 381 L181 338 L204 326 L274 408 L329 325 L345 340 L387 381 L458 401 Q492 411 516 442',
 'M-4 470 Q15 409 92 392 L155 383 L193 351 L205 332 L216 329 L268 409 L316 329 L325 335 L355 365 L380 387 L454 402 Q505 412 516 453',
 'M-4 468 Q26 436 102 429 L178 403 L198 355 L209 347 L275 455 L332 351 L351 365 L370 411 L455 424 Q489 430 517 448',
 'M-4 477 Q32 441 65 431 L82 403 L116 384 L144 350 L185 338 L211 337 L278 422 L346 342 L383 344 L420 379 L444 401 L450 425 L515 450',
 'M-4 516 Q32 481 66 459 L127 420 L185 396 L211 372 L228 357 L294 436 L341 354 L359 365 L399 407 L462 429 L520 488',
 'M-4 458 Q31 422 116 398 L160 361 L182 336 L197 331 L280 410 L350 331 L365 340 L395 385 L452 403 Q502 421 516 450',
 'M-4 448 Q48 417 111 405 L142 391 L181 352 L202 337 L264 427 L324 340 L339 347 L383 396 L463 416 L518 445',
 'M-4 457 Q28 416 109 397 L176 360 L201 337 L282 420 L347 336 L373 352 L408 383 L469 411 L516 438'
];
const skins=[[0,0,0],[5,12,16],[-5,-13,-16],[-12,-20,-23],[3,-2,4],[-18,-29,-32]];
const tresses=[[8,1,-4],[-17,-10,4],[26,10,2],[10,-2,1],[-4,-9,4],[-15,-3,3]];
const silk=[[102,132,107],[171,79,64],[65,125,136],[68,78,113],[196,137,77],[143,100,130]];
const pupils=[[191,116,51],[121,127,181],[211,104,50],[135,75,43],[82,155,131],[181,94,136]];
const accent=['#be4730','#ecb34a','#399781','#7286ba','#d8858c','#e7d4ac'];
const images=[],sprites=[],materials=[];
let ready=false;
function load(file,j){return new Promise((ok,no)=>{
 const im=new Image();im.onload=()=>{images[j]=im;ok()};im.onerror=no;im.src=file+'.webp'
})}
function sprite(i){
 if(sprites[i])return sprites[i];
 const m=images[Math.floor(i/6)],c=canvas(),a=ctx(c),w=m.naturalWidth/3,h=m.naturalHeight/2;
 a.drawImage(m,w*(i%3)+1,h*(Math.floor(i/3)%2)+2,w-2,h-4,0,0,size,size);
 const [lx,ly,rx,ry,nx,ny,mx,my,cx,cy]=guides[i];
 const theta=Math.atan2(ry-ly,rx-lx),co=Math.cos(theta),si=Math.sin(theta);
 const elem={i,lx,ly,rx,ry,nx,ny,mx,my,cx,cy,theta,co,si,
  rgb:a.getImageData(0,0,size,size).data};
 c.width=c.height=1;return sprites[i]=elem
}
// Each sprite keeps its own paper texture. Normalise the local complexion before moving a detail.
function colour(a,x,y) {
 const v=[0,0,0];
 for(let j=y-3;j<=y+3;j++)for(let i=x-3;i<=x+3;i++){
   const h=(j*size+i)*4;v[0]+=a[h];v[1]+=a[h+1];v[2]+=a[h+2]
 }
 return v.map(q=>q/49)
}
function detail(d,base,src,region,left=false,scale=1,lift=0,opacity=1,arch=0){
 if(base===src&&scale===1&&lift===0&&!arch)return;
 const eye=region===0,brow=region===1,nose=region===2;
 const anchor=f=>eye||brow?[left?f.lx:f.rx,left?f.ly:f.ry]:nose?[f.nx,f.ny]:[f.mx,f.my];
 const [x,y]=anchor(base),[u,v]=anchor(src);
 const w=eye?36:brow?37:nose?22:49,h=eye?19:brow?20:nose?26:24;
 const off=brow?-23:nose?-17:eye?0:1;
 const orig=src.rgb;
 const C=f=>colour(f.rgb,f.nx-30,f.ny-10);
 const col=C(base),ref=C(src),diff=col.map((v,k)=>cut(v-ref[k],-40,40));
 const dx=base.co,dy=base.si;
 const sx=src.co/scale,sy=src.si/scale;
 for(let j=-h-6+off;j<h+6+off;j++)for(let i=-w-8;i<w+8;i++){
   const X=dx*i+dy*j,Y=dx*j-dy*i;
   let mask=unit((w-Math.abs(X))/8)*unit((h-Math.abs(Y-off))/(nose?10:6));
   if(eye)mask*=unit((Y+13)/5);
   if(brow){
    mask*=unit((-Y-10)/5)*unit((Y+40)/9);
    if(base.rgb[((y+j)*size+x+i)*4]<131&&Y<-31)mask*=unit((Y+34)/4)
   }
   if(nose)mask*=unit((Y+44)/12)*unit((13-Y)/6);
   if(!eye&&!brow&&!nose)mask*=unit((Y+19)/6);
   if(mask<=0)continue;
   const sy0=Y+lift+(brow?arch*X*(left?-1:1)/27:0);
   const A=u+sx*X-sy*sy0,B=v+sy*X+sx*sy0;
   const ia=A|0,ib=B|0,fx=A-ia,fy=B-ib,at=4*(ib*size+ia),to=4*((y+j)*size+x+i);
   // Never transplant stray dark hairs from the edges of the eye and brow patches.
   if((eye||brow)&&Math.abs(X)>23&&orig[at]<107&&X*(left?-1:1)>0)mask*=unit((33-Math.abs(X))/8);
   // Keep highlights and complexion on the host face. Transfer sharp ink and
   // local pigment, feather the boundary, and do not cover existing fringe.
   if((brow||eye)&&Math.abs(X)>22&&base.rgb[to]<75)mask*=.35;
   // Suppress locks at the donor's temples without blurring the iris.
   if(eye&&X*(left?-1:1)>14&&Y>1&&orig[at]<150)
     mask*=unit((8-Y)/6)*unit((32-Math.abs(X))/10);
   if(eye&&Y>5&&Math.abs(X)>10)mask*=unit((12-Y)/7);
   if(eye&&X*(left?-1:1)>28)mask*=unit((36-Math.abs(X))/6);
   if(nose&&Y<-22)mask*=unit((39+Y)/13);
   if(!eye&&!brow&&!nose&&Math.abs(X)>32&&base.rgb[to]<140&&Y>-10&&Y<9)mask=1;
   mask*=opacity;
   for(let k=0;k<3;k++){
    const p=at+k;
    const l=(orig[p]*(1-fx)+orig[p+4]*fx)*(1-fy)+(orig[p+2048]*(1-fx)+orig[p+2052]*fx)*fy;
    d[to+k]+=(l+diff[k]*unit((l-65)/115)-d[to+k])*mask;
   }
 }
}
robes.push(null,null,null,null,null,null,
 'M-5 517 Q50 417 155 419 L184 409 L205 384 L229 354 L285 430 L334 356 L353 383 L379 409 L404 416 Q477 427 520 482',
 'M-5 509 Q25 395 139 409 L166 404 L187 355 L216 348 L273 447 L328 349 L352 363 L380 416 L434 417 Q498 413 516 463',
 'M0 510 Q48 406 124 412 L153 405 L179 392 L209 355 L264 433 L310 354 L331 379 L368 406 Q487 407 516 500',
 'M-4 504 Q38 411 107 408 L166 394 L212 335 L272 405 L330 336 L380 397 L440 410 Q500 420 516 464',
 'M-4 455 L53 405 L134 388 L184 366 L214 336 L265 405 L323 338 L359 383 L447 411 L516 433',
 'M-4 494 L42 425 L116 408 L174 393 L213 348 L267 468 L321 348 L369 389 L460 423 L515 466',
 'M-3 474 Q37 423 169 412 L210 332 L272 402 L329 331 L378 392 L460 430 L516 454',
 'M-4 451 Q42 405 108 402 L164 375 L201 342 L268 438 L334 342 L365 365 L389 390 L435 406 L517 436',
 'M-4 428 L36 404 L72 386 L115 382 L142 368 L166 370 L180 333 L200 329 L270 406 L334 326 L352 334 L366 376 L401 370 L440 390 L495 394 L518 406',
 'M-4 450 Q42 397 106 391 L157 371 L180 336 L197 311 L265 390 L330 309 L342 326 L376 375 L440 397 L516 421',
 'M-4 430 Q29 402 97 395 L145 373 L189 346 L203 326 L270 420 L332 325 L362 363 L398 379 L447 397 L517 431',
 'M-4 429 L79 394 L160 352 L205 319 L279 428 L351 321 L399 349 L457 380 L517 409');
robes.push(
 'M-7 528 Q50 413 110 405 L168 401 L216 371 L230 346 L240 337 L294 437 L348 342 L363 358 L384 395 L444 409 Q490 425 520 469',
 'M-6 529 Q42 413 114 408 L169 390 L200 350 L211 350 L265 437 L318 350 L333 370 L358 400 L427 409 Q493 425 520 511',
 'M-5 510 Q28 432 87 424 L150 417 L189 387 L200 339 L209 329 L269 419 L310 334 L320 349 L353 400 L412 413 Q506 421 517 477',
 'M-5 435 Q40 402 161 399 L185 378 L200 334 L209 320 L277 411 L345 321 L357 357 L379 385 L439 401 Q498 408 517 428',
 'M-3 431 Q86 396 153 387 L188 351 L196 320 L205 314 L264 392 L326 316 L331 329 L352 364 L408 385 Q469 394 517 427',
 'M-5 444 L42 391 L114 377 L168 360 L194 327 L209 313 L276 394 L338 319 L365 358 L394 367 L490 384 L515 399');
const edges=[];
function border(i){
 if(edges[i])return edges[i];
 const mask=coat(i),a=new Uint16Array(size);
 for(let x=0;x<size;x++){let y=260;while(y<511&&mask[y*512+x]<32)y++;a[x]=y}
 return edges[i]=a
}
function coat(i){
 if(materials[i])return materials[i];
 const a=canvas(),c=ctx(a),p=new Path2D(robes[i]+' L520 525 L-8 525 Z');
 c.fill(p);c.strokeStyle='#000';c.lineWidth=1;c.stroke(p);
 const src=c.getImageData(0,0,size,size).data,alpha=new Uint8ClampedArray(size*size);
 for(let j=0;j<alpha.length;j++)alpha[j]=src[4*j+3];
 a.width=a.height=1;return materials[i]=alpha;
}
function costume(out,f,g,male){
 const choice=(male?[28,7,26,27,10,25]:[0,30,22,21,4,18])[g.robe],src=sprite(choice);
 const same=choice===f.i;
 const mask=coat(choice);
 const dx=f.cx-src.cx;
 const tint=silk[g.cloth];
 
 const old=border(f.i),newEdge=border(choice);
 // Fit the new coat to the original shoulder contour. At the neck we keep
 // the silhouette of the chosen collar; outside it, follow the painted shoulder
 // so neither a band of paper nor the old costume can show through the hair.
 for(let x=0;x<size;x++){
  const dist=Math.abs(x-f.cx);
  const a=same?x:cut(x-Math.round(dx*(1-((x-256)/256)**2)),1,510);
  const start=newEdge[a],srcY=start-src.cy;
  const native=old[x],guess=Math.round(f.cy+srcY*(512-f.cy)/(512-src.cy));
  const shoulder=smooth((dist-55)/55);
  const coatLine= Math.min(native-3,guess);
  const fit=[26,27,34].includes(f.i)?smooth((dist-36)/31):shoulder;
  const target=same?native:Math.min(511,Math.round(guess+(coatLine-guess)*fit));
  if(!same&&target>native-4&&dist<105){
   const y0=Math.min(native-12,Math.max(f.cy+1,native-56));
   const end=Math.max(y0+1,native-6);
   for(let y=target-1;y>y0;y--){
    const from=Math.round(y0+(end-y0)*(y-y0)/(target-y0));
    const i=(y*512+x)*4,k=(from*512+x)*4;
    for(let j=0;j<3;j++)out[i+j]=out[k+j];
   }
  }
  for(let y=target;y<size;y++){
   const b=same?y:cut(Math.round(start+(y-target)*(512-start)/(512-target)),1,511);
   let s=(b*size+a)*4,i=(y*size+x)*4;
   const weight=same?mask[i>>2]/255:y===target?.78:1;
   if(weight<=0)continue;
   const r=src.rgb[s],green=src.rgb[s+1],blue=src.rgb[s+2];
   const L=(r*.32+green*.53+blue*.15);
   const value=tint[0]*.32+tint[1]*.53+tint[2]*.15;
   const str=unit((L-27)/65)*unit((236-L)/74)*.79;
   const diffuse=value+(L-127)*.94;
   for(let j=0;j<3;j++){
    const orig=src.rgb[s+j];
    const shade=orig+(diffuse+tint[j]-value-orig)*str;
    out[i+j]+=(shade-out[i+j])*weight;
   }
  }
 }
}
function dye(d,f,g,young,old){
 const sk=skins[g.skin],hair=tresses[g.hairColor],cloth=silk[g.cloth];
 const silver=old?.58:f.graying||0;
 const yend=f.cy+115;
 const X=(f.lx+f.rx)/2;
 for(let y=0,pos=0;y<size;y++){
  const inFace=y>f.ly-142&&y<yend;
  for(let x=0;x<size;x++,pos+=4){
   let r=d[pos],a=d[pos+1],b=d[pos+2];
   if(r>211&&a>198&&b>177&&Math.abs(x-X)>86)continue;
   let L=r*.3+a*.55+b*.15;
   const forehead=inFace&&Math.abs(x-X)<111&&y<f.cy+4;
   let skin=inFace&&Math.abs(x-X)<116?unit((r-128)/60)*unit((r-b-18)/38)*unit((y-f.ly+142)/54)*unit((yend-y)/25):0;
   let ink=unit((164-L)/66)*unit((L-16)/38);
   if(forehead&&Math.abs(x-X)<72&&y>f.ly-39&&y<f.cy)ink*=.07;
   if(old)ink*=.58;
   if(y<yend){
    for(let j=0;j<3;j++){
     const k=pos+j;
     d[k]+=skin*sk[j]+ink*(hair[j]+silver*(128-d[k]));
    }
   }
   if(y>=f.cy-3&&(young||old)){
     const mask=unit((y-f.cy+3)/58)*unit((L-15)/75)*unit((222-L)/54)*.81;
     for(let j=0;j<3;j++)d[pos+j]+=(cloth[j]+(L-125)*.94-d[pos+j])*mask;
   }
  }
 }
 if(old)return;
 const ir=pupils[g.iris];
 for(const [x,y] of [[f.lx,f.ly],[f.rx,f.ry]]){
  for(let j=-8;j<10;j++)for(let i=-10;i<=10;i++){
    const q=((y+j)*size+x+i)*4;
    const w=unit((69-i*i-j*j)/22)*unit((142-d[q])/48)*unit((d[q]-25)/44)*.34;
    for(let k=0;k<3;k++)d[q+k]+=(ir[k]-[137,84,43][k])*w;
  }
 }
}
// Nonuniform scan-line scaling changes the jaw, midface and forehead without stretching the costume.
function silhouette(raw,f,g,age){
 const dest=canvas(),c=ctx(dest);
 const [cheek,jaw,len]=[[1,1,0],[.985,.964,4],[1.04,1.062,-4],[.99,.956,-3],[1.03,1.045,4],[.965,.983,2]][g.face];
 const eyeY=(f.ly+f.ry)/2,chin=f.cy,mid=(f.lx+f.rx)/2;
 const adolescent=age>=13&&age<18;let shift=adolescent?-7:0;
 c.fillStyle='#f7e6ce';c.fillRect(0,0,size,size);
 for(let y=0;y<size;y++){
  const q=(y-eyeY)/(chin-eyeY);
  const t=smooth((y-20)/(eyeY-20))*smooth((chin+45-y)/70);
  const ratio=1+t*(cheek-1+(adolescent?.031:0)+(jaw-cheek)*smooth(q));
  const amount=(len+shift)*smooth((q+.25)*.88)*smooth((size-y)/(size-chin));
  const w=512*ratio;
  const h=cut(y-amount,1,510);
  c.drawImage(raw,0,h,512,1,mid*(1-ratio),y,w,1);
 }
 return dest;
}
// Hand-painted accessories. Positions are tied to each hairstyle rather than to the face.
function hairDetail(c,f,g,age,male){
 const a=accent[g.orn],k=g.fringe%3,x=(f.lx+f.rx)/2,y=(f.ly+f.ry)/2;
 c.save();c.translate(x,y);c.rotate(f.theta);
 function line(path,col,w){
  c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(path));
 }
 if(k&&age>=13&&age<56&&![27,9,32,33,34,26].includes(f.i)){
  c.save();c.scale(k===1?1:-1,1);
  const locks=['#513329','#28252c','#77402a','#572936','#3c293d','#263431'][g.hairColor];
  c.globalAlpha=.43;
  const p='M-57 -141 C-28 -112 -91 -73 -92 -29 C-94 4 -66 24 -69 63 C-76 18 -114 12 -102 -47 C-93 -88 -65 -89 -57 -141Z';
  c.fillStyle=locks;c.fill(new Path2D(p));line(p,'#291a19',1.3);
  line('M-58 -133 Q-69 -88 -89 -62 Q-105 -35 -78 18','#e0b28470',1.2);
  line('M-69 -116 C-64 -87 -132 -25 -85 26 M-61 -100 C-70 -54 -83 -42 -83 -16 Q-85 -3 -67 17',locks,1.2);
  c.restore()
 }
 if(male){
  // 素冠、金玉发扣和抹额只在束发处落笔，绝不取女簪与流苏。
  if(age>=4&&age<56&&g.orn){
   const metal=['','#bc8151','#438577','#496784','#b58649','#b1b6bb'][g.orn];
   const side=g.orn%2?-1:1;
   if(age<13){c.translate((g.hair-3)*5,-109);c.scale(.88,.88)}else c.translate(side*95,-62);
   c.rotate(-side*.72);
   c.lineCap='round';c.lineJoin='round';
   line('M-13 -4L13 -4 M-13 4L13 4','#40251c',3);
   line('M-13 -4L13 -4 M-13 4L13 4',metal,1.75);
   if(g.orn===5)line('M-33 0L35 0','#cec2a7',3);
   const shape=g.orn===1||g.orn===4?'M-8 -6H8V6H-8Z':'M-12 0L0 -8L12 0L0 8Z';
   c.fillStyle=metal;c.fill(new Path2D(shape));line(shape,'#392b22',1.4);
   line('M-6 0L0 -4L6 0','#f2deb2',1.5)
  }
  c.restore();return;
 }
 if(g.orn&&age>=4&&age<56){
  if(age<13)c.translate(6*(g.hair%4)-10,-11);
  c.translate((g.orn%2?-1:1)*96,-69);c.rotate(g.orn%2?-.32:.32);
  function dot(x,y,r,color){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();c.strokeStyle='#583227';c.lineWidth=.9;c.stroke();
   c.beginPath();c.arc(x-r*.24,y-r*.37,r*.24,0,Math.PI*2);c.fillStyle='#fff4c9db';c.fill()
  }
  if(g.orn===2||g.orn===5){
   c.rotate(.25);line('M0 -4L-2 40M6 -4L11 28','#bd8741',1.6);
   for(let i=1;i<5;i++)dot(-2,9*i,3.5,'#f6dcaa');
   dot(-2,44,5,a);dot(11,30,4,'#e9ad49');
  }
  if(g.orn===1||g.orn===4){
   for(let i=0;i<6;i++){c.rotate(Math.PI/3);dot(0,-9,6.8,a)}
   dot(0,0,4,'#f2c56a')
  }else{
   line('M-20 6 L25 -8','#5e371b',6);line('M-20 6 L25 -8','#e2b463',3.7);dot(0,0,10,'#e2ae61');dot(0,0,8,a);
   dot(-12,4,3.5,'#e8d2af');dot(12,-4,3.5,'#e8d2af')
  }
 }
 c.restore();
}
// 男女只共享遗传位点的编号。底稿、眼鼻唇来源、眉形曲线和发饰各自独立。
// 1 号与 8 号旧图过于相似，女发中改用春日新绘的挽髻。
const styles={
 女:{
  hair:[0,30,2,3,4,5,31,32,18,19,20,21,22,23,30,32],
  eye:[0,18,5,30,22,4,2,20],nose:[0,18,2,30,22,5,21,20],lip:[0,18,2,30,22,21,20,5],
  curves:[[0,0],[1,.6],[.5,1.2],[1.2,1.6],[1.9,-.4],[.8,-1.4],[1.8,.5],[1,-.7]],
  kid:12,baby:17,elder:15,older:[4,22,18,30,0,21,5,32]
 },
 男:{
  hair:[6,7,8,35,10,11,33,34,24,25,26,27,28,29,33,35],
  eye:[6,25,8,28,10,26,24,7],nose:[6,7,8,24,10,11,28,34],lip:[6,7,8,24,10,11,33,34],
  curves:[[0,0],[.3,1.6],[1.2,.8],[.1,2.1],[1.7,-.9],[.3,-.4],[1.8,1.3],[1.4,-1.2]],
  kid:13,baby:14,elder:16,older:[24,6,27,9,10,34,33,26]
 }
};
function paint(p,age){
 const male=p.sex==='男',g=p.genes,lib=styles[p.sex];
 const senior=age>=56,young=age<13,teen=age>=13&&age<18;
 const old=senior&&(g.hair%3===0||age>=70);
 let index=young?(age<4?lib.baby:lib.kid):old?lib.elder:senior?lib.older[g.hair]:lib.hair[g.hair+(g.fringe>=3?8:0)];
 if(teen&&[29,27,9].includes(index))index=[6,7,8,35,10,28,33,34][g.hair];
 const f=sprite(index),c=canvas(),a=ctx(c),data=a.createImageData(size,size),d=data.data;
 d.set(f.rgb);
 const [lift,arch]=lib.curves[g.brow];
 if(!young&&!old&&index!==9){
  // Reuse the original brow root. A different face's heavy eyebrows used to
  // collide with the lashes, or drag a second fringe over the brow line.
  const eye=sprite(lib.eye[g.eye]);
  const eyeScale=[1,.992,1.018,.985,1.012,.99,1.025,.987][g.eye]*(teen?1.03:1);
  const expressive=[3,7,19,25,29,31,35].includes(index);
  const deep=male&&[26,27,33,34,35].includes(index);
  const soft=male?[6,10,28].includes(index):[2,5,20,30].includes(index);
  for(const left of [false,true]){
   const pointed=index===3||index===32||index===8||index===23;
   const offset=deep||pointed?1.65:0;
   detail(d,f,f,1,left,[1,.98,1.025,.955,.99,.968,1.036,.94][g.brow],lift+offset,1,arch+(pointed?(index===3?-5.6:-2.7):deep?-2.2:0));
   detail(d,f,eye,0,left,eyeScale,0,soft&&[26,4].includes(eye.i)?.78:.94);
  }
  detail(d,f,sprite(lib.nose[g.nose]),2,false,[1,.958,1.022,.988,1.034,.966,.952,1.02][g.nose],0,.82);
  if(index!==29){
   // Neutral and smiling mouths must replace the entire old mouth including
   // the corners. Short faces get a proportionally smaller smile.
   const stern=[8,26,27,33,34,35].includes(index)||[2,5,6].includes(g.eye);
   const lip=sprite(male&&g.lip===1&&stern?34:lib.lip[g.lip]);
   const scale=[1,.976,.988,.988,1.02,1.02,.974,1][g.lip]*cut((f.cy-f.my)/53,.94,1.04);
   detail(d,f,lip,3,false,scale,0,expressive?1:.985);
  }else detail(d,f,f,3,false,.955+.012*g.lip,g.lip%2)
 }else{
  // Babies and elders retain their age- and sex-specific features. Shape
  // changes are made on their own portrait; adult details never enter here.
  for(const left of [false,true]){
   detail(d,f,f,0,left,.955+g.eye*.014);
   detail(d,f,f,1,left,.96+.012*g.brow,lift,1,arch);
  }
  detail(d,f,f,2,false,.95+g.nose*.015);
  detail(d,f,f,3,false,.947+g.lip*.015,g.lip%2);
 }
 dye(d,{...f,graying:senior?.69:age>=44?.24:0},g,young,old);
 if(!young&&!old)costume(d,f,g,male);
 a.putImageData(data,0,0);
 if(senior&&!old){
  a.save();a.lineWidth=1.4;a.strokeStyle='#804c3677';a.lineCap='round';
  for(const [x,y,dir] of [[f.lx,f.ly,-1],[f.rx,f.ry,1]]){
   a.beginPath();a.moveTo(x+dir*7,y+15);a.quadraticCurveTo(x+dir*15,y+16,x+dir*24,y+10);a.stroke();
   a.beginPath();a.moveTo(x+dir*26,y+2);a.lineTo(x+dir*35,y+6);a.stroke()
  }
  a.restore();
 }
 if((young||old)&&!male){
  a.save();a.translate(f.cx,f.cy+(young?84:94));
  const tone=accent[g.robe];a.fillStyle=tone;a.strokeStyle='#8d5226';a.lineWidth=1.5;
  for(let j=0;j<g.robe+3;j++){a.rotate(2*Math.PI/(g.robe+3));a.beginPath();a.ellipse(0,8,4.5,7,0,0,Math.PI*2);a.fill();a.stroke()}
  a.beginPath();a.arc(0,0,6,0,Math.PI*2);a.fillStyle='#f1c675';a.fill();a.stroke();a.restore();
 }
 hairDetail(a,f,g,age,male);
 const painted=silhouette(c,f,g,age);c.width=c.height=1;
 return painted;
}
let active;
function init(){
 return active||(active=Promise.all(files.map(load)).then(()=>ready=true).catch(()=>false));
}
function render(p,age){
 if(!ready)return null;
 const art=paint(p,age);
 const url=art.toDataURL('image/jpeg',.94);art.width=art.height=1;
 return url
}
return {init,render};
})();
