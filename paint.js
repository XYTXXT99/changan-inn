/* 归燕小像 · 水彩版
 * 所有眼、眉、鼻、唇、发髻和衣襟都取自本地的画稿。按角色的固定外观组合，
 * 不调用世界的随机数。原始版小像只在图片资源不可用时兜底。
 */
window.InkPortrait = (()=>{
'use strict';
const size=512;
const files=['ladies','gents','ages','lotus','jade','spring','brocade'];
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
const accent=['#be4730','#ecb34a','#399781','#7286ba','#d8858c','#e7d4ac','#bea781','#956a47','#b37865'];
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
 const anchor=f=>nose?[f.nx,f.ny]:[left?f.lx:f.rx,left?f.ly:f.ry];
 const [x,y]=anchor(base),[u,v]=anchor(src);
 const w=eye?36:brow?37:22,h=eye?19:brow?20:26;
 const off=brow?-23:nose?-17:0;
 const orig=src.rgb;
 const C=f=>colour(f.rgb,f.nx-30,f.ny-10);
 const col=C(base),ref=C(src),diff=col.map((v,k)=>cut(v-ref[k],-40,40));
 const dx=base.co,dy=base.si;
 const sx=src.co/scale,sy=src.si/scale;
 for(let j=-h-6+off;j<h+6+off;j++)for(let i=-w-8;i<w+8;i++){
   const X=dx*i+dy*j,Y=dx*j-dy*i;
   let mask=unit((w-Math.abs(X))/8)*unit((h-Math.abs(Y-off))/(nose?10:6));
   if(eye)mask*=smooth((Y+14)/5);
   if(brow){
    mask*=unit((-Y-10)/5)*unit((Y+40)/9);
    if(base.rgb[((y+j)*size+x+i)*4]<131&&Y<-31)mask*=unit((Y+34)/4)
   }
   if(nose)mask*=unit((Y+44)/12)*unit((13-Y)/6);

   if(mask<=0)continue;
   const outside=X*(left?-1:1);
   const sy0=Y+lift+(brow?arch*outside/27:0);
   if(eye&&(src.i===28||src.i===7)&&outside< -18)mask*=smooth((28+outside)/9);
   const height=brow?1+(scale-1)*2.5:1;
   const ySample=brow?(sy0+23)/height-23:sy0;
   const A=u+sx*X-sy*ySample,B=v+sy*X+sx*ySample;
   const ia=A|0,ib=B|0,fx=A-ia,fy=B-ib,at=4*(ib*size+ia),to=4*((y+j)*size+x+i);
   // Never transplant stray dark hairs from the edges of the eye and brow patches.
   if((eye||brow)&&Math.abs(X)>23&&orig[at]<107&&X*(left?-1:1)>0)mask*=unit((33-Math.abs(X))/8);
   // Keep highlights and complexion on the host face. Transfer sharp ink and
   // local pigment, feather the boundary, and do not cover existing fringe.
   if((brow||eye)&&Math.abs(X)>25&&base.rgb[to]<75)mask*=.72;
   // Suppress locks at the donor's temples without blurring the iris.
   if(eye&&X*(left?-1:1)>14&&Y>1&&orig[at]<130)
     mask*=unit((8-Y)/6)*unit((32-Math.abs(X))/10);
   if(eye){
     const fall=15-6*smooth((Math.abs(X)-4)/16);
     mask*=smooth((fall-Y)/7);
     mask*=smooth((1-(X/38)**2-(Y/19)**2)*2.7);
   }
   if(eye&&X*(left?-1:1)>28)mask*=unit((36-Math.abs(X))/6);
   if(nose&&Y<-22)mask*=unit((39+Y)/13);

   mask*=opacity;
   for(let k=0;k<3;k++){
    const p=at+k;
    const l=(orig[p]*(1-fx)+orig[p+4]*fx)*(1-fy)+(orig[p+2048]*(1-fx)+orig[p+2052]*fx)*fy;
    const hue=diff[k]*unit((l-65)/115);
    d[to+k]+=(l+hue-d[to+k])*mask;
   }
 }
}
// Mouth corners measured in levelled local coordinates. First, separate the
// donor's lip pigment from paper and complexion. A rectangular copy used to
// pick up the jaw outline on short faces and leave a second smile on the cheek.
const lipRadius=[36,26,22,39,31,23,30,42,26,34,33,39,36,37,33,42,42,30,28,41,33,28,29,29,28,39,28,35,38,44,29,35,26,29,35,40,27,30,29,33,32,33];
const openMouth=new Set([3,7,19,25,28,31,35]);
// donor, half width, relative height, depth of pigment, corner lift, colour
const lips={
 男:[[6,26,.95,.96,0,1],[28,29,.83,.93,0,1],[8,24,.88,.98,0,1],
     [24,25,1,.93,.45,1],[10,26,.94,.94,-.5,1],[11,26,.94,.94,-1.35,.94],
     [33,25.5,1,.96,-.2,1],[34,26,.96,.96,-1,1],[26,26,1.01,.94,1,1],[27,28,.93,.96,-.6,1]],
 女:[[0,26,.92,.9,-.7,.9],[18,24,1,.95,-.55,.88],[5,24,1,.98,.4,.93],
     [30,25,.96,.93,-.65,.93],[22,25,.96,.95,-.8,.91],[21,24.5,.91,.72,.2,.83],
     [20,26,.96,.96,-1.3,.92],[2,23.5,1.03,.97,.75,.98],[32,24.5,.98,.96,-.2,.95],[4,25.5,.98,.78,.4,.88]]
};
// The high knot and the braid each include a painted earring in the original
// sheet. Reconstruct only the lobe edge and carry the hair underneath it.
function ear(d,f){
 const high=f.i===7,l=high?356:361,r=high?373:377,top=high?256:237,end=high?281:305;
 const rim=high?267:250.5;
 const col=colour(f.rgb,l+1,top-1);
 for(let y=top-3;y<=end+3;y++)for(let x=l-3;x<=r+3;x++){
   const t=x-l,edge=rim-.18*t-.034*t*t;
   const mask=smooth((x-l+3)/3)*smooth((r+3-x)/3)*smooth((y-top+3)/3)*smooth((end+3-y)/4);
   const to=4*(y*size+x),src=4*((y+(high?29:68))*size+x+(high?-1:1));
   const blend=smooth((y-edge+1.5)/3),line=1-.22*smooth(1-Math.abs(y-edge)/1.64);
   for(let k=0;k<3;k++){
     const tone=col[k]+.5*(f.rgb[4*((top-2)*size+x)+k]-col[k]);
     const mark=(tone*(1-blend)+f.rgb[src+k]*blend)*line;
     d[to+k]+=(mark-d[to+k])*mask;
   }
 }
}
// Dimple strokes that belong to a broad, open smile should disappear when
// the same sitter is given a closed mouth.
function dimples(d,f){
 const wide=f.i===25;
 for(const side of [-1,1]){
   const x0=f.mx+side*(wide?54:42),y0=f.my+(wide?-7:-5)+side*(wide?-1:0);
   for(let y=y0-16;y<=y0+16;y++)for(let x=x0-10;x<=x0+10;x++){
     const X=x-x0,Y=y-y0;
     const m=smooth((1-(X/10)**2-(Y/16)**2)*2);
     const a=4*(y*size+x),b=4*((y-(wide?24:18))*size+x-side*3);
     for(let k=0;k<3;k++)d[a+k]+=(f.rgb[b+k]-d[a+k])*m*.98;
   }
 }
}
function mouth(d,f,g,male){
 const [donor,width,height,depth,bend,sat]=lips[male?'男':'女'][g.lip];
 const src=sprite(donor),orig=src.rgb;
 const sw=lipRadius[donor],hw=lipRadius[f.i],oldOpen=openMouth.has(f.i);
 const dx=f.co,dy=f.si;
 // Centre on the philtrum. Leave room for the lower lip and a full chin.
 const length=f.cy-f.ny;
 const ox=cut((f.nx*.65+f.cx*.35)-f.mx,-2.3,2.3);
 const oy=f.ny+cut((male?24.6:21.7)+(length-76)*.095,21,25.5)-f.my;
 const half=width*cut((f.rx-f.lx)/82,.975,1.035);
 const skin=(f,dist)=>[-1,1].map(side=>colour(f.rgb,
   Math.round(f.mx+f.co*dist*side+f.si*5),Math.round(f.my+f.si*dist*side-f.co*5)));
 const base=skin(f,hw+7),tone=skin(src,sw+7);
 const fw=sw/half,fh=1/height;
 for(let j=-24;j<=32;j++)for(let i=-53;i<=53;i++){
   const x=dx*i+dy*j,y=dx*j-dy*i;
   const X=dx*(i-ox)+dy*(j-oy),Y=dx*(j-oy)-dy*(i-ox);
   // Follow the mouth's actual footprint. The mask tapers before the mandible.
   const edge=smooth((hw+8-Math.abs(x))/6);
   const top=f.i===29?10:oldOpen?17:13,bottom=oldOpen?26:22;
   const clean=edge*smooth((y+top)/5)*smooth((bottom-y-11*(x/hw)**2)/6);
   const u=X*fw,v=(Y+bend*(X/half)**2)*fh;
   const ink=smooth((sw+3.9-Math.abs(u))/4.5)*smooth((v+12)/5)*
     smooth(((openMouth.has(donor)?25:20)-v-10*(u/sw)**2)/5);
   const mix=Math.max(clean,ink);
   if(mix<.001)continue;
   const A=src.mx+src.co*u-src.si*v,B=src.my+src.si*u+src.co*v;
   const ia=A|0,ib=B|0,fx=A-ia,fy=B-ib,at=4*(ib*size+ia),to=4*((f.my+j)*size+f.mx+i);
   const a=unit(.5+x/(2*hw+14)),b=unit(.5+u/(2*sw+14));
   const fade=1-.27*smooth((Math.abs(u)/sw-.72)/.29);
   const pigment=depth*ink*fade;
   // The low-frequency skin colour comes from this face. Sample unpainted
   // texture at the same height to preserve the watercolour grain at corners.
   const dxGrain=(x<0?-1:1)*(hw+6+(i+56)%5);
   const grain=(f.rgb[4*((f.my+j)*size+f.mx+dxGrain)]-base[x<0?0:1][0])*.25;
   let red=0;
   for(let k=0;k<3;k++){
     const p=at+k;
     const l=(orig[p]*(1-fx)+orig[p+4]*fx)*(1-fy)+(orig[p+2048]*(1-fx)+orig[p+2052]*fx)*fy;
     const host=base[0][k]*(1-a)+base[1][k]*a;
     const paper=tone[0][k]*(1-b)+tone[1][k]*b;
     const shade=l-paper;
     if(k===0)red=shade;
     const colour=host+cut(grain,-3,3)+(shade*sat+red*(1-sat))*pigment;
     d[to+k]+=(colour-d[to+k])*mix;
   }
 }
}
// Keep the paint and expression of children and elders. Warp the native lip
// field in place, tapering the transformation before it meets the jaw.
function naturalMouth(d,f,g,male){
 const scale=(male?[.97,1,.925,.94,.955,.976,.936,.965,.948,.986]:[.978,.944,.996,.946,.965,.957,1,.929,.962,.987])[g.lip];
 const pitch=[0,1,-.6,-.25,.35,.2,-1,.5,-.4,.75][g.lip];
 for(let j=-21;j<=33;j++)for(let i=-53;i<=53;i++){
   const reach=smooth((53-Math.abs(i))/13)*smooth((j+21)/13)*smooth((33-j)/18);
   if(!reach)continue;
   const x=f.mx+i*(1+(1/scale-1)*reach);
   const y=f.my+j+pitch*(i/37)**2*reach;
   const X=x|0,Y=y|0,fx=x-X,fy=y-Y;
   const from=4*(Y*size+X),to=4*((f.my+j)*size+f.mx+i),src=f.rgb;
   for(let k=0;k<3;k++){
     const z=from+k;
     d[to+k]=(src[z]*(1-fx)+src[z+4]*fx)*(1-fy)+(src[z+2048]*(1-fx)+src[z+2052]*fx)*fy;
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
// brocade.webp | positions after sprite() crops 1 px on x and 2 px on y.
guides.push(
  [228,205,304,204,267,254,267,276,267,324], // 36
  [220,206,297,206,259,255,259,276,260,325], // 37
  [221,204,297,204,259,255,260,277,260,325], // 38
  [229,187,303,186,266,239,267,262,266,314], // 39
  [221,187,294,187,258,240,258,262,258,315], // 40
  [222,188,297,188,260,241,261,263,260,317]  // 41
);

robes.push(
  // 36 仙鹤纹 · 花边大圆领
  'M-5 513 Q26 457 51 424 Q72 399 100 391 Q129 382 154 379 L161 376 Q176 365 180 377 L181 388 Q194 390 189 407 Q202 410 199 426 Q210 425 214 440 Q225 438 231 448 Q239 444 246 452 Q267 446 290 452 Q297 445 306 448 Q310 438 320 442 Q324 431 334 435 Q336 424 342 424 Q343 409 350 408 Q348 395 357 390 L361 378 Q364 368 376 376 L383 380 Q440 392 462 408 Q489 423 518 498',
  // 37 石榴纹 · 披帛方领
  'M-4 478 Q11 434 18 429 L39 410 Q39 390 57 380 L78 368 Q106 347 130 350 Q157 353 189 367 L196 370 Q184 371 179 378 L186 437 Q262 428 339 437 L344 379 Q344 374 330 371 L324 367 Q363 348 389 349 Q420 350 448 372 Q466 380 475 401 Q502 424 516 502',
  // 38 团窠马纹 · 胡服翻领
  'M-4 508 Q33 427 64 408 L126 390 L166 375 L128 337 Q155 329 209 317 L215 325 Q249 351 261 380 Q273 352 309 325 L315 317 Q370 328 393 337 L354 376 L414 394 L451 403 Q489 413 518 498',
  // 39 翠竹纹 · 文士交领
  'M-5 446 Q13 415 45 401 L152 358 L171 345 L188 312 L195 305 L196 297 L202 294 Q206 314 269 379 Q331 310 331 294 L338 300 L340 307 Q351 330 364 349 L383 359 L470 393 Q500 406 517 423',
  // 40 联珠狮纹 · 袍衫圆领
  'M-4 426 Q18 401 45 391 L140 356 Q150 343 163 345 L171 340 L183 315 L193 309 L193 324 Q208 357 261 361 Q308 358 324 326 L324 310 L333 315 L349 341 L369 354 L449 385 Q494 398 517 426',
  // 41 札甲 · 披风立领
  'M-5 405 L24 385 Q20 363 37 357 Q54 345 79 362 Q101 343 119 351 L128 352 Q143 333 166 342 L177 340 L187 310 L197 304 L197 317 Q215 334 255 342 L262 351 L272 343 Q310 334 328 317 L328 304 L338 309 L346 340 Q356 340 365 345 Q380 332 401 352 Q428 344 446 362 Q470 346 488 359 Q500 368 495 385 L518 401'
);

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
// The two low collars include the painted clavicle and the front of the neck.
// Only pixels inside the original robe outline receive the fabric dye.
const lowShoulders={
 36:[[177,375],[187,374],[196,370],[204,365],[211,359],[216,352],[220,340],[221,317],[267,337],[314,317],[315,340],[320,354],[327,362],[338,370],[349,375],[356,378],[362,373]],
 37:[[190,367],[196,368],[202,363],[208,356],[213,346],[214,317],[260,337],[306,317],[308,348],[315,360],[325,367],[334,364]]
};
function openNeck(out,f,src,mask,tint){
 const native=border(f.i),donor=border(src.i),line=lowShoulders[src.i];
 const tone=colour(out,f.nx-30,f.ny-10),ref=colour(src.rgb,src.nx-30,src.ny-10);
 const shift=tone.map((v,k)=>cut(v-ref[k],-38,38));
 const width={0:50,1:53,2:48,3:52,4:59,5:52,18:55,19:59,20:49,21:52,22:49,23:54,30:49,31:50,32:52,36:47,37:46,38:49}[f.i]||50;
 const ratio=(src.i===36?47:46)/width;
 const same=f.i===src.i;
 const vertical=(512-f.cy)/(512-src.cy);
 for(let x=0;x<size;x++){
  const offset=x-f.cx,dist=Math.abs(offset),far=smooth((dist-48)/98);
  const projected=x-(f.cx-src.cx)*(1-((x-256)/256)**2);
  const a=same?x:cut(Math.round((src.cx+offset*ratio)*(1-far)+projected*far),1,510);
  let top=donor[a];
  if(a>=line[0][0]&&a<=line[line.length-1][0]){
   for(let i=1;i<line.length;i++){
    const [x1,y1]=line[i], [x0,y0]=line[i-1];
    if(a<=x1){top=Math.round(y0+(y1-y0)*(a-x0)/(x1-x0));break}
   }
  }
  const fitted=Math.round(f.cy+(top-src.cy)*vertical);
  const cap=f.i===38&&dist>=114&&dist<=142?Math.min(331,native[x]):native[x];
  const shoulder=f.i===38||f.i===37?148:111;
  const target=same?top:Math.min(511,Math.round(fitted+Math.min(0,cap-4-fitted)*smooth((dist-shoulder)/74)));
  if(!same&&target>=cap-19&&dist>width-6){
   // Recover the hair or paper just above the old collar, leaving the jaw intact.
   const lim=cap-(f.i===4?28:10);
   const span=Math.min(f.i===4?13:25,Math.max(8,target-lim));
   for(let y=target-1;y>=lim;y--){
    const from=lim-1-Math.round((y-lim)*(span-1)/(target-lim));
    for(let j=0;j<3;j++)out[(y*512+x)*4+j]=out[(from*512+x)*4+j];
   }
  }
  for(let y=target;y<size;y++){
   const b=same?y:cut(Math.round(top+(y-target)*(512-top)/(512-target)),0,511);
   const h=b*512+a,s=h*4,i=(y*512+x)*4,w=mask[h]/255;
   if(same&&!w)continue;
   const r=src.rgb[s],green=src.rgb[s+1],blue=src.rgb[s+2],L=r*.32+green*.53+blue*.15;
   const dye=unit((L-27)/65)*unit((236-L)/74)*.79;
   const skin=unit((r-104)/72)*unit((r-blue-14)/34);
   const blend=same?w:dist>width-3?(y===target?.76:1):smooth((y-target+1)/16);
   for(let j=0;j<3;j++){
    const orig=src.rgb[s+j];
    const cloth=orig+(tint[j]+(L-127)*.94-orig)*dye;
    const tone=same?out[i+j]:orig+shift[j]*skin;
    out[i+j]+=((tone+(cloth-tone)*w)-out[i+j])*blend;
   }
  }
 }
}
function costume(out,f,g,male){
 const choice=(male?[28,7,26,27,10,25,39,40,41]:[0,30,22,21,4,18,36,37,38])[g.robe],src=sprite(choice);
 const same=choice===f.i;
 const mask=coat(choice);
 const dx=f.cx-src.cx;
 const tint=silk[g.cloth];
 
 if(lowShoulders[choice])return openNeck(out,f,src,mask,tint);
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
  const tailored=f.i===41||f.i===37;
  const fit=tailored?0:f.i===38?smooth((dist-149)/70):[26,27,34].includes(f.i)?smooth((dist-36)/31):shoulder;
  const target=same?native:Math.min(511,Math.round(guess+(coatLine-guess)*fit));
  if(!same&&tailored&&dist>=(male?61:50)){
   const lim=native-(f.i===37&&dist>175?29:9);
   for(let y=target-1;y>=lim;y--){
    const from=lim-1-Math.round((y-lim)*26/(target-lim));
    for(let j=0;j<3;j++)out[(y*512+x)*4+j]=out[(from*512+x)*4+j];
   }
  }else if(!same&&f.i===38&&dist>=44){
   // The broad upturned lapels extend far beyond the neck of a standard jacket.
   const lim=(dist>=114&&dist<=142?Math.min(331,native):native)-10;
   for(let y=target-1;y>=lim;y--){
    const from=lim-1-Math.round((y-lim)*22/(target-lim));
    for(let j=0;j<3;j++)out[(y*512+x)*4+j]=out[(from*512+x)*4+j];
   }
  }else if(!same&&target>native-4&&dist<105){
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
// Face measurements are relative to the eye line, not the picture frame.
// Keep the inner features nearly fixed. Broader cheeks and the curve below
// the jaw are blended independently and fade before the collar and hair ends.
const faces={
 男:[[1,1.04,124],[.972,1.012,130],[1.043,1.095,119],[.99,1.023,121],[1.04,1.105,126],
     [1.01,1.084,124],[1.056,1.14,121],[1.028,1.09,129],[1,1.068,125],[.966,1.008,123]],
 女:[[1,1.034,118],[.985,1.025,122],[1.04,1.093,114],[.98,1.008,116],[1.034,1.094,120],
     [.965,1.017,120],[1.057,1.13,113],[1.018,1.051,115],[1.01,1.075,121],[.985,1.085,114]]
};
function silhouette(raw,f,g,age,male){
 const [cheek,jaw,length]=faces[male?'男':'女'][g.face];
 const eye=(f.ly+f.ry)/2,chin=f.cy,mid=(f.lx+f.rx)/2,H=chin-eye;
 const youth=age<18,soft=age<13||age>=56||f.i===9;
 const sharp=[0,2,3,5,18,19,20,22,23,30,31,32].includes(f.i);
 const shift=soft?0:cut((H-length)*.72+(youth?4:0),-4,15);
 const top=Math.max(1,Math.round(eye)-122),end=Math.min(510,chin+44);
 const output=canvas(),c=ctx(output),a=ctx(raw);
 const dest=a.getImageData(0,0,size,size),d=dest.data,orig=new Uint8ClampedArray(d);
 for(let y=top;y<end;y++){
  const q=(y-eye)/(H-shift);
  const mask=smooth((y-top)/116)*smooth((end-y)/43);
  const jawBand=smooth((q-.26)/.58);
  const fullness=soft?.015:sharp?.037:.013;
  const width=mask*(soft?.52:1)*(cheek-1+(youth?.021:0)+(jaw-cheek+fullness)*jawBand);
  const shorten=mask*(shift*.31*smooth((q-.26)/.55)+shift*.69*smooth((q-.66)/.42));
  const center=mid+(f.cx-mid)*unit(q);
  for(let x=Math.round(mid)-164;x<=Math.round(mid)+164;x++){
    const u=x-center,dist=Math.abs(u);
    const edge=smooth((159-dist)/67);
    const sx=x-u*width*edge*(.32+.68*smooth(dist/55));
    const sy=y+shorten*edge;
    const X=sx|0,Y=sy|0,fx=sx-X,fy=sy-Y;
    const from=(Y*size+X)*4,to=(y*size+x)*4;
    for(let k=0;k<3;k++){
      const i=from+k;
      d[to+k]=(orig[i]*(1-fx)+orig[i+4]*fx)*(1-fy)+(orig[i+2048]*(1-fx)+orig[i+2052]*fx)*fy;
    }
  }
 }
 c.putImageData(dest,0,0);
 return output;
}
// Hand-painted accessories. Positions are tied to each hairstyle rather than to the face.
function hairDetail(c,f,g,age,male){
 const a=accent[g.orn],k=g.fringe%3,x=(f.lx+f.rx)/2,y=(f.ly+f.ry)/2;
 c.save();c.translate(x,y);c.rotate(f.theta);
 function line(path,col,w){
  c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(path));
 }
 if(k&&age>=13&&age<56&&![27,9,32,33,34,26,40,38].includes(f.i)){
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
  if(age>=4&&age<56&&g.orn&&f.i!==40){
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
  hair:[0,30,2,3,4,5,31,32,36,37,18,19,20,21,22,23,30,32,38,36],
  eye:[0,18,5,30,22,4,2,20,31,21],nose:[0,18,2,30,22,5,21,20,31,32],
  curves:[[0,0],[1,.6],[.5,1.2],[1.2,1.6],[1.9,-.4],[.8,-1.4],[1.8,.5],[1,-.7],[2.65,1.65],[.05,-2.1]],
  eyes:[1,.988,1.022,.982,1.016,.99,1.025,.991,1.028,.977],
  brows:[1,.98,1.025,.975,.99,.968,1.035,.955,1.042,.981],
  noses:[1,.958,1.022,.988,1.034,.966,.952,1.02,1.04,.936],
  kid:12,baby:17,elder:15,older:[4,22,18,30,0,21,5,32,36,37]
 },
 男:{
  hair:[6,7,8,35,10,11,33,34,39,41,24,25,26,27,28,29,33,35,40,39],
  eye:[6,25,8,28,10,26,24,7,27,34],nose:[6,7,8,24,10,11,28,34,26,33],
  curves:[[0,0],[.3,1.6],[1.2,.8],[.1,2.1],[1.7,-.9],[.3,-.4],[1.8,1.3],[1.4,-1.2],[1.9,2.6],[.5,-2.13]],
  eyes:[1.01,.988,1.02,.985,1.017,.988,1.023,.99,.973,1.018],
  brows:[1,1.01,1.025,1.028,.99,.98,1.03,.97,1.043,.964],
  noses:[1.012,.975,1.034,.98,1.045,.97,.968,1.026,1.057,.962],
  kid:13,baby:14,elder:16,older:[24,6,27,9,10,34,33,26,39,41]
 }
};
function paint(p,age){
 const male=p.sex==='男',g=p.genes,lib=styles[p.sex];
 const senior=age>=56,young=age<13,teen=age>=13&&age<18;
 const old=senior&&(g.hair%3===0||age>=70);
 let index=young?(age<4?lib.baby:lib.kid):old?lib.elder:senior?lib.older[g.hair]:lib.hair[g.hair+(g.fringe>=3?10:0)];
 if(teen&&[29,27,9].includes(index))index=[6,7,8,35,10,28,33,34,39,41][g.hair];
 const f=sprite(index),c=canvas(),a=ctx(c),data=a.createImageData(size,size),d=data.data;
 d.set(f.rgb);
 const [lift,arch]=lib.curves[g.brow];
 if(!young&&!old&&index!==9){
  // Reuse the original brow root. A different face's heavy eyebrows used to
  // collide with the lashes, or drag a second fringe over the brow line.
  const eye=sprite(lib.eye[g.eye]);
  const eyeScale=lib.eyes[g.eye]*(teen?1.03:1);
  const deep=male&&[8,26,27,33,34,35].includes(index);
  const pointed=[3,32,23].includes(index);
  for(const left of [false,true]){
   const offset=deep?.95:pointed?1.25:0;
   detail(d,f,f,1,left,lib.brows[g.brow],lift+offset,1,arch+(pointed?-1.6:deep?-1.45:0));
   detail(d,f,eye,0,left,eyeScale,0,.975);
  }
  detail(d,f,sprite(lib.nose[g.nose]),2,false,lib.noses[g.nose],0,.9);
  if(index===25||index===29)dimples(d,f);
  mouth(d,f,g,male);
  if(index===7||index===11)ear(d,f);
 }else{
  // Babies and elders retain their age- and sex-specific features. Shape
  // changes are made on their own portrait; adult details never enter here.
  for(const left of [false,true]){
   detail(d,f,f,0,left,.955+g.eye*.014);
   detail(d,f,f,1,left,.96+.012*g.brow,lift,1,arch);
  }
  detail(d,f,f,2,false,.95+g.nose*.015);
  naturalMouth(d,f,g,male);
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
 const painted=silhouette(c,f,g,age,male);c.width=c.height=1;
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
