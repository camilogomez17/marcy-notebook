"use client";
import {useEffect,useState} from "react";
export default function OfflineTools({paths}:{paths:string[]}) {
 const [status,setStatus]=useState("");

 useEffect(()=>{
 if (!("serviceWorker" in navigator)) return;
 navigator.serviceWorker.register("/sw.js").catch(()=>setStatus("Offline setup unavailable"));
 const receive=(e:MessageEvent)=>{if(e.data?.type==="PROGRESS"){const {done,total,failed}=e.data;setStatus(done===total ? (failed ? `Cached with ${failed} page errors` : "Ready for offline use") : `Caching ${done}/${total}`);}};
 navigator.serviceWorker.addEventListener("message",receive);
 const click=(e:MouseEvent)=>{if(navigator.onLine||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;const a=(e.target as Element)?.closest?.("a");if(a&&a.origin===location.origin&&a.pathname!==location.pathname&&!a.target){e.preventDefault();e.stopPropagation();location.assign(a.href);}};
 document.addEventListener("click",click,true);
 if(navigator.onLine) void download();
 const online=()=>void download();
 window.addEventListener("online",online);
 return ()=>{navigator.serviceWorker.removeEventListener("message",receive);document.removeEventListener("click",click,true);window.removeEventListener("online",online);};
 },[]);
 async function download(){
 setStatus("Preparing offline cache…");
 try {
 if (!window.isSecureContext) throw new Error("Open the HTTPS version of the notebook.");
 if (!("serviceWorker" in navigator)) throw new Error("Open the notebook directly in Safari or Chrome, not an embedded browser.");
 if (!navigator.onLine) throw new Error("Connect to the internet for the initial caching.");
 await navigator.serviceWorker.register("/sw.js");
 const reg=await Promise.race([navigator.serviceWorker.ready,new Promise<never>((_,reject)=>setTimeout(()=>reject(new Error("Offline setup timed out. Reload and retry.")),15000))]);
 if(!reg.active)throw new Error("Offline worker not active. Reload and retry.");
 reg.active.postMessage({type:"DOWNLOAD",paths});
 } catch(error) {
 setStatus(error instanceof Error ? error.message : "Offline cache unavailable");
 }
 }
 return <div className="flex flex-wrap items-center gap-2 px-3 py-1 text-xs" aria-label="Offline cache status"><span role="status">{status}</span></div>;
}
