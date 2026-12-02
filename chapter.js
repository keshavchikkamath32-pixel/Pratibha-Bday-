const KEY="pratibha-scrapbook-keys-v2";
// Refreshing any chapter page resets all four keys before checking its lock.
if(performance.getEntriesByType("navigation")[0]?.type==="reload") localStorage.removeItem(KEY);
document.addEventListener("DOMContentLoaded",()=>{const n=Number(document.body.dataset.chapter);let keys=[];try{keys=JSON.parse(localStorage.getItem(KEY)||"[]")}catch{}if(!keys[n]){document.getElementById("lockedNote").classList.add("show");document.getElementById("chapterContent").hidden=true;return}document.getElementById("chapterContent").hidden=false;});