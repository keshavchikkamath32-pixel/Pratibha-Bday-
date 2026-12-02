import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

const PUZZLES = [
 {title:"The Decoy",rating:690,mate:2,fen:"r5k1/pp3pp1/n2p1q1p/2pP4/2P5/P1NB1b2/1P2QP2/4R1K1 w - - 0 21",line:["Qe8+","Rxe8","Rxe8#"],hint:"The queen can step onto the back rank with check. What happens if the rook takes it?",theme:"Back-rank decoy"},
 {title:"The Knight's Exit",rating:1174,mate:3,fen:"2Q5/6pp/p4pk1/1p2p3/3q4/1P4P1/P4nBP/5RK1 b - - 5 33",line:["Nh3+","Kh1","Qg1+","Rxg1","Nf2#"],hint:"The knight begins the attack. Notice the queen's route to g1 after the king is pushed into the corner.",theme:"Smothered mate"},
 {title:"The Rook Sacrifice",rating:1806,mate:4,fen:"2k4r/ppp5/4Rpq1/3p4/1P1P1p2/2P2NPr/P3QPK1/4R3 b - - 1 26",line:["Rxg3+","fxg3","Qxg3+","Kf1","Rh1+","Ng1","Qxg1#"],hint:"The rook sacrifice clears the g-file. The queen and remaining rook take over with a sequence of forcing checks.",theme:"Sacrifice and king hunt"},
 {title:"The Back-Rank Net",rating:2153,mate:3,fen:"1rbn1r2/1p2k1p1/pNnR1p2/4p3/2N1P1p1/4K2P/B4P2/3R4 w - - 0 32",line:["Rd7+","Bxd7","Rxd7+","Ke8","Nd6#"],hint:"The first rook check invites the bishop to take. The second rook check drags the king onto the back rank, where the knight finishes.",theme:"Knight and queen net"},
 {title:"The Last Combination",rating:2466,mate:6,fen:"r2qkb1r/ppp2ppp/1n6/4N3/3n4/1BNP4/PPP2PPP/R1Bb1RK1 w kq - 0 10",line:["Bxf7+","Ke7","Bg5+","Kd6","Ne4+","Kxe5","f4+","Kf5","Ng3+","Kg4","Bh5#"],hint:"A long forcing sequence. Keep checking, but don't rush: the knight and bishop coordinate to close the final escape square.",theme:"A king hunt"}
];

const STORAGE="pratibha-scrapbook-keys-v1";
const chapters=[
 {title:"The Strategist",url:"chapters/strategist.html",desc:"A note about the way your mind works.",label:"a little note"},
 {title:"The Queen",url:"chapters/the-queen.html",desc:"The person behind the chessboard.",label:"a portrait"},
 {title:"The Journey",url:"chapters/the-journey.html",desc:"A milestone, and everything still ahead.",label:"the next page"},
 {title:"The Memories",url:"chapters/the-memories.html",desc:"Moments worth keeping close.",label:"the keepsakes"},
 {title:"The Unwritten Chapter",url:"chapters/unwritten.html",desc:"A birthday letter for you.",label:"open last"}
];
// TEMPORARY EDITING MODE: all five chapters are open while the scrapbook is being built.
let unlocked=Array(5).fill(true),active=0,game=null,selected=null,legalTargets=[],ply=0,hintOpen=false,blackTimer=null,userColor="w";
function readKeys(){try{const a=JSON.parse(localStorage.getItem(STORAGE)||"[]");return Array.from({length:5},(_,i)=>!!a[i]);}catch{return Array(5).fill(false)}}
function saveKeys(){localStorage.setItem(STORAGE,JSON.stringify(unlocked));}
function preparePuzzle(p){
 const g=new Chess(p.fen);
 for(const san of p.line){const m=g.move(san);if(!m)throw new Error("Illegal move "+san+" in "+p.title);}
 if(!g.isCheckmate())throw new Error("The published line does not end in checkmate: "+p.title);
 const replay=new Chess(p.fen);const verbose=[];
 for(const san of p.line)verbose.push(replay.move(san));
 return verbose.map(m=>({from:m.from,to:m.to,promotion:m.promotion||undefined,san:m.san,color:m.color}));
}
function validatePuzzles(){PUZZLES.forEach(p=>{try{p.moves=preparePuzzle(p);p.validationError="";}catch(e){p.moves=[];p.validationError=e.message;console.error("Puzzle disabled:",p.title,e);}});}
function renderLevels(){
 const host=document.getElementById("levels");
 host.innerHTML=chapters.map((c,i)=>'<article class="level-card '+(unlocked[i]?"unlocked":"")+'"><div class="photo-slip slip-'+(i+1)+'"><span class="photo-caption">'+c.label+'</span><span class="photo-mark">'+String(i+1).padStart(2,"0")+'</span></div><div class="level-meta">PAGE 0'+(i+1)+' <span>'+(unlocked[i]?"opened":"still tucked in")+'</span></div><h3>'+c.title+'</h3><p>'+c.desc+'</p>'+(unlocked[i]?'<a href="'+c.url+'">Lift the corner and read ↗</a>':'<span class="locked-caption">Folded shut · key '+(i+1)+'</span>')+'</article>').join("");
 const count=unlocked.filter(Boolean).length;
 document.getElementById("progressText").textContent=count+" / 5 keys found";
 document.querySelectorAll("#progress span").forEach((s,i)=>s.classList.toggle("done",!!unlocked[i]));
}
function loadPuzzle(n){
 if(blackTimer)clearTimeout(blackTimer);
 active=n;game=new Chess(PUZZLES[n].fen);userColor=game.turn();selected=null;legalTargets=[];ply=0;hintOpen=false;
 const p=PUZZLES[n];
 document.getElementById("puzzleTitle").textContent=p.title;
 document.getElementById("puzzlePrompt").textContent=(userColor==="w"?"White":"Black")+" to move · mate in "+p.mate+".";
 document.getElementById("puzzleDifficulty").textContent="LICHESS RATING "+p.rating;
 document.getElementById("ratingMark").textContent=String(p.rating);
 document.getElementById("puzzleNumber").textContent="POSITION 0"+(n+1)+" / 05";
 document.getElementById("feedback").textContent=p.validationError?"This puzzle is being repaired: "+p.validationError:(unlocked[n]?"This position is solved. Your key has been kept.":"Find the forcing line. Every move matters.");
 document.getElementById("hintCopy").hidden=true;
 document.getElementById("hintCopy").textContent=p.hint;
 document.getElementById("hintPuzzle").textContent="Open a hint";
 document.getElementById("reward").classList.toggle("show",unlocked[n]);
 document.getElementById("rewardLink").href=chapters[n].url;
 document.getElementById("rewardTitle").textContent="Key "+(n+1)+" found";
 document.getElementById("sideToMove").textContent=(userColor==="w"?"WHITE":"BLACK")+" TO MOVE";
 renderBoard();
 document.getElementById("nextPuzzle").disabled=n===4;
}
function renderBoard(){
 const host=document.getElementById("board");host.innerHTML="";
 const board=game.board();
 const rows=userColor==="w"?board:board.slice().reverse().map(row=>row.slice().reverse());
 rows.forEach((row,r)=>row.forEach((piece,c)=>{
  const file=userColor==="w"?c:7-c;
  const rank=userColor==="w"?8-r:r+1;
  const sq="abcdefgh"[file]+rank;
  const b=document.createElement("button");b.type="button";
  b.className="square "+((r+c)%2===0?"light":"dark")+(selected===sq?" selected":"");
  b.setAttribute("aria-label",sq+(piece?", "+(piece.color==="w"?"white ":"black ")+piece.type:" empty"));
  const move=legalTargets.find(m=>m.to===sq);if(move)b.classList.add("last");
  if(piece){const p=document.createElement("span");p.className="piece "+(piece.color==="w"?"white":"black");p.textContent=({k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"})[piece.type];b.appendChild(p);}
  else if(move){const dot=document.createElement("span");dot.className="dot";b.appendChild(dot);}
  if(c===0||r===7){const co=document.createElement("span");co.className="coord";co.textContent=c===0?rank:"abcdefgh"[file];b.appendChild(co);}
  b.addEventListener("click",()=>squareClick(sq));host.appendChild(b);
 }));
}
function squareClick(sq){
 if(unlocked[active]||PUZZLES[active].validationError||game.isGameOver()||game.turn()!==userColor)return;
 const piece=game.get(sq);
 if(selected){const target=legalTargets.find(m=>m.to===sq);if(target){attemptMove(selected,sq);return;}}
 if(piece&&piece.color===userColor){selected=sq;legalTargets=game.moves({square:sq,verbose:true});renderBoard();return;}
 selected=null;legalTargets=[];renderBoard();
}
function wrongMove(from,to,move){
 game.move({from,to,promotion:move.promotion||"q"});
 selected=null;legalTargets=[];renderBoard();
 document.getElementById("feedback").textContent="That move is legal, but it breaks the combination. Resetting the position…";
 document.getElementById("sideToMove").textContent="TRY AGAIN";
 blackTimer=setTimeout(()=>loadPuzzle(active),900);
}
function attemptMove(from,to){
 const p=PUZZLES[active],expectedMove=p.moves[ply];
 const move=legalTargets.find(m=>m.to===to&&m.from===from);
 if(!move)return;
 if(!expectedMove||move.from!==expectedMove.from||move.to!==expectedMove.to||(move.promotion||undefined)!==expectedMove.promotion){wrongMove(from,to,move);return;}
 game.move({from,to,promotion:move.promotion||"q"});ply++;selected=null;legalTargets=[];renderBoard();
 if(game.isCheckmate()){solvePuzzle();return;}
 document.getElementById("feedback").textContent=expectedMove.san+" — good. Now read the reply.";
 document.getElementById("sideToMove").textContent=(userColor==="w"?"BLACK":"WHITE")+" TO MOVE";
 blackTimer=setTimeout(playBlackReply,650);
}
function playBlackReply(){
 if(!game||game.isGameOver())return;
 const m=PUZZLES[active].moves[ply];
 if(!m||m.color===userColor){document.getElementById("feedback").textContent="Your move.";return;}
 game.move({from:m.from,to:m.to,promotion:m.promotion||"q"});ply++;renderBoard();
 if(game.isCheckmate()){solvePuzzle();return;}
 document.getElementById("sideToMove").textContent=(userColor==="w"?"WHITE":"BLACK")+" TO MOVE";
 document.getElementById("feedback").textContent="Black replies "+m.san+". Find your next move.";
}
function solvePuzzle(){
 unlocked[active]=true;saveKeys();renderLevels();
 document.getElementById("feedback").textContent="Checkmate. Combination complete.";
 document.getElementById("reward").classList.add("show");
 document.getElementById("rewardLink").href=chapters[active].url;
 document.getElementById("rewardTitle").textContent="Key "+(active+1)+" earned — page "+(active+1)+" is yours.";
 document.getElementById("sideToMove").textContent="CHECKMATE";
}
function resetCurrent(){loadPuzzle(active);document.getElementById("feedback").textContent="Position reset. Find the line."; }
document.addEventListener("DOMContentLoaded",()=>{
 validatePuzzles();
 renderLevels();loadPuzzle(0);
 document.getElementById("resetPuzzle").addEventListener("click",resetCurrent);
 document.getElementById("nextPuzzle").addEventListener("click",()=>loadPuzzle(Math.min(4,active+1)));
 document.getElementById("hintPuzzle").addEventListener("click",()=>{hintOpen=!hintOpen;document.getElementById("hintCopy").hidden=!hintOpen;document.getElementById("hintPuzzle").textContent=hintOpen?"Fold hint away":"Open a hint";});
 document.getElementById("startQuest").addEventListener("click",()=>document.getElementById("puzzles").scrollIntoView({behavior:"smooth"}));
 if(new URLSearchParams(location.search).has("locked"))document.getElementById("lockedToast").hidden=false;
 document.getElementById("resetProgress").addEventListener("click",()=>{if(confirm("Reset all five keys on this browser?")){unlocked=Array(5).fill(false);saveKeys();renderLevels();loadPuzzle(0);}});
});
