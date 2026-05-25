const cv=document.getElementById("gameCanvas"),cx=cv.getContext("2d");
let st="click-to-unlock",gm=1,tot=0,sp=0;const ts=1000,ms=100,sr=0.02,gr=0.025;
let au=null,bgMusic=null,gitoMusic=null,menuMusic=null,peNode=null,peGain=null;
let gtTimer=4000,gtMode="idle",gtCount=5,flT=0,snackTimer=600,dönerTimer=6000;
let inputNames=["Janitor 1","Janitor 2","Janitor 3","Janitor 4"],activeField=0,playerNames="";
let highscores = JSON.parse(localStorage.getItem("beer_janitor_scores")) || [];

function saveScore(n, s) {
    highscores.push({ names: n, score: s, date: new Date().toLocaleDateString() });
    highscores.sort((a,b) => b.score - a.score); highscores = highscores.slice(0, 5);
    localStorage.setItem("beer_janitor_scores", JSON.stringify(highscores));
}
function initAu(){try{if(!au)au=new(window.AudioContext||window.webkitAudioContext)();if(au.state==="suspended")au.resume();if(st==="click-to-unlock"){st="menu";startMenuMusic();}}catch(e){}}
function snd(t){try{if(!au||au.state==="suspended")return;let n=au.currentTime,o=au.createOscillator(),g=au.createGain();if(t==='drink'){o.type="sine";o.frequency.setValueAtTime(200,n);o.frequency.exponentialRampToValueAtTime(300,n+0.15);g.gain.setValueAtTime(0.1,n);}if(t==='spill'){o.type="triangle";o.frequency.setValueAtTime(800,n);o.frequency.exponentialRampToValueAtTime(100,n+0.2);g.gain.setValueAtTime(0.1,n);}if(t==='burp'){o.type="sawtooth";o.frequency.setValueAtTime(90,n);o.frequency.linearRampToValueAtTime(50,n+0.3);g.gain.setValueAtTime(0.15,n);}o.connect(g);g.connect(au.destination);o.start(n);o.stop(n+0.3);}catch(e){}}
function startPeeSound(){try{if(!au||au.state==="suspended")return;if(!peNode){let bS=au.sampleRate*2,buf=au.createBuffer(1,bS,au.sampleRate),d=buf.getChannelData(0);for(let i=0;i<bS;i++)d[i]=Math.random()*2-1;peNode=au.createBufferSource();peNode.buffer=buf;peNode.loop=true;let f=au.createBiquadFilter();f.type="bandpass";f.frequency.value=600;f.Q.value=4;peGain=au.createGain();peGain.gain.setValueAtTime(0,au.currentTime);peNode.connect(f);f.connect(peGain);peGain.connect(au.destination);peNode.start();}if(peGain)peGain.gain.linearRampToValueAtTime(0.05,au.currentTime+0.1);}catch(e){}}
function stopPeeSound(){if(peGain&&au){try{peGain.gain.linearRampToValueAtTime(0,au.currentTime+0.1);}catch(e){}}}
function startMenuMusic(){if(!menuMusic&&(st==="menu"||st==="name-input"||st==="rules")){menuMusic=new Audio("backgroundmenu.mp3");menuMusic.loop=true;menuMusic.volume=0.4;menuMusic.play().catch(e=>{});}}
function startMusic(){if(menuMusic){menuMusic.pause();menuMusic=null;}if(!bgMusic){bgMusic=new Audio("background.mp3");bgMusic.loop=true;bgMusic.volume=0.4;}if(!gitoMusic){gitoMusic=new Audio("backgroundgito.mp3");gitoMusic.loop=true;gitoMusic.volume=0.45;}switchTrack("normal");}
function switchTrack(t){try{if(t==="gito"&&gitoMusic&&bgMusic){bgMusic.pause();gitoMusic.play().catch(e=>{});}if(t==="normal"&&bgMusic&&gitoMusic){gitoMusic.pause();bgMusic.play().catch(e=>{});}}catch(e){}}
class P{constructor(x,y,c,ct){this.sx=x;this.sy=y;this.c=c;this.ct=ct;this.reset();}reset(){this.x=this.sx;this.y=this.sy;this.vx=0;this.vy=0;this.sc=0;this.th=100;this.bl=0;this.dt=0;this.id=false;this.r=22;this.wa=Math.random()*Math.PI*2;this.dat=0;}}
const p1=new P(200,500,"#3399ff",{u:"KeyW",d:"KeyS",l:"KeyA",r:"KeyD",a:"KeyQ"});
const p2=new P(330,500,"#00ffcc",{u:"KeyT",d:"KeyG",l:"KeyF",r:"KeyH",a:"KeyR"});
const p3=new P(460,500,"#ff00ff",{u:"KeyI",d:"KeyK",l:"KeyJ",r:"KeyL",a:"KeyU"});
const p4=new P(600,500,"#ffff00",{u:"BracketLeft",d:"Quote",l:"Semicolon",r:"Backslash",a:"KeyP"});
let ap=[p1],beers=[],pud=[],snacks=[];const keys={};

window.addEventListener("keydown",e=>{initAu();if(st==="playing"){keys[e.code]=true;return;}if(st==="name-input"){if(e.key==="Enter"){if(activeField<gm-1){activeField++;}else{let nA=[];for(let i=0;i<gm;i++)nA.push(inputNames[i]);playerNames=nA.join(" & ")+(gm>1?" (Team)":"");startMusic();start();}}else if(e.key==="Backspace"){inputNames[activeField]=inputNames[activeField].slice(0,-1);}else if(e.key.length===1){if(inputNames[activeField].startsWith("Janitor"))inputNames[activeField]="";inputNames[activeField]+=e.key;}}});
window.addEventListener("keyup",e=>{if(st==="playing")keys[e.code]=false;});
cv.addEventListener("click",e=>{initAu();const r=cv.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top;if(st==="menu"){if(cx>=300&&cx<=500&&cy>=100&&cy<=135)gm=1;if(cx>=300&&cx<=500&&cy>=145&&cy<=180)gm=2;if(cx>=300&&cx<=500&&cy>=190&&cy<=225)gm=3;if(cx>=300&&cx<=500&&cy>=235&&cy<=270)gm=4;if(cx>=300&&cx<=500&&cy>=280&&cy<=315)st="rules";if(cx>=300&&cx<=500&&cy>=330&&cy<=375){st="name-input";activeField=0;}}else if(st==="rules"&&cx>=300&&cx<=500&&cy>=480&&cy<=525)st="menu";else if(st==="name-input"){for(let i=0;i<gm;i++){if(cx>=250&&cx<=550&&cy>=(130+i*45)&&cy<=(165+i*45))activeField=i;}if(cx>=300&&cx<=500&&cy>=510&&cy<=550){let nA=[];for(let i=0;i<gm;i++)nA.push(inputNames[i]);playerNames=nA.join(" & ")+(gm>1?" (Team)":"");startMusic();start();}}});
function start(){beers=[],pud=[],snacks=[];sp=0;p1.reset();p2.reset();p3.reset();p4.reset();if(gm===1){ap=[p1];p1.x=400;}else if(gm===2){ap=[p1,p2];p1.x=300;p2.x=500;}else if(gm===3){ap=[p1,p2,p3];p1.x=200;p2.x=400;p3.x=600;}else{ap=[p1,p2,p3,p4];}gtTimer=3600+Math.random()*1800;gtMode="idle";gtCount=5;snackTimer=600;dönerTimer=6000+Math.random()*2400;st="playing";}
function loop(){if(st==="click-to-unlock")dUnlock();else if(st==="menu")dMenu();else if(st==="rules")dRules();else if(st==="name-input")dNameInput();else if(st==="playing"){uGame();dGame();}else{dOver();if(bgMusic)bgMusic.pause();if(gitoMusic)gitoMusic.pause();stopPeeSound();}requestAnimationFrame(loop);}

function uGame(){
    tot=ap.reduce((s,p)=>s+p.sc,0);if(tot>=ts||sp>=ms){saveScore(playerNames,tot);st="gameover";return;}
    if(Math.random()<sr)beers.push({x:cv.width/2,y:15,w:20,h:30,vx:(Math.random()-0.5)*2.5,vy:-Math.random()*1-0.5,t:"beer"});
    snackTimer--;if(snackTimer<=0){if(snacks.length<3){snacks.push({x:750+Math.random()*20,y:250+Math.random()*100,w:16,h:12});}snackTimer=600;}
    dönerTimer--;if(dönerTimer<=0){beers.push({x:cv.width/2,y:15,w:26,h:26,vx:(Math.random()-0.5)*3,vy:-Math.random()*1-0.5,t:"döner"});dönerTimer=6000+Math.random()*2400;}
    gtTimer--;if(gtMode==="idle"&&gtTimer<=300){gtMode="warn";gtCount=5;}
    if(gtMode==="warn"){gtCount=Math.ceil(gtTimer/60);if(gtTimer<=0){gtMode="rain";gtTimer=720;switchTrack("gito");}}
    if(gtMode==="rain"){if(gtTimer%10===0)beers.push({x:750,y:250,w:18,h:26,vx:-Math.random()*4-2,vy:-Math.random()*2-2,t:"gito"});if(gtTimer<=0){gtMode="idle";gtTimer=3600+Math.random()*1800;switchTrack("normal");}}
    flT++;let pe=false;
    ap.forEach(p=>{
        if(p.dat>0){p.dat--;p.th=100;}else if(!p.id&&p.th<100)p.th+=0.15;
        if(keys[p.ct.a]&&!p.id&&(p.th>=30||p.dat>0)){p.id=true;p.dt=60;if(p.dat===0)p.th-=30;snd('drink');}
        if(p.id&&--p.dt<=0){p.id=false;if(Math.random()<0.3)snd('burp');}
        if(p.x>=0&&p.x<=80&&p.y>=200&&p.y<=400&&p.bl>0){p.bl=Math.max(0,p.bl-0.8);pe=true;}
        for(let i=snacks.length-1;i>=0;i--){let s=snacks[i];if(Math.abs(p.x-s.x)<=p.r+10&&Math.abs(p.y-s.y)<=p.r+10){p.th=100;snacks.splice(i,1);snd('drink');}}
        let pen=p.bl>=100?0.2:1,acc=Math.max(0.01,(0.15-(p.sc*0.0001))*pen),fric=Math.max(0.85,0.96-(p.sc*0.00005));
        if(keys[p.ct.u])p.vy-=acc;if(keys[p.ct.d])p.vy+=acc;if(keys[p.ct.l])p.vx-=acc;if(keys[p.ct.r])p.vx+=acc;p.vx*=fric;p.vy*=fric;
        if(p.sc>0){p.wa+=0.025;let dr=Math.log1p(p.sc)*0.015;p.vx+=Math.sin(p.wa)*dr;p.vy+=Math.cos(p.wa*0.7)*dr;}
        p.x+=p.vx;p.y+=p.vy;if(p.x<p.r){p.x=p.r;p.vx=0;}if(p.x>cv.width-p.r){p.x=cv.width-p.r;p.vx=0;}if(p.y<p.r){p.y=p.r;p.vy=0;}if(p.y>cv.height-p.r){p.y=cv.height-p.r;p.vy=0;}
    });
    if(pe)startPeeSound();else stopPeeSound();
    for(let i=beers.length-1;i>=0;i--){
        let b=beers[i];b.vy+=gr;b.x+=b.vx;b.y+=b.vy;let hit=false;
        for(let p of ap){
            if(Math.abs(p.x-b.x-b.w/2)<=(b.w/2+p.r)&&Math.abs(p.y-b.y-b.h/2)<=(b.h/2+p.r)){
                if(b.t==="döner"){p.dat=600;beers.splice(i,1);hit=true;snd('burp');break;}
                if(p.id){p.sc+=(b.t==="gito"?5:1);p.bl=Math.min(100,p.bl+(b.t==="gito"?15:8));}
                else{sp++;pud.push({x:b.x+b.w/2,y:b.y+b.h,t:300,c:b.t});snd('spill');}
                beers.splice(i,1);hit=true;break;
            }
        }
        if(!hit&&b.y>cv.height)beers.splice(i,1);
    }
    for(let i=pud.length-1;i>=0;i--){if(--pud[i].t<=0)pud.splice(i,1);}
}
function dUnlock(){cx.clearRect(0,0,cv.width,cv.height);cx.fillStyle="#ffcc00";cx.font="bold 30px 'Courier New'";cx.textAlign="center";cx.fillText("🍻 1000 BIERE SAUFEN 🍻",cv.width/2,260);cx.fillStyle="#ffffff";cx.font="18px 'Courier New'";cx.fillText("KLICKE HIER ZUM FREISCHALTEN DER RETRO-MUSIK",cv.width/2,340);}
function dBath(){for(let x=0;x<80;x+=20){for(let y=200;y<400;y+=20){cx.fillStyle=((x+y)/20)%2===0?"#dcdcdc":"#f0f0f0";cx.fillRect(x,y,20,20);cx.strokeStyle="#c0c0c0";cx.strokeRect(x,y,20,20);}}cx.fillStyle="rgba(50,150,255,0.1)";cx.fillRect(0,200,80,200);cx.fillStyle="#0000ff";cx.fillRect(15,240,16,25);cx.fillStyle="#ffe0bd";cx.fillRect(17,220,12,12);cx.fillStyle="#ff4500";cx.fillRect(15,214,16,8);cx.fillRect(15,220,3,10);cx.fillRect(28,220,3,10);cx.fillStyle="#4682b4";cx.fillRect(18,224,2,2);cx.fillRect(24,224,2,2);cx.fillStyle="#8b4513";cx.fillRect(50,315,18,25);cx.fillRect(47,322,24,12);cx.fillStyle="#d2b48c";cx.fillRect(56,285,5,30);cx.fillStyle="#ffffff";cx.fillRect(58,285,1,38);}
function dBar(){cx.fillStyle="#4e342e";cx.fillRect(740,200,60,200);cx.fillStyle="#00e5ff";cx.fillRect(740,200,5,200);cx.fillStyle="#ff007f";cx.font="bold 11px 'Courier New'";cx.textAlign="center";cx.fillText("GiTo BAR",770,220);cx.fillStyle="#ffffff";cx.fillRect(755,250,12,14);cx.fillStyle="#ff007f";cx.fillRect(757,252,8,6);cx.fillStyle="#00ff00";cx.fillRect(762,246,2,6);}

function dBand() {
    let beat = Math.floor(flT / 15) % 2 === 0;
    let wipp = beat ? 2 : 0;

    // Eine kleine Holz-Bühne zeichnen (zentriert oben)
    cx.fillStyle = "#5d4037"; cx.fillRect(260, 5, 280, 35); // Bretter
    cx.fillStyle = "#3e2723"; cx.fillRect(260, 40, 280, 4);  // Bühnenkante

    // 1. DRUMMER (Mitte, direkt unter der Zapfanlage, X: 393)
    let dx = 393, dy = 8;
    cx.fillStyle = "#ff5722"; cx.fillRect(dx, dy + 16 + wipp, 14, 15);
    cx.fillStyle = "#ffdbac"; cx.fillRect(dx + 2, dy + 6 + wipp, 10, 10);
    cx.fillStyle = "#424242"; cx.fillRect(dx - 1, dy + 3 + wipp, 16, 4);
    cx.fillStyle = "#757575"; cx.fillRect(dx - 12, dy + 24, 10, 12); cx.fillRect(dx + 16, dy + 24, 10, 12);
    cx.fillStyle = "#f57c00"; cx.fillRect(dx - 17, dy + 14 - wipp, 12, 3); cx.fillRect(dx + 21, dy + 14 - wipp, 12, 3);
    cx.fillStyle = "#b0bec5"; cx.fillRect(dx - 12, dy + 17, 2, 8); cx.fillRect(dx + 26, dy + 17, 2, 8);
    cx.fillStyle = "#ffe082"; 
    if (beat) { cx.fillRect(dx - 4, dy + 11, 2, 8); cx.fillRect(dx + 16, dy + 18, 2, 8); }
    else { cx.fillRect(dx - 4, dy + 18, 2, 8); cx.fillRect(dx + 16, dy + 11, 2, 8); }

    // 2. KEYBOARDER (Links vom Drummer, X: 300)
    let kx = 300, ky = 10;
    cx.fillStyle = "#9c27b0"; cx.fillRect(kx, ky + 14 + wipp, 14, 15);
    cx.fillStyle = "#ffdbac"; cx.fillRect(kx + 2, ky + 4 + wipp, 10, 10);
    cx.fillStyle = "#ffeb3b"; cx.fillRect(kx + 1, ky, 12, 5);
    cx.fillStyle = "#212121"; cx.fillRect(kx - 10, ky + 22, 34, 6);
    cx.fillStyle = "#ffffff"; cx.fillRect(kx - 8, ky + 23, 30, 2);
    cx.fillStyle = "#ffdbac";
    if (beat) { cx.fillRect(kx - 3, ky + 19 + wipp, 4, 4); cx.fillRect(kx + 11, ky + 20 + wipp, 4, 4); }
    else { cx.fillRect(kx - 5, ky + 20 + wipp, 4, 4); cx.fillRect(kx + 9, ky + 19 + wipp, 4, 4); }

    // 3. BASSIST (Rechts vom Drummer, X: 480)
    let bx = 480, by = 10;
    cx.fillStyle = "#4caf50"; cx.fillRect(bx, by + 14 + wipp, 14, 16);
    cx.fillStyle = "#ffdbac"; cx.fillRect(bx + 2, by + 4 + wipp, 10, 10);
    cx.fillStyle = "#1565c0"; cx.fillRect(bx + 2, by + 1 + wipp, 10, 4);
    cx.fillStyle = "#e91e63"; cx.fillRect(bx - 12, by + 14 + wipp, 16, 8);
    cx.fillStyle = "#d7ccc8"; cx.fillRect(bx + 4, by + 8 + wipp, 16, 3);
}

function dMenu(){
    cx.clearRect(0,0,cv.width,cv.height);cx.fillStyle="#ffcc00";cx.font="bold 28px 'Courier New'";cx.textAlign="center";cx.fillText("🍻 1000 BIERE SAUFEN 🍻",cv.width/2,45);
    let by=100;for(let i=1;i<=4;i++){cx.fillStyle=gm===i?"#3399ff":"#222";cx.fillRect(300,by,200,35);cx.fillStyle=gm===i?"#000":"#fff";cx.font="12px 'Courier New'";cx.fillText(`${i} SPIELER`,400,by+22);by+=45;}
    cx.fillStyle="#ff9900";cx.fillRect(300,by,200,35);cx.fillStyle="#000";cx.fillText("SPIELREGELN",400,by+22);
    cx.fillStyle="#00ff00";cx.fillRect(300,by+50,200,45);cx.fillStyle="#000";cx.font="bold 14px 'Courier New'";cx.fillText("PROLOG STARTEN",400,by+77);
    cx.fillStyle="#ffcc00";cx.font="bold 16px 'Courier New'";cx.fillText("🏆 LOKALE BESTENLISTE 🏆",cv.width/2,415);cx.fillStyle="#aaa";cx.font="12px 'Courier New'";
    if(highscores.length===0){cx.fillText("Noch keine Rekorde. Geh Saufen!",cv.width/2,445);}
    highscores.forEach((h,i)=>{cx.textAlign="left";cx.fillText(`${i+1}. ${h.names}`,150,445+(i*25));cx.textAlign="right";cx.fillText(`${h.score} Biere (${h.date})`,650,445+(i*25));});cx.textAlign="center";
}
function dRules(){
    cx.clearRect(0,0,cv.width,cv.height);cx.fillStyle="#ff9900";cx.font="bold 28px 'Courier New'";cx.textAlign="center";cx.fillText("SPIELREGELN",cv.width/2,50);cx.fillStyle="#fff";cx.font="13px 'Courier New'";cx.textAlign="left";let rY=100;
    cx.fillText("- ZIEL: Sauft im Team insgesamt 1000 Biere, um zu gewinnen!",80,rY);cx.fillText("- TRINKEN: Halte die Trink-Taste gedrückt, WÄHREND du ein Bier berührst.",80,rY+30);
    cx.fillText("  S1: [WASD] + [Q]  |  S2: [TGFH] + [R]  |  S3: [IKJL] + [U]  |  S4: [ÜÄÖ#] + [P]",80,rY+55);cx.fillText("- VERKIPPT: Berührung ohne Trink-Animation kippt das Bier um (Limit: 100).",80,rY+85);
    cx.fillText("- DURST: Sinkt beim Trinken. Isst Snacks rechts an der Bar (Max 3 Schalen),",80,rY+115);cx.fillText("  oder fangt den fliegenden DÖNER für 10 Sek. unendlichen Durst (Spam-Modus)!",80,rY+140);
    cx.fillText("- BLASE: Füllt sich. Bei 100% schleicht ihr. Leert sie im Bad links bei Eds Gitarre.",80,rY+170);
    cx.fillStyle="#ffcc00";cx.fillRect(300,480,200,45);cx.fillStyle="#000";cx.font="bold 14px 'Courier New'";cx.textAlign="center";cx.fillText("ZURÜCK ZUM MENÜ",400,508);
}
function dNameInput(){
    cx.clearRect(0,0,cv.width,cv.height);cx.fillStyle="#ffcc00";cx.font="bold 26px 'Courier New'";cx.textAlign="center";cx.fillText("WER GEHT SAUFEN?",cv.width/2,60);
    for(let i=0;i<gm;i++){cx.fillStyle=activeField===i?"#3399ff":"#222";cx.fillRect(250,130+i*45,300,35);cx.fillStyle=activeField===i?"#000":"#fff";cx.font="13px 'Courier New'";cx.fillText(`Spieler ${i+1}: ${inputNames[i]}`,400,152+i*45);}
    cx.fillStyle="#aaa";cx.font="12px 'Courier New'";cx.fillText("Nutze ENTER oder Klick zum Wechseln. Tippe auf der Tastatur!",cv.width/2,360);
    cx.fillStyle="#00ff00";cx.fillRect(300,510,200,40);cx.fillStyle="#000";cx.font="bold 14px 'Courier New'";cx.fillText("BIER MARSCH!",400,535);
}
function dGame(){
    cx.clearRect(0,0,cv.width,cv.height);dBath();dBar();
    dBand(); // Symmetrische Band zeichnen
    
    cx.fillStyle="#555";cx.fillRect(cv.width/2-25,0,50,12);pud.forEach(p=>{cx.fillStyle=p.c==="gito"?"rgba(144,238,144,0.7)":"rgba(230,180,20,0.8)";cx.fillRect(p.x-15,p.y-4,30,8);cx.fillRect(p.x-22,p.y-2,44,4);cx.fillStyle="rgba(255,255,255,0.9)";cx.fillRect(p.x-5,p.y-3,3,3);});snacks.forEach(s=>{cx.fillStyle="#8b4513";cx.fillRect(s.x,s.y+4,s.w,s.h-4);cx.fillStyle="#ffa500";cx.fillRect(s.x+2,s.y,s.w-4,4);});
    beers.forEach(b=>{if(b.t==="gito"){cx.fillStyle="#b0f4b0";cx.fillRect(b.x,b.y,b.w,b.h);cx.fillStyle="#ffffff";cx.fillRect(b.x,b.y,b.w,4);cx.fillStyle="#006400";cx.fillRect(b.x+6,b.y+10,3,8);}else if(b.t==="döner"){cx.fillStyle="#d7ccc8";cx.fillRect(b.x,b.y+12,16,10);cx.fillStyle="#ffb74d";cx.fillRect(b.x+2,b.y+4,12,8);cx.fillStyle="#4caf50";cx.fillRect(b.x+4,b.y,4,4);cx.fillStyle="#795548";cx.fillRect(b.x+8,b.y+2,4,4);}else{cx.fillStyle="#ffcc00";cx.fillRect(b.x,b.y,b.w,b.h);cx.fillStyle="#ffffff";cx.fillRect(b.x,b.y,b.w,6);}});
    ap.forEach((p,idx)=>{if(p.dat>0){cx.beginPath();cx.arc(p.x,p.y,p.r+Math.sin(flT*0.2)*6,0,Math.PI*2);cx.strokeStyle="rgba(0,255,0,0.6)";cx.lineWidth=3;cx.stroke();cx.closePath();}cx.beginPath();cx.arc(p.x,p.y,p.r,0,Math.PI*2);cx.fillStyle=p.id?"#ff3333":p.c;cx.fill();cx.closePath();cx.fillStyle="#000";cx.font="bold 13px Arial";cx.textAlign="center";cx.fillText(p.sc,p.x,p.y+5);let by=p.y-45;cx.fillStyle="#444";cx.fillRect(p.x-20,by,40,5);cx.fillStyle=p.dat>0?"#00ff00":"#ffcc00";cx.fillRect(p.x-20,by,(p.th/100)*40,5);cx.fillStyle="#444";cx.fillRect(p.x-20,by+7,40,5);cx.fillStyle=p.bl>=100?"#ff0000":"#55ff55";cx.fillRect(p.x-20,by+7,(p.bl/100)*40,5);if(p.bl>=100&&Math.floor(flT/20)%2===0){cx.fillStyle="#ff3333";cx.font="bold 11px 'Courier New'";cx.fillText("BLASE VOLL!",p.x,by-10);}});if(gtMode==="warn"){cx.fillStyle="#ff007f";cx.font="bold 28px 'Courier New'";cx.textAlign="center";cx.fillText(`GiTo RUNDE IN ${gtCount}...`,cv.width/2,160);}
    
    // Oberes Interface sauber getrennt
    cx.fillStyle="#ffffff";cx.font="16px 'Courier New'";cx.textAlign="left";
    if(gm===1)cx.fillText(`${playerNames}: ${p1.sc} Biere`,20,30);else{cx.fillText(`Sauf-Crew: ${playerNames}`,20,30);}
    cx.fillStyle="#ff3333";cx.textAlign="right";cx.fillText(`VERKIPPT: ${sp} / ${ms}`,cv.width-20,30);
    
    // "GESAMTPEGEL" an eine tiefere, sichere Position gesetzt (Y: 55 statt 40)
    cx.fillStyle="#ffcc00";cx.textAlign="center";cx.font="bold 20px 'Courier New'";
    cx.fillText(`GESAMTPEGEL: ${tot} / ${ts} Biere`,cv.width/2,55);
}
function dOver(){cx.fillStyle="rgba(0,0,0,0.9)";cx.fillRect(0,0,cv.width,cv.height);cx.textAlign="center";if(tot>=ts){cx.fillStyle="#00ff00";cx.font="bold 35px 'Courier New'";cx.fillText("SIEG! 1000 BIERE INTUS!",cv.width/2,220);}else{cx.fillStyle="#ff3333";cx.font="bold 35px 'Courier New'";cx.fillText("GAME OVER!",cv.width/2,200);cx.font="18px 'Courier New'";cx.fillStyle="#fff";cx.fillText(`Ihr habt ${sp} Einheiten verkippt!`,cv.width/2,250);}cx.font="16px 'Courier New'";cx.fillStyle="#aaa";cx.fillText(`Erzielte Biere für ${playerNames}: ${tot}`,cv.width/2,310);cx.fillText("Drücke [F5] für das nächste Gelage!",cv.width/2,370);}
loop();
