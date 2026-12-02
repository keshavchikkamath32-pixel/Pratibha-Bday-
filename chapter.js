// TEMPORARY EDITING MODE: chapter pages stay open without solving puzzles.
document.addEventListener("DOMContentLoaded",()=>{
  const content=document.getElementById("chapterContent");
  if(content) content.hidden=false;
  const note=document.getElementById("lockedNote");
  if(note) note.classList.remove("show");
});