// The pixel street: the homepage's first screen, and the walk to the next project at the end of a project page.
//
// Design rules and the full steps for a new project: PIXEL_STREET_GUIDE.md.
// To add a project, add one entry to P. Houses are placed from left to right on their own.
//   k: id used in the HTML (data-here), n: name, w: width, top: height of the roof,
//   h: page, c: tag colour, en/zh: introduction, tags,
//   paint(g, x): the still drawing, live(x, t, on, puffs): what moves; on = visitor is pointing at it.
// B is the ground line, one unit is one pixel of the drawing.
(()=>{
const K='#22262a',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let c,B,F;
const R=(g,col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x|0,y|0,w,h)},O=(g,col,x,y,w,h)=>{R(g,K,x,y,w,h);R(g,col,x+1,y+1,w-2,h-2)};
const rnd=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const disc=(g,col,x,y,r)=>{for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r+r*.8-j*j));R(g,col,x-w,y+j,w*2+1,1)}};
// a volume lit from the upper left: outline, light edge, shaded edge
const V=(g,x,y,w,h,base,lite,dark)=>{O(g,base,x,y,w,h);R(g,lite,x+1,y+1,1,h-2);R(g,lite,x+1,y+1,w-3,1);R(g,dark,x+w-3,y+2,2,h-3)};
const shadow=(g,x,y,w)=>{R(g,'#5f9a55',x,y,w,2);R(g,'#5f9a55',x+2,y+2,w-1,1)};
const GREEN=['#3f7f4c','#5d9f58','#86bf68','#b2d97f'],PINK=['#b9688a','#d98aa6','#f0b3c5','#fbd8e0'],OLIVE=['#587d3c','#7c9f4a','#a5c35f','#cbdc86'];
const crown=(g,x,y,parts,C)=>{parts.forEach(([a,b,r])=>disc(g,K,x+a,y+b,r+1));parts.forEach(([a,b,r])=>disc(g,C[0],x+a,y+b,r));parts.forEach(([a,b,r])=>disc(g,C[1],x+a-1,y+b-2,r-2));parts.forEach(([a,b,r])=>disc(g,C[2],x+a-2,y+b-3,Math.max(1,r-5)));
 parts.forEach(([a,b,r],n)=>{for(let i=0;i<r*2.2;i++){const t=rnd(i,n+x)*6.28,q=rnd(i,n+9)*(r-2),X=x+a+Math.cos(t)*q|0,Y=y+b+Math.sin(t)*q|0,up=Math.sin(t)*q+Math.cos(t)*q;R(g,C[up<-2?3:up>4?0:2],X,Y,2,1);if(i%3===0)R(g,C[up<0?3:1],X+1,Y+1,1,1)}})};
const tree=(g,x,y,C=GREEN)=>{shadow(g,x-9,y,24);R(g,K,x-3,y-20,7,21);R(g,'#8f6242',x-2,y-20,5,20);R(g,'#b58458',x-2,y-20,1,20);R(g,'#694430',x+1,y-20,2,20);R(g,K,x-4,y-1,9,1);R(g,'#694430',x-1,y-9,1,2);crown(g,x,y,[[-8,-24,8],[8,-23,8],[0,-27,10],[-5,-36,8],[6,-35,8],[0,-42,6]],C)};
const bush=(g,x,y,C=GREEN)=>{crown(g,x,y,[[-6,-4,4],[1,-6,6],[8,-4,4]],C);R(g,K,x-10,y,23,1)};
const flower=(g,x,y,col,d)=>{R(g,'#3f7f4c',x+1,y-5,1,6);R(g,'#5d9f58',x+2,y-3,1,1);R(g,col,x+1,y-8,1,3);R(g,col,x,y-7,3,1);R(g,d,x+1,y-7,1,1)};
const tuft=(g,x,y)=>{R(g,'#5f9a55',x,y-2,1,3);R(g,'#5f9a55',x+2,y-3,1,4);R(g,'#a6d184',x+1,y-1,1,2)};
const glass=(g,x,y,w,h,a,b)=>{O(g,a,x,y,w,h);for(let i=0;i<h-2;i++){const s=x+w-6-i;[0,1,2,5].forEach(k=>{if(s+k>x&&s+k<x+w-1)R(g,b,s+k,y+1+i,1,1)})}};
const lamp=(g,x,y)=>{shadow(g,x-2,y,9);R(g,K,x-1,y-52,4,53);R(g,'#4d6b70',x,y-51,1,51);R(g,'#2f454a',x+1,y-51,1,51);O(g,'#4d6b70',x-3,y-3,8,4);O(g,'#fff1b8',x-4,y-62,10,10);R(g,'#ffdf7a',x+1,y-60,3,7);R(g,K,x-5,y-63,12,2);R(g,K,x-1,y-66,4,3)};
// things that move
const headDog=(x,y,col,ear,sh)=>{R(c,K,x-1,y-1,12,12);R(c,col,x,y,10,11);R(c,sh,x+8,y+1,2,9);R(c,K,x-3,y,4,7);R(c,ear,x-2,y+1,2,5);R(c,K,x+9,y,4,7);R(c,ear,x+10,y+1,2,5);R(c,K,x+2,y+3,1,2);R(c,K,x+7,y+3,1,2);R(c,'#fff',x+3,y+6,4,3);R(c,K,x+4,y+5,2,2)};
const bee=(X,Y,t,i,l)=>{R(c,K,X,Y,6,4);R(c,'#f9c92e',X+1,Y+1,1,2);R(c,'#f9c92e',X+3,Y+1,1,2);R(c,'#fff',l?X:X+5,Y+1,1,1);const u=(t/60+i&1);R(c,'#fff',X+2,Y-2+u,2,2-u);R(c,'#d5eef7',X+4,Y-1,1,1)};
function keeper(x,y,t,on){R(c,'#5f9a55',x-2,y,15,2);R(c,K,x+1,y-9,9,10);R(c,'#eef1ee',x+2,y-9,3,8);R(c,'#cfd8d6',x+6,y-9,3,8);R(c,'#39474b',x+1,y-2,4,2);R(c,'#39474b',x+6,y-2,4,2);const d=on&&(t/260|0)%2;R(c,K,x-1,y-20,13,12);R(c,'#fbfcf9',x,y-19,10,10);R(c,'#cfd8d6',x+8,y-19,3,10);R(c,'#cfd8d6',x+1,y-12,9,1);R(c,K,x+1,y-28+d,9,9);R(c,'#8c9a86',x+2,y-27+d,7,7);R(c,'#f1c7a5',x+3,y-26+d,5,4);R(c,K,x+4,y-25+d,1,2);R(c,K,x+7,y-25+d,1,2);R(c,K,x-2,y-31+d,15,3);R(c,'#f6e3b0',x-1,y-30+d,13,1);R(c,K,x+1,y-34+d,9,4);R(c,'#f6e3b0',x+2,y-33+d,7,3);R(c,'#d9b970',x+2,y-31+d,7,1);const a=on?-3:0;R(c,K,x+9,y-18+a,9,8);R(c,'#8fd0e6',x+10,y-17+a,7,6);R(c,'#f9c92e',x+11,y-13+a,1,2);R(c,'#f9c92e',x+13,y-15+a,1,4);R(c,'#e2412e',x+15,y-14+a,1,3)}
function cleaner(x,y,t,on){const s=on?Math.round(Math.sin(t/170)*4):Math.round(Math.sin(t/900));R(c,'#5f9a55',x-2,y,14,2);R(c,K,x+1,y-9,8,10);R(c,'#3c5a78',x+2,y-9,2,8);R(c,'#2e475f',x+5,y-9,3,8);R(c,K,x,y-20,10,12);R(c,'#f3a93c',x+1,y-19,7,10);R(c,'#d0832a',x+7,y-19,2,10);R(c,'#fff6c9',x+1,y-14,8,1);R(c,K,x+1,y-29,8,10);R(c,'#eebf9b',x+2,y-27,6,7);R(c,'#4a3a35',x+1,y-29,8,3);R(c,'#4a3a35',x+1,y-27,1,4);R(c,K,x+5,y-25,1,2);R(c,K,x+7,y-25,1,2);R(c,'#d98b76',x+6,y-22,2,1);for(let i=0;i<22;i++)R(c,i%2?'#c99a5b':'#a87b42',x+11+Math.round(s*i/22),y-22+i,1,1);R(c,'#eebf9b',x+9,y-16,3,2);R(c,K,x+7+s,y-1,10,4);R(c,'#f4f7f7',x+8+s,y,8,2);R(c,'#b8cccf',x+10+s,y+1,1,1);R(c,'#b8cccf',x+13+s,y+1,1,1)}
const P=[{k:'beecue',n:"Bee Cue",w:76,top:58,h:'project-five.html',c:'#ffd795',
en:"Helps beekeepers decide what to do when weather, flowers and bees fall out of step. It puts several plans side by side, and the beekeeper makes the call.",zh:'天气、花期和蜜蜂的节奏对不上时，帮养蜂人决定怎么办。它把几种方案摆在一起比较，最后由养蜂人自己定。',tags:[['Predictive Systems','预测系统'],['Climate Adaptation','气候适应']],
paint(g,x){shadow(g,x,B+1,62);[[0,4],[19,3],[38,4]].forEach(([a,n],s)=>{R(g,K,x+a+1,B-3,4,5);R(g,'#8f6242',x+a+2,B-3,2,4);R(g,K,x+a+13,B-3,4,5);R(g,'#694430',x+a+14,B-3,2,4);
  for(let i=0;i<n;i++){const y=B-13-i*11;V(g,x+a,y,18,12,i%2?'#eda552':'#e6953f','#ffd08c','#bd6c2a');for(let k=0;k<5;k++)R(g,'#cf8035',x+a+2+rnd(k,i+s)*11,y+2+k*2,3,1);R(g,'#4a74c4',x+a+1,y+9,16,2);R(g,'#7da0de',x+a+1,y+9,12,1);R(g,'#8a4b1e',x+a+6,y+4,6,3);R(g,K,x+a+6,y+4,6,1)}
  const y=B-13-(n-1)*11;V(g,x+a-1,y-5,20,6,'#c9d6da','#f7fbfb','#8fa3aa');R(g,'#8fa3aa',x+a+1,y-2,15,1);R(g,K,x+a+5,B-3,8,1);R(g,'#f3c98f',x+a+4,B-2,10,1)});
 [-8,-4,59,82].forEach((a,i)=>flower(g,x+a,B+2,i%2?'#fff':'#f9d34c','#e28a3a'));},
live(x,t,on,puffs){const nb=on?20:6,sp=on?36:20;keeper(x+62,B+1,t,on);
 for(let i=0;i<nb;i++){const w=t/(on?330:680)+i*1.9,X=x+29+Math.cos(w)*(sp+i%5*4)|0,Y=B-50+Math.sin(t/(on?270:520)+i*2.7)*(on?22:8)-i%4*3|0;bee(X,Y,t,i,Math.sin(w)>0)}}},
{k:'coralline',n:"Coralline",w:82,top:78,h:'project-sanitation.html',c:'#bfe6ea',
en:"An air purifier for public restrooms and the people who clean them. The fans I saw were often installed but not running, so this one switches itself on.",zh:'给公共洗手间和保洁员用的空气净化器。我去看的时候，排风扇常常装了却没开，所以它会自己启动。',tags:[['Smart Systems','智能系统'],['Sustainable Design','可持续设计']],
paint(g,x){shadow(g,x,B,84);V(g,x,B-47,50,48,'#eef3ef','#fff','#c3d2d2');for(let r=0;r<7;r++)for(let k=0;k<8;k++){const X=x+2+k*6,Y=B-40+r*6;R(g,['#f8fbf8','#e4ecea','#dbe7e6'][rnd(r,k)*3|0],X,Y,5,5)}R(g,'#b7cbcc',x+1,B-41,48,2);
 R(g,'#7fb3bd',x+2,B-10,46,4);R(g,'#a6d0d6',x+2,B-10,46,1);
 R(g,K,x+39,B-63,6,13);R(g,'#9fb4b8',x+40,B-62,2,12);R(g,'#71898e',x+42,B-62,2,12);R(g,K,x+37,B-64,10,3);
 V(g,x-4,B-54,58,8,'#4d8a99','#86bac4','#33636f');R(g,'#3f7684',x-3,B-49,54,2);
 V(g,x+6,B-29,16,30,'#6fb0c1','#a9d8e1','#4b8596');R(g,'#4b8596',x+9,B-26,10,10);R(g,'#8cc6d3',x+10,B-25,8,8);R(g,'#4b8596',x+9,B-13,10,10);R(g,'#8cc6d3',x+10,B-12,8,8);R(g,'#ffe08a',x+18,B-15,2,3);R(g,'#c9d3cf',x+4,B-1,20,2);
 O(g,'#fdfdf8',x+6,B-42,16,10);R(g,'#3f76b5',x+10,B-41,2,2);R(g,'#3f76b5',x+9,B-39,4,3);R(g,'#3f76b5',x+10,B-36,2,3);R(g,'#d5607a',x+16,B-41,2,2);R(g,'#d5607a',x+15,B-39,4,2);R(g,'#d5607a',x+14,B-37,6,2);R(g,'#d5607a',x+16,B-35,2,2);
 O(g,'#2d4046',x+29,B-38,17,11);for(let i=0;i<4;i++)R(g,'#6d868c',x+30,B-36+i*2,15,1);R(g,'#fff',x+28,B-27,19,2);
 O(g,'#d9d3c5',x+49,B-6,34,7);R(g,'#f1ede2',x+50,B-5,31,1);[[53,-3],[60,-2],[66,-4],[74,-2],[78,-4]].forEach(([a,b])=>R(g,'#aca491',x+a,B+b,4,1));
 [[69,15,9],[53,21,9],[60,32,11]].forEach(([a,h,w])=>{const Y=B-5-h;const pl=[[1,5],[3,8],[5,10],[7,7]];pl.forEach(([q,l],i)=>{if(q<w-1){R(g,K,x+a+q-1,Y-l-1,3,l+2)}});pl.forEach(([q,l],i)=>{if(q<w-1){R(g,i%2?'#7cc47b':'#3f8f55',x+a+q,Y-l,1,l+1)}});O(g,'#cfeeea',x+a,Y,w,h+1);for(let k=1;k<w-1;k++)R(g,k===1?'#fff':k%2?'#a5dad8':k>w-4?'#7dbfc2':'#dcf5f2',x+a+k,Y+2,1,h-2);R(g,'#f4fffd',x+a+1,Y+1,w-2,1);R(g,'#6aaab0',x+a+1,Y+h-2,w-2,2)});},
live(x,t,on,puffs){if(Math.random()<(on?.3:.03)&&!calm)puffs.push({a:0,o:Math.random()*10,s:Math.random()*6});
 for(let i=puffs.length;i--;){const p=puffs[i];p.a+=.011;if(p.a>=1){puffs.splice(i,1);continue}const e=p.a,X=x+33+p.o+(32-p.o)*e*e|0,Y=B-36-Math.sin(e*Math.PI)*(26+p.s)-e*14|0,s=Math.max(1,Math.round(4*(1-e*.8)));disc(c,'#77873c',X,Y,s);disc(c,'#a3b25a',X-1,Y-1,Math.max(0,s-2))}
 if(on)for(let i=0;i<5;i++){const Y=B-52-((t/40+i*9)%32)|0,X=x+66+Math.sin(t/220+i*2)*6|0;R(c,'#fff',X,Y-1,1,3);R(c,'#fff',X-1,Y,3,1)}
 cleaner(x+26,B+2,t,on);}},
{k:'pets',n:"From the Pet's Perspective",w:76,top:66,h:'project-pets.html',c:'#dfeab9',
en:"A proposal for a vet clinic planned around how animals experience a visit. Cats and dogs split at the door, and every pet waits right beside its owner.",zh:'按动物看病时的感受来安排的宠物医院方案。猫和狗进门就分开走，等候时每只宠物都挨着主人。',tags:[['Animal-Centered Design','动物中心设计'],['Service Design','服务设计']],
paint(g,x){shadow(g,x,B,80);V(g,x,B-38,76,39,'#edf0cb','#fdfde8','#c8cf9a');R(g,'#c8cf9a',x+1,B-34,74,2);for(let i=0;i<12;i++)R(g,'#dbe0b0',x+2+i*6,B-12,1,11);R(g,'#dbe0b0',x+1,B-13,74,1);
 glass(g,x+4,B-31,26,18,'#7fa556','#a9c87c');glass(g,x+46,B-31,26,18,'#7fa556','#a9c87c');R(g,K,x+17,B-31,1,18);R(g,K,x+59,B-31,1,18);R(g,'#fffdf0',x+3,B-13,28,2);R(g,'#fffdf0',x+45,B-13,28,2);R(g,'#b6bd86',x+3,B-11,28,1);R(g,'#b6bd86',x+45,B-11,28,1);
 glass(g,x+31,B-28,14,29,'#c3dca0','#e8f4cf');R(g,K,x+38,B-28,1,28);R(g,'#ffe08a',x+36,B-14,1,4);R(g,'#ffe08a',x+40,B-14,1,4);O(g,'#e9dfc8',x+27,B-2,22,4);
 for(let i=0;i<7;i++){R(g,i%2?'#fff':'#d9574a',x+28+i*3,B-32,3,4);R(g,i%2?'#dcdccb':'#a93f35',x+28+i*3,B-28,3,1)}R(g,K,x+27,B-33,22,1);R(g,K,x+27,B-33,1,5);R(g,K,x+49,B-33,1,5);
 V(g,x-4,B-44,84,7,'#fbfaea','#fff','#cfcfb2');R(g,'#dcdcc0',x-3,B-40,80,2);R(g,K,x+33,B-46,2,3);R(g,K,x+42,B-46,2,3);V(g,x+28,B-62,21,17,'#fffdf5','#fff','#dedccb');R(g,'#d9574a',x+35,B-53,7,5);R(g,'#d9574a',x+36,B-54,5,1);[[31,-56],[35,-59],[39,-59],[43,-56]].forEach(([a,b])=>{R(g,'#d9574a',x+a,B+b,3,3)});R(g,'#ef8578',x+35,B-53,2,1);
 [[6,0],[52,1]].forEach(([a,k])=>{O(g,'#b06a45',x+a,B-5,18,6);R(g,'#d08c60',x+a+1,B-4,16,1);for(let i=0;i<8;i++){const h=3+rnd(i,k)*3|0;R(g,i%2?'#5d9f58':'#86bf68',x+a+1+i*2,B-5-h,2,h);if(i%3===1)R(g,['#fff','#f4a6b7'][k],x+a+1+i*2,B-6-h,2,2)}});},
live(x,t,on,puffs){const j=on?Math.abs(Math.sin(t/150))*6:Math.max(0,Math.sin(t/1700))*2,j2=on?Math.abs(Math.sin(t/150+1.4))*6:Math.max(0,Math.sin(t/1900+2))*2;
 [[5,24],[47,24]].forEach(([a,w],i)=>{c.save();c.beginPath();c.rect(x+a,B-30,w,16);c.clip();i?headDog(x+54,B-22-j2|0,'#f8f4ea','#4a4546','#d6cfc0'):headDog(x+12,B-22-j|0,'#c98f5a','#7c5230','#a56f40');c.restore()});
 {const X=x+57,Y=B-44,w=Math.sin(t/(on?160:700));R(c,K,X,Y-6,15,6);R(c,'#4a4546',X+1,Y-5,13,4);R(c,'#6a6263',X+2,Y-5,9,1);R(c,K,X-3,Y-9,8,8);R(c,'#4a4546',X-2,Y-7,6,5);R(c,K,X-3,Y-11,2,3);R(c,K,X+3,Y-11,2,3);if(on){R(c,'#f9d34c',X-1,Y-6,1,2);R(c,'#f9d34c',X+2,Y-6,1,2)}else{R(c,'#a89c9a',X-1,Y-5,1,1);R(c,'#a89c9a',X+2,Y-5,1,1)}R(c,K,X+14,Y-4+(w>0?0:1),4,2);R(c,K,X+17,Y-7+(w>0?0:3),2,4)}
 if(on)for(let i=0;i<4;i++){const Y=B-50-((t/50+i*13)%36)|0,X=x+6+i*20+Math.sin(t/300+i)*2|0;R(c,K,X-1,Y-1,7,4);R(c,K,X,Y+2,5,2);R(c,K,X+1,Y+4,3,1);R(c,'#e8604f',X,Y,2,2);R(c,'#e8604f',X+3,Y,2,2);R(c,'#e8604f',X,Y+1,5,2);R(c,'#e8604f',X+1,Y+3,3,1);R(c,'#ffc4ba',X,Y,1,1)}}},
{k:'clean',n:"He Said It's Clean",w:54,top:82,h:'project-four.html',c:'#ffc9ba',
en:"A serious game about cleaning you can't stop. Each wash calms you, so the need keeps growing. I built the game on that loop, and staying in it doesn't count as losing.",zh:'关于“停不下清洁”的严肃游戏。调研里我发现，每洗一次都管用，所以才越来越停不下来。我把这个循环做成玩法，留在里面也不算输。',tags:[['Serious Game','严肃游戏'],['Behavioral Research','行为研究']],
paint(g,x){shadow(g,x,B,58);V(g,x,B-48,54,49,'#ee957e','#ffc1ae','#c96d5a');for(let r=0;r<11;r++)for(let k=0;k<7;k++){const X=x+2+k*8+(r%2)*4,Y=B-44+r*4;if(X<x+46&&rnd(r,k+4)>.35)R(g,rnd(k,r)>.5?'#e3836c':'#f8ab97',X,Y,6,2)}R(g,'#b45b4a',x+1,B-46,52,2);
 R(g,K,x+39,B-76,10,16);V(g,x+39,B-76,10,16,'#d47c68','#f3a893','#a9503f');O(g,'#f6ead8',x+37,B-78,14,4);
 for(let r=0;r<7;r++){const X=x-5+r*3,w=64-r*6,Y=B-50-r*3;R(g,K,X,Y,w,5);for(let k=0;k<w-2;k++)R(g,(k+(r%2)*2)%4===3?'#7f3329':r<2?'#b24c3e':'#c75e4d',X+1+k,Y+1,1,3);R(g,'#e08873',X+1,Y+1,Math.max(0,w*.45),1)}R(g,K,x+14,B-69,26,1);
 V(g,x+5,B-28,15,29,'#9dd8c0','#d3f3e5','#68ab92');R(g,'#68ab92',x+8,B-25,9,9);R(g,'#fff2bf',x+9,B-24,7,7);R(g,K,x+12,B-24,1,7);R(g,'#68ab92',x+8,B-12,8,1);R(g,'#ffe08a',x+16,B-14,2,2);R(g,'#8a5a46',x+3,B,19,1);
 O(g,'#fffdf5',x+23,B-41,28,27);R(g,'#8fd0bd',x+25,B-39,24,23);R(g,'#a9dfce',x+25,B-39,10,23);O(g,'#b06a45',x+22,B-15,30,6);R(g,'#d08c60',x+23,B-14,28,1);
 for(let i=0;i<13;i++){const X=x+24+i*2;R(g,i%2?'#3f7f4c':'#86bf68',X,B-18-(i%3),2,4+(i%3));if(i%3===0)R(g,i%2?'#fff':'#f9d34c',X,B-19-(i%2),2,2)}
 for(let i=0;i<26;i++){const X=x+49+rnd(i,2)*7-(i/6),Y=B-2-i*1.8;R(g,'#3f7f4c',X,Y,3,3);R(g,i%2?'#86bf68':'#5d9f58',X,Y,2,1)}},
live(x,t,on,puffs){const fx=x+31,sw=Math.round(Math.sin(t/(on?110:520))*7);c.save();c.beginPath();c.rect(x+25,B-39,24,19);c.clip();R(c,K,fx-1,B-24,13,10);R(c,'#cfe8c4',fx,B-23,11,8);R(c,'#a9cba0',fx+8,B-23,3,8);R(c,K,fx-1,B-34,13,12);R(c,'#f7c9ae',fx,B-32,11,9);R(c,'#e2a58a',fx+9,B-32,2,9);R(c,K,fx-2,B-38,15,7);R(c,'#f58fa2',fx-1,B-37,13,5);R(c,'#ffc4cf',fx,B-37,7,1);R(c,'#d96e86',fx+9,B-35,3,3);R(c,'#fff',fx+2,B-30,2,2);R(c,'#fff',fx+7,B-30,2,2);R(c,K,fx+3,B-30,1,2);R(c,K,fx+7,B-30,1,2);R(c,'#a97b8a',fx+2,B-28,2,1);R(c,'#a97b8a',fx+7,B-28,2,1);R(c,'#b06a5a',fx+4,B-25,3,1);R(c,'#b06a5a',fx+3,B-24,1,1);R(c,'#b06a5a',fx+7,B-24,1,1);
 R(c,K,fx+1+sw,B-27,9,7);R(c,'#fffdf5',fx+2+sw,B-26,7,5);R(c,'#cfdcd8',fx+4+sw,B-24,4,1);c.restore();
 for(let i=0;i<(on?9:3);i++){const a=(t/46+i*17)%60,X=x+44+Math.sin(t/260+i*2)*5+(i%3)*3|0,Y=B-80-a|0,s=i%3;if(calm)break;c.globalAlpha=Math.min(1,(60-a)/20);if(s){R(c,'#fff',X,Y-s,s+1,1);R(c,'#fff',X,Y+s+1,s+1,1);R(c,'#fff',X-s,Y,1,s+1);R(c,'#fff',X+s+1,Y,1,s+1);R(c,'#fff',X,Y,1,1)}else R(c,'#fff',X,Y,2,2);c.globalAlpha=1}
 if(on)for(let i=0;i<5;i++){const u=(t/260|0)+i*3,X=x+26+rnd(u)*20|0,Y=B-37+rnd(u,2)*15|0;R(c,'#fff',X,Y-1,1,3);R(c,'#fff',X-1,Y,3,1)}}}];
// what stands between two houses, in turn: [width, painter(g, right edge of the house before)]
const GAPS=[[40,(g,e)=>{tree(g,e+20,B);tree(g,e+31,B-1,PINK);{const X=e+13,Y=B+2;R(g,K,X,Y-9,20,3);R(g,'#b58458',X+1,Y-8,18,1);R(g,K,X,Y-15,20,4);R(g,'#b58458',X+1,Y-14,18,2);[2,16].forEach(a=>R(g,K,X+a,Y-6,2,6))}}],
[50,(g,e)=>{tree(g,e+12,B);tree(g,e+36,B,OLIVE);lamp(g,e+24,B+1);bush(g,e+2,B+2)}],
[52,(g,e)=>{tree(g,e+14,B);tree(g,e+38,B-1,PINK);lamp(g,e+26,B+1);bush(g,e+6,B+2)}]];
const BIKE=(g,e)=>{const X=e+1,Y=B+3;[0,13].forEach(a=>{for(let i=0;i<20;i++){const t=i/20*6.283;R(g,K,X+a+4+Math.cos(t)*4.4,Y-5+Math.sin(t)*4.4,1,1)}});for(let i=0;i<8;i++){R(g,'#4d8a99',X+4+i*.6,Y-5-i,1,1);R(g,'#4d8a99',X+9+i*.9,Y-5-i,1,1)}R(g,'#4d8a99',X+8,Y-12,8,1);R(g,K,X+6,Y-14,5,1);R(g,K,X+15,Y-15,1,4);R(g,K,X+15,Y-15,3,1);R(g,'#4d8a99',X+4,Y-5,6,1)};
const MAILBOX=(g,e)=>{const X=e+5,Y=B+2;R(g,K,X+2,Y-10,3,10);O(g,'#d8412f',X-1,Y-18,10,9);R(g,'#f08a7c',X,Y-17,8,1);R(g,K,X+1,Y-14,5,1)};
let LEN=18;P.forEach((p,i)=>{p.x=LEN;LEN+=p.w+(i<P.length-1?GAPS[i%3][0]:22)});
// bicycle and mailbox stand in front of the hedges, on the same layer as the houses
function last4(g,ox){P.forEach((p,i)=>{if(i<P.length-1&&i%3===2)BIKE(g,ox+p.x+p.w)});const z=P[P.length-1];MAILBOX(g,ox+z.x+z.w)}
function backdrop(g,ww,vh,ox){
 const ridge=(h,a,f,col,top,st)=>{for(let x=0;x<ww;x++){const y=B-h-Math.round(a*Math.sin(x/f+h)+a*.5*Math.sin(x/(f*.37)+h*2));R(g,col,x,y,1,vh-y);R(g,top,x,y,1,2);if(st&&rnd(x,h)>.86){const d=rnd(x,3)*30|0;R(g,top,x,y+5+d,2,1)}}};
 ridge(56,13,58,'#c3e0d6','#d6ebe0',0);ridge(36,10,41,'#a9d3b4','#c0e0bf',1);ridge(18,7,29,'#8fc48c','#aad69b',1);
 for(let i=0;i<ww/11;i++){const x=i*11+rnd(i)*8|0,y=B-15-Math.round(7*Math.sin(x/29+18)+3.5*Math.sin(x/(29*.37)+36));disc(g,'#6fab74',x,y-1,3+rnd(i,2)*2|0);R(g,'#9accA0',x-2,y-4,2,1)}
 R(g,'#84bd69',0,B-4,ww,vh);R(g,'#a6d184',0,B-4,ww,1);
 for(let i=0;i<ww/5;i++)tuft(g,rnd(i,5)*ww,B+1+rnd(i,6)*3);
 // pavement: kerb, pebbles, worn light strip
 R(g,K,0,B+5,ww,1);R(g,'#fff6dc',0,B+6,ww,2);R(g,'#c9b27c',0,B+8,ww,1);R(g,'#eddcb2',0,B+9,ww,F-B-1);R(g,'#f5e8c6',0,B+14,ww,7);
 for(let i=0;i<ww/3.2;i++){const x=rnd(i,1)*ww|0,y=B+10+rnd(i,2)*(F-B-5)|0,w=2+rnd(i,3)*4|0;R(g,'#d8c38e',x,y,w,1);if(i%3===0){R(g,'#fdf5df',x,y-1,w-1,1)}}
 for(let x=7;x<ww;x+=23)R(g,'#c9b27c',x,B+6,1,2);
 R(g,'#c9b27c',0,F+5,ww,2);R(g,K,0,F+7,ww,1);
 // white fence between the houses
 for(let x=2;x<ww;x+=6){R(g,'#b9c9bd',x+1,B-12,3,11);R(g,'#fbfdf6',x,B-13,3,12);R(g,'#fbfdf6',x+1,B-14,1,1)}R(g,'#fbfdf6',0,B-10,ww,1);R(g,'#b9c9bd',0,B-9,ww,1);R(g,'#fbfdf6',0,B-5,ww,1);
 tree(g,ox+6,B);P.forEach((p,i)=>{if(i<P.length-1)GAPS[i%3][1](g,ox+p.x+p.w)});tree(g,ox+LEN-8,B,OLIVE);for(let k=1;k<6;k++){tree(g,ox-k*26+2,B-k%2,k%2?OLIVE:GREEN);tree(g,ox+LEN-4+k*26,B-k%2,k%2?GREEN:OLIVE)}
 lamp(g,ox-12,B+1);bush(g,ox+LEN-10,B+2);bush(g,ox+4,B+2)}
const clouds=[0,1].map(n=>{const k=document.createElement('canvas');k.width=64;k.height=28;const q=k.getContext('2d'),p=n?[[14,17,6],[25,13,9],[38,15,8],[49,18,5]]:[[10,18,5],[20,14,8],[31,17,6]];p.forEach(([a,b,r])=>disc(q,'#e3e5e5',a,b+1,r));p.forEach(([a,b,r])=>disc(q,'#f0f1f1',a-1,b-1,r-1));q.clearRect(0,22,64,8);return k});
const ME={h:["Hi, I'm Nevena, a product and interaction designer.",'你好，我是 Nevena，<br>产品设计师 / 交互设计师。'],
p:["I design websites, devices, spaces and games, and I like building them myself. Now a grad student at the University of Washington in Seattle. I live with two Devon Rex cats, Jiji and Mumu. The French bulldog on this street is drawn from my dog, Meme.",'我做网站、硬件、空间，也做游戏，喜欢自己动手做出来。现在在西雅图的华盛顿大学读研。家里有两只德文猫，Jiji 和 Mumu。街上这只法斗，画的是我的狗 Meme。'],
throw:['Throw it for Meme','把球扔给 Meme'],onward:['Next on the street','沿着街继续逛'],go:['Open','打开'],ask:['Ask Meme','问问 Meme']};

function street(box){
const HERE=P.findIndex(p=>p.k===box.dataset.here),END=HERE>=0,NEXT=(HERE+1)%P.length;
const $=s=>box.querySelector(s),cv=$('canvas'),mc=cv.getContext('2d'),puffs=[],dust=[];
let pan=null,free=false,camV=0,seen=!END,shown=false,led=false,onMeme=false,W,H,U,vw,vh,ww,ox,cam=0,at=-1,last,bg,fg,front,fx2,touched=false,zh=false,hover=-1,stay=-1,next=0;
const spr=new Image();spr.src='images/meme-sprites.png?v=15';
const A=x=>x-Math.round(cam);
// Meme and the ball, in world pixels
let m={x:0,r:true,go:null,sp:95},b={x:0,y:0,vx:0,vy:0,held:false},chase=false,goal=-1,idle=0;
const mid=p=>ox+p.x+p.w/2;
const near=x=>{let n=0;P.forEach((p,i)=>{if(Math.abs(mid(p)-x)<Math.abs(mid(P[n])-x))n=i});return n};
const active=()=>hover>=0?hover:stay,lit=P.map(()=>({r:0,x:0,y:0}));
const open=(i,x,y)=>{stay=i;if(i>=0)from(i,x,y)};const from=(i,x,y)=>{if(lit[i].r<4){lit[i].x=x;lit[i].y=y}};
const clampCam=x=>Math.max(0,Math.min(ww-vw,x));
const sendTo=i=>{free=false;goal=i;chase=false;m.go=mid(P[i]);idle=0};
const thrown=()=>{free=false;chase=true;goal=-1;idle=0;stay=-1};
// clouds stay below the longest introduction shown so far
let textEnd=0;const measure=()=>{const e=$('.t');textEnd=Math.max(textEnd,e.offsetTop+e.offsetHeight)};
function size(){textEnd=0;measure();W=box.clientWidth;H=box.clientHeight;U=W<700?2:Math.max(2,Math.round(W/470*2)/2);vw=Math.ceil(W/U);vh=Math.ceil(H/U);ww=Math.max(vw,LEN);const o0=ox;ox=Math.floor((ww-LEN)/2);F=vh-Math.ceil((W<700?104:112)/U);B=F-22;
 const mk=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e};cv.width=vw;cv.height=vh;cv.style.width=vw*U+'px';cv.style.height=vh*U+'px';bg=mk(ww,vh);fg=mk(ww,vh);front=mk(vw,vh);fx2=front.getContext('2d',{willReadFrequently:true});backdrop(bg.getContext('2d'),ww,vh,ox);P.forEach(p=>p.paint(fg.getContext('2d'),ox+p.x));last4(fg.getContext('2d'),ox);
 const g=bg.getContext('2d'),d=g.getImageData(0,0,ww,vh);tint(d.data,ww,vh,1);g.putImageData(d,0,0);g.fillStyle='#f7f7f7';g.fillRect(0,F+8,ww,vh);
 if(o0===undefined){m.x=END?mid(P[HERE]):ox+(W<700?74:118);b.x=m.x+34;cam=Math.max(0,Math.min(ww-vw,m.x+18-vw/2))}else{m.x+=ox-o0;b.x+=ox-o0;if(goal>=0)m.go=mid(P[goal])}b.y=F}
// resting tones: ink, warm greys, paper. A house takes its own colour only inside its lit circle.
const TONE=Array.from({length:256},(_,l)=>Math.round(34+(247-34)*Math.pow(Math.max(0,l-34)/221,.62))),BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function tint(a,w,h,back){const top=Math.max(0,B-100),off=Math.round(cam);for(let y=top;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!a[i+3])continue;const l=a[i]*.3+a[i+1]*.59+a[i+2]*.11|0;
  if(!back){const X=x+off;let on=false;for(let k=0;k<P.length;k++){const q=lit[k];if(q.r>0&&X>ox+P[k].x-14&&X<ox+P[k].x+P[k].w+16){const dx=X-q.x,dy=y-q.y;if(Math.sqrt(dx*dx+dy*dy)+BAYER[(y&3)*4+(X&3)]*1.1<q.r)on=true}}if(on){a[i]+=(l-a[i])*.1;a[i+1]+=(l-a[i+1])*.1;a[i+2]+=(l-a[i+2])*.1;continue}}
  let v=TONE[l];if(back&&l>40)v=Math.round(v+(247-v)*.42);a[i]=v;a[i+1]=v;a[i+2]=v+(v<240?1:0)}}
function step(t){requestAnimationFrame(step);const dt=Math.min(40,t-(last||t))/1000;last=t;if(!seen)return;
 if(!b.held){b.vy+=520*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>F){b.y=F;b.vy=Math.abs(b.vy)>34?-b.vy*.55:0}if(b.y===F)b.vx*=Math.pow(.07,dt);if(Math.abs(b.vx)<4)b.vx=0;if(b.x<6||b.x>ww-6){b.x=Math.max(6,Math.min(ww-6,b.x));b.vx*=-.6}}
 if(chase)m.go=b.x+(m.r?-14:14);
 let run=false;if(m.go!==null){const d=m.go-m.x,s=m.sp*dt*(chase?1.25:1);if(Math.abs(d)>1.5){m.r=d>0;m.x+=Math.sign(d)*Math.min(Math.abs(d),s);run=true;if(!calm&&Math.random()<.22)dust.push({x:m.x+(m.r?-13:13),v:(m.r?-.3:.3),a:0})}else if(chase?(Math.abs(b.vx)<60&&b.y===F):true){if(chase)b.vx=0;const i=chase?near(b.x):goal;chase=false;m.go=null;goal=i;if(hover<0&&(!touched||i>=0))open(i,m.x,F-20)}}
 if(END){if(!led&&shown){led=true;if(!touched)sendTo(NEXT)}}
 else if(!run&&m.go===null&&!b.held&&!touched&&!calm){idle+=dt;if(idle>(stay<0?3.2:5)){stay=-1;sendTo(next);next=(next+1)%P.length}}
 const on=active();lit.forEach((q,i)=>{if(on===i)q.r=calm?200:Math.min(200,q.r+dt*(70+q.r*1.5));else q.r=calm?0:Math.max(0,q.r-dt*(60+q.r*3))});at=on;
 const look=b.held||chase?(m.x+b.x)/2:(at>=0?(m.x+mid(P[at]))/2:m.x+18),want=Math.max(0,Math.min(ww-vw,look-vw/2));if(!free){cam+=(want-cam)*Math.min(1,dt*4);if(Math.abs(want-cam)<.4)cam=want}else if(!pan){if(Math.abs(camV)>8&&!calm){const n=clampCam(cam+camV*dt);if(n!==cam+camV*dt)camV=0;cam=n;camV*=Math.pow(.03,dt)}else if(settle){settle=false;camV=0;const e0=cam<2?0:cam>ww-vw-2?P.length-1:near(cam+vw/2);open(e0,mid(P[e0]),B-20);if(!chase){sendTo(e0);free=true}}}
 mc.clearRect(0,0,vw,vh);mc.imageSmoothingEnabled=false;const T=calm?0:t;for(let i=0;i<(W>=700&&H<720?0:4);i++){const s=ww+90,X=((i*141+T/(420+i*60))%s)-64-cam*.35|0;mc.drawImage(clouds[i%2],X,Math.max(B-(W<700?112:128)+(i*17)%34,textEnd/U+4)|0)}
 mc.drawImage(bg,-Math.round(cam),0);c=fx2;c.clearRect(0,0,vw,vh);c.drawImage(fg,-Math.round(cam),0);P.forEach((p,i)=>p.live(A(ox+p.x),T,at===i,puffs));
 for(let i=dust.length;i--;){const d=dust[i];d.a+=.05;if(d.a>=1){dust.splice(i,1);continue}d.x+=d.v;const s=1+(1-d.a)*2|0;disc(c,'#fff8e4',A(d.x)|0,F-2-d.a*5|0,s)}
 const I=c.getImageData(0,0,vw,vh);tint(I.data,vw,vh,0);c.putImageData(I,0,0);c=mc;c.drawImage(front,0,0);
 caps.forEach((e,i)=>{e.style.transform=`translate(${(mid(P[i])-cam)*U}px,${(F+8)*U+12}px)`});
 tags.forEach(g=>{const p=P[g.i];g.e.classList.toggle('on',on===g.i);const w=g.w||(g.w=g.e.offsetWidth),x=(mid(p)-cam)*U+(g.k?1:-1)*(W<700?22:34)-w/2;g.e.style.transform=`translate(${Math.max(10,Math.min(W-w-10,x))}px,${(B-p.top)*U-(g.k?40:78)}px)`});
 const hn=$('.hint'),askMe=onMeme&&!run&&!b.held,tip=askMe||!END&&!(touched||b.vx||run);if(tip&&hn.dataset.m!==(askMe?'ask':'throw')){hn.dataset.m=askMe?'ask':'throw';words()}hn.style.opacity=tip?1:0;if(tip)hn.style.transform=askMe?`translate(${(m.x+18-cam)*U}px,${(F-20)*U}px)`:`translate(${(b.x-cam)*U+20}px,${F*U-29}px)`;
 // the introduction follows the visitor's own choice, never Meme's idle walks
 const want2=on>=0&&(touched||END&&on!==HERE)?on:-1;if(want2!==told){told=want2;clearTimeout(tt);tt=setTimeout(()=>{const p=$('.t p');p.classList.add('out');tt=setTimeout(()=>{words();p.classList.remove('out')},140)},90)}
 const fr=run?4+(t/85|0)%3:b.held?11+(t/200|0)%2:at>=0?[11,12,11,12,9,9,10,9][(t/260|0)%8]:[9,9,9,10,9,11,12,11][(t/300|0)%8];
 const dx=A(Math.round(m.x))-19,dy=F-34;R(c,'#d9dada',dx+8,F-1,23,2);c.save();if(m.r){c.translate(dx+38,dy);c.scale(-1,1);c.drawImage(spr,fr*38,0,38,34,0,0,38,34)}else c.drawImage(spr,fr*38,0,38,34,dx,dy,38,34);c.restore();
 if(END)return;
 const X=A(Math.round(b.x))-5,Y=Math.round(b.y)-10;if(b.y===F)R(c,'#d9dada',X+1,F-1,9,2);R(c,K,X+2,Y,6,10);R(c,K,X,Y+2,10,6);R(c,K,X+1,Y+1,8,8);R(c,'#e2412e',X+2,Y+1,6,8);R(c,'#e2412e',X+1,Y+2,8,6);R(c,'#ffb3a6',X+3,Y+2,2,2);
 if(!touched&&at<0&&!b.held&&(t/420|0)%2){R(c,K,X+4,Y-9,2,5);R(c,K,X+3,Y-6,4,1);R(c,K,X+4,Y-5,2,1)}}
let h=[],off,moved,settle=false;const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/U+cam,y:(e.clientY-r.top)/U,t:e.timeStamp}};
const onBall=p=>!END&&Math.hypot(p.x-b.x,p.y-(b.y-5))<14,which=p=>p.y<B+8?P.findIndex(a=>p.x>ox+a.x-3&&p.x<ox+a.x+a.w+3&&p.y>B-a.top):-1;
cv.addEventListener('touchstart',e=>{const z=e.touches[0];if(onBall(pt({clientX:z.clientX,clientY:z.clientY})))e.preventDefault()},{passive:false});
const meme=p=>!onBall(p)&&Math.abs(p.x-m.x)<15&&p.y>F-33&&p.y<F+2;
const touch=()=>matchMedia('(hover:none)').matches;
cv.onpointerdown=e=>{const p=pt(e);moved=0;if(!onBall(p)&&ww>vw){pan={x:e.clientX,cam,on:false,h:[{x:e.clientX,t:e.timeStamp}]};camV=0;return}touched=true;if(onBall(p)){free=false;cv.setPointerCapture(e.pointerId);b.held=true;b.vx=b.vy=0;h=[p];moved=0;off={x:p.x-b.x,y:p.y-b.y};chase=false;m.go=null;stay=-1;hover=-1}};
cv.onclick=e=>{if(moved){moved=0;return}touched=true;if(meme(pt(e))){document.querySelector('.ask-launcher')?.click();return}const i=which(pt(e));if(i<0)return;if(e.pointerType==='touch'||touch()){if(stay===i)location.href=P[i].h;else{const p=pt(e);open(i,p.x,p.y);sendTo(i)}}else location.href=P[i].h};
cv.onpointerleave=e=>{if(e.pointerType!=='touch'){hover=-1;onMeme=false;stay=-1;if(!chase)goal=-1}};
cv.onpointermove=e=>{if(pan){const dx=e.clientX-pan.x;if(!pan.on&&Math.abs(dx)>6){pan.on=free=touched=true;stay=hover=-1;goal=-1;if(!chase)m.go=null;try{cv.setPointerCapture(e.pointerId)}catch(_){}}if(pan.on){moved=9;cv.style.cursor='grabbing';cam=clampCam(pan.cam-dx/U);pan.h.push({x:e.clientX,t:e.timeStamp});pan.h=pan.h.filter(z=>e.timeStamp-z.t<100);return}if(e.pointerType==='touch')return}const p=pt(e);if(!b.held){const i=which(p),on=onBall(p);cv.style.cursor=on?'grab':i>=0?'pointer':'';if(e.pointerType!=='touch'&&!on&&i!==hover){hover=i;if(i>=0){touched=true;stay=-1;from(i,p.x,p.y);if(!chase)sendTo(i)}else{if(!chase)goal=-1;stay=-1}}onMeme=meme(p);if(onMeme)cv.style.cursor='pointer';return}cv.style.cursor='grabbing';h.push(p);h=h.filter(z=>p.t-z.t<110);moved+=Math.hypot(p.x-off.x-b.x,p.y-off.y-b.y);b.x=Math.max(6,Math.min(ww-6,p.x-off.x));b.y=Math.min(F,p.y-off.y);m.r=b.x>m.x};
cv.onpointerup=cv.onpointercancel=e=>{if(pan){if(pan.on){const a=pan.h[0],z=pan.h[pan.h.length-1];camV=z.t>a.t?-(z.x-a.x)/U/(z.t-a.t)*1000:0;camV=Math.max(-500,Math.min(500,camV));settle=true;cv.style.cursor=''}pan=null}if(!b.held)return;b.held=false;cv.style.cursor='';const a=h[0],z=h[h.length-1],d=Math.max(16,z.t-a.t)/1000;let vx=(z.x-a.x)/d,vy=(z.y-a.y)/d;if(moved<2){moved=3;const i=near(b.x),n=(i+1)%P.length,dx=mid(P[n])-b.x;vx=dx*1.05;vy=-210}b.vx=Math.max(-340,Math.min(340,vx));b.vy=Math.max(-330,vy);thrown()};
P.forEach((p,i)=>{const a=document.createElement('a');a.href=p.h;a.textContent=p.n;a.onfocus=()=>{if(!a.matches(':focus-visible'))return;touched=true;open(i,mid(p),B-30);sendTo(i)};$('.keys').append(a)});
const caps=P.map(p=>{const e=document.createElement('div');e.className='cap';e.textContent=p.n;box.append(e);return e});
let told=-1,tt;const tags=P.flatMap((p,i)=>p.tags.map((_,k)=>{const e=document.createElement('div');e.className='tag';e.style.cssText=`--c:${p.c};--d:${k*110}ms`;e.append(document.createElement('span'));box.append(e);return{e,i,k}}));
function words(){const z=zh?1:0,p=$('.t p'),show=told<0&&END?NEXT:told;$(END?'h2':'h1').innerHTML=(END?ME.onward:ME.h)[z];p.textContent='';if(END){const g=$('.go');g.href=P[show].h;g.textContent=ME.go[z]+' '+P[show].n}
 if(show>=0){const s=document.createElement('strong');s.textContent=P[show].n;p.append(s,zh?P[show].zh:P[show].en)}else p.textContent=ME.p[z];
 tags.forEach(g=>{g.e.firstChild.textContent=P[g.i].tags[g.k][z];g.w=0});measure();const h=$('.hint');h.textContent=ME[h.dataset.m||'throw'][z]}
const lang=()=>{zh=document.body.dataset.language==='zh';words()};new MutationObserver(lang).observe(document.body,{attributes:true,attributeFilter:['data-language']});lang();
new IntersectionObserver(([e])=>{seen=e.isIntersecting}).observe(box);new IntersectionObserver(([e])=>document.body.classList.toggle('on-street',shown=e.intersectionRatio>.35),{threshold:[0,.35,.5]}).observe(box);
size();addEventListener('resize',size);requestAnimationFrame(step);
}

document.querySelectorAll('.street').forEach(street);
})();
