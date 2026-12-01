import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

const PUZZLES = [
 {title:"The Decoy",rating:690,mate:2,fen:"r5k1/pp3pp1/n2p1q1p/2pP4/2P5/P1NB1b2/1P2QP2/4R1K1 w - - 0 21",line:["Qe8+","Rxe8","Rxe8#"],hint:"The queen can step onto the back rank with check. What happens if the rook takes it?",theme:"Back-rank decoy"},
 {title:"A Knight at the Door",rating:2063,mate:3,fen:"1rbn1r2/1p2k1p1/pNnR1p2/4p3/2N1P1p1/4K2P/B4P2/3R4 w - - 0 32",line:["Rd7+","Bxd7","Rxd7+","Ke8","Nd6#"],hint:"The first rook check is not the finish. Look at the bishop's forced capture, then find the second rook check.",theme:"Rook deflection"},
 {title:"The Smothered Route",rating:2153,mate:3,fen:"2r4k/4qrpB/3p3p/2nPp3/p4N2/3Q2P1/P4P1P/4R1K1 w - - 6 32",line:["Ng6+","Kxh7","Nf8+","Kg8","Qh7+","Kxf8","Qh8#"],hint:"The knight checks first. Keep the king moving into the net; the final queen move is waiting on the h-file.",theme:"Knight and queen net"},
 {title:"The Long Rook Lift",rating:2308,mate:5,fen:"6rk/p2rQ1pp/1p6/2p5/P6P/6P1/3qPR1K/B7 w - - 1 30",line:["Bxg7+","Rxg7","Rf8+","Rg8","Qe5+","Rg7","Rxg8+","Kxg8","Qe8#"],hint:"Start with the bishop sacrifice. Every check must improve the position; notice how the rooks are pulled onto vulnerable squares.",theme:"Deflection and coordination"},
 {title:"The Last Combination",rating:2466,mate:6,fen:"r2qkb1r/ppp2ppp/1n6/4N3/3n4/1BNP4/PPP2PPP/R1Bb1RK1 w kq - 0 10",line:["Bxf7+","Ke7","Bg5+","Kd6","Ne4+","Kxe5","f4+","Kf5","Ng3+","Kg4","Bh5#"],hint:"This is a forcing sequence. Keep checking, but don't rush: the knight and bishop coordinate to close the final escape square.",theme:"King hunt"}
];

const STORAGE="pratibha-scrapbook-keys-v1";
const chapters=[
 {title:"The Strategist",url:"chapters/strategist.html",desc:"A note about the way your mind works.",label:"a little note"},
 {title:"The Queen",url:"chapters/the-queen.html",desc:"The person behind the chessboard.",label:"a portrait"},
 {title:"The Journey",url:"chapters/the-journey.html",desc:"A milestone, and everything still ahead.",label:"the next page"},
 {title:"The Memories",url:"chapters/the-memories.html",desc:"Moments worth keeping close.",label:"the keepsakes"},
 {title:"The Unwritten Chapter",url:"chapters/unwritten.html",desc:"A birthday letter for you.",label:"open last"}
];
let unlocked=readKeys(),active=0,game=null,selected=null,legalTargets=[],expected=[],ply=0,hintOpen=false,blackTimer=null;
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
function validatePuzzles(){PUZZLES.forEach(p=>{p.moves=preparePuzzle(p);});}
function renderLevels(){
 const host=document.getElementById("levels");
 host.innerHTML=chapters.map((c,i)=>'<article class="level-card '+(unlocked[i]?"unlocked":"")+'"><div class="photo-slip slip-'+(i+1)+'"><span class="photo-caption">'+c.label+'</span><span class="photo-mark">'+String(i+1).padStart(2,"0")+'</span></div><div class="level-meta">PAGE 0'+(i+1)+' <span>'+(unlocked[i]?"opened":"still tucked in")+'</span></div><h3>'+c.title+'</h3><p>'+c.desc+'</p>'+(unlocked[i]?'<a href="'+c.url+'">Lift the corner and read ↗</a>':'<span class="locked-caption">Folded shut · key '+(i+1)+'</span>')+'</article>').join("");
 const count=unlocked.filter(Boolean).length;
 document.getElementById("progressText").textContent=count+" / 5 keys found";
 document.querySelectorAll("#progress span").forEach((s,i)=>s.classList.toggle("done",!!unlocked[i]));
}
function loadPuzzle(n){
 if(blackTimer)clearTimeout(blackTimer);
 active=n;game=new Chess(PUZZLES[n].fen);selected=null;legalTargets=[];ply=0;hintOpen=false;
 const p=PUZZLES[n];
 document.getElementById("puzzleTitle").textContent=p.title;
 document.getElementById("puzzlePrompt").textContent="White to move · mate in "+p.mate+".";
 document.getElementById("puzzleDifficulty").textContent="LICHESS RATING "+p.rating;
 document.getElementById("ratingMark").textContent=String(p.rating);
 document.getElementById("puzzleNumber").textContent="POSITION 0"+(n+1)+" / 05";
 document.getElementById("feedback").textContent=unlocked[n]?"This position is solved. Your key has been kept.":"Find the forcing line. Every move matters.";
 document.getElementById("hintCopy").hidden=true;
 document.getElementById("hintCopy").textContent=p.hint;
 document.getElementById("hintPuzzle").textContent="Open a hint";
 document.getElementById("reward").classList.toggle("show",unlocked[n]);
 document.getElementById("rewardLink").href=chapters[n].url;
 document.getElementById("rewardTitle").textContent="Key "+(n+1)+" found";
 document.getElementById("sideToMove").textContent="WHITE TO MOVE";
 renderBoard();
 document.getElementById("nextPuzzle").disabled=n===4;
}
function renderBoard(){
 const host=document.getElementById("board");host.innerHTML="";
 game.board().forEach((row,r)=>row.forEach((piece,c)=>{
  const sq="abcdefgh"[c]+(8-r),b=document.createElement("button");
  b.type="button";b.className="square "+((r+c)%2===0?"light":"dark")+(selected===sq?" selected":"");
  b.setAttribute("aria-label",sq+(piece?", "+(piece.color==="w"?"white ":"black ")+piece.type:" empty"));
  const move=legalTargets.find(m=>m.to===sq);if(move)b.classList.add("last");
  if(piece){const p=document.createElement("span");p.className="piece "+(piece.color==="w"?"white":"black");p.textContent=({k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"})[piece.type];b.appendChild(p);}
  else if(move){const dot=document.createElement("span");dot.className="dot";b.appendChild(dot);}
  if(c===0||r===7){const co=document.createElement("span");co.className="coord";co.textContent=c===0?8-r:"abcdefgh"[c];b.appendChild(co);}
  b.addEventListener("click",()=>squareClick(sq));host.appendChild(b);
 }));
}
function squareClick(sq){
 if(unlocked[active]||game.isGameOver()||game.turn()!=="w")return;
 const piece=game.get(sq);
 if(selected){const target=legalTargets.find(m=>m.to===sq);if(target){attemptMove(selected,sq);return;}}
 if(piece&&piece.color==="w"){selected=sq;legalTargets=game.moves({square:sq,verbose:true});renderBoard();return;}
 selected=null;legalTargets=[];renderBoard();
}
function wrongMove(){document.getElementById("feedback").textContent="Legal move, but not the move in this combination. Reset the position and calculate again.";selected=null;legalTargets=[];renderBoard();}
function attemptMove(from,to){
 const p=PUZZLES[active],expectedMove=p.moves[ply];
 const move=legalTargets.find(m=>m.to===to&&m.from===from);
 if(!move)return;
 if(!expectedMove||move.from!==expectedMove.from||move.to!==expectedMove.to||(move.promotion||undefined)!==expectedMove.promotion){wrongMove();return;}
 game.move({from,to,promotion:move.promotion||"q"});ply++;selected=null;legalTargets=[];renderBoard();
 if(game.isCheckmate()){solvePuzzle();return;}
 document.getElementById("feedback").textContent=expectedMove.san+" — good. Now read the reply.";
 document.getElementById("sideToMove").textContent="BLACK TO MOVE";
 blackTimer=setTimeout(playBlackReply,650);
}
function playBlackReply(){
 if(!game||game.isGameOver())return;
 const m=PUZZLES[active].moves[ply];
 if(!m||m.color!=="b"){document.getElementById("feedback").textContent="Position paused. Your move.";return;}
 game.move({from:m.from,to:m.to,promotion:m.promotion||"q"});ply++;renderBoard();
 if(game.isCheckmate()){solvePuzzle();return;}
 document.getElementById("sideToMove").textContent="WHITE TO MOVE";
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
 try{validatePuzzles();}catch(e){document.getElementById("feedback").textContent="Puzzle validation error: "+e.message;return;}
 renderLevels();loadPuzzle(0);
 document.getElementById("resetPuzzle").addEventListener("click",resetCurrent);
 document.getElementById("nextPuzzle").addEventListener("click",()=>loadPuzzle(Math.min(4,active+1)));
 document.getElementById("hintPuzzle").addEventListener("click",()=>{hintOpen=!hintOpen;document.getElementById("hintCopy").hidden=!hintOpen;document.getElementById("hintPuzzle").textContent=hintOpen?"Fold hint away":"Open a hint";});
 document.getElementById("startQuest").addEventListener("click",()=>document.getElementById("puzzles").scrollIntoView({behavior:"smooth"}));
 if(new URLSearchParams(location.search).has("locked"))document.getElementById("lockedToast").hidden=false;
 document.getElementById("resetProgress").addEventListener("click",()=>{if(confirm("Reset all five keys on this browser?")){unlocked=Array(5).fill(false);saveKeys();renderLevels();loadPuzzle(0);}});
});
