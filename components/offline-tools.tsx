"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
export default function OfflineTools({paths}:{paths:string[]}) {
 const pathname=usePathname();
 const [status,setStatus]=useState("");
 const [busy,setBusy]=useState(false);
 const [rate,setRate]=useState(1);
 const [playing,setPlaying]=useState(false);
 const [paused,setPaused]=useState(false);
 const chunks=useRef<string[]>([]);
 const index=useRef(0);
 const active=useRef(false);
 useEffect(()=>{
 if (!("serviceWorker" in navigator)) return;
 navigator.serviceWorker.register("/sw.js").catch(()=>setStatus("Offline setup unavailable"));
 const receive=(e:MessageEvent)=>{if(e.data?.type==="PROGRESS"){const {done,total,failed}=e.data;setStatus(done===total ? (failed ? `Downloaded with ${failed} page errors` : "Notebook downloaded") : `Downloading ${done}/${total}`);if(done===total)setBusy(false);}};
 navigator.serviceWorker.addEventListener("message",receive);
 const click=(e:MouseEvent)=>{if(navigator.onLine||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;const a=(e.target as Element)?.closest?.("a");if(a&&a.origin===location.origin&&a.pathname!==location.pathname&&!a.target){e.preventDefault();e.stopPropagation();location.assign(a.href);}};
 document.addEventListener("click",click,true);
 return ()=>{navigator.serviceWorker.removeEventListener("message",receive);document.removeEventListener("click",click,true);};
 },[]);
 useEffect(()=>{return ()=>{active.current=false;if("speechSynthesis" in window)window.speechSynthesis.cancel();};},[pathname]);
 async function download(){
 setBusy(true);setStatus("Preparing download…");
 try {
 if (!window.isSecureContext) throw new Error("Open the HTTPS version of the notebook.");
 if (!("serviceWorker" in navigator)) throw new Error("Open the notebook directly in Safari or Chrome, not an embedded browser.");
 if (!navigator.onLine) throw new Error("Connect to the internet for the initial download.");
 await navigator.serviceWorker.register("/sw.js");
 const reg=await Promise.race([navigator.serviceWorker.ready,new Promise<never>((_,reject)=>setTimeout(()=>reject(new Error("Offline setup timed out. Reload and retry.")),15000))]);
 if(!reg.active)throw new Error("Offline worker not active. Reload and retry.");
 reg.active.postMessage({type:"DOWNLOAD",paths});
 } catch(error) {
 setBusy(false);setStatus(error instanceof Error ? error.message : "Offline download unavailable");
 }
 }
 function speak(i:number){if(!active.current)return;const synth=window.speechSynthesis;if(i<0)i=0;if(i>=chunks.current.length){active.current=false;setPlaying(false);return;}index.current=i;const u=new SpeechSynthesisUtterance(chunks.current[i]);u.rate=rate;u.lang="en-US";const voice=synth.getVoices().find(v=>v.localService&&v.lang.startsWith("en"));if(voice)u.voice=voice;else if(!navigator.onLine){active.current=false;setPlaying(false);setStatus("Install an offline English system voice.");return;}u.onend=()=>{if(active.current)speak(i+1);};u.onerror=()=>{if(active.current){active.current=false;setPlaying(false);setStatus("Narration unavailable on this device.");}};synth.speak(u);}
 function stop(){active.current=false;window.speechSynthesis.cancel();setPlaying(false);setPaused(false);}
 function start(){if(!("speechSynthesis" in window)){setStatus("Speech not supported");return;}stop();const article=document.querySelector("article.markdown");if(!article)return;chunks.current=(article.textContent||"").match(/[^.!?\n]{1,220}[.!?]?/g)||[];active.current=true;setPlaying(true);speak(0);}
 return <div key={pathname} className="flex flex-wrap items-center gap-2 px-3 py-1 text-xs" aria-label="Offline and audio controls"><button type="button" disabled={busy} onClick={download}>Download notebook</button>{pathname.startsWith("/learn/")&&<><button type="button" onClick={start}>Read aloud</button>{playing&&<><button type="button" onClick={()=>{if(paused)window.speechSynthesis.resume();else window.speechSynthesis.pause();setPaused(!paused);}}>{paused?"Resume":"Pause"}</button><button type="button" onClick={stop}>Stop</button></>}<label>Speed <select value={rate} onChange={e=>setRate(Number(e.target.value))}>{[0.5,0.75,1,1.25,1.5,2].map(n=><option key={n} value={n}>{n}×</option>)}</select></label></>}<span role="status">{status}</span></div>;
}