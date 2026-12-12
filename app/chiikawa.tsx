"use client";
import { useEffect, useRef, useState } from "react";

export default function Chiikawa() {
 const video = useRef<HTMLVideoElement>(null);
 const noiseRef = useRef<SVGFETurbulenceElement>(null);
 const warpRef = useRef<SVGFEDisplacementMapElement>(null);
 const headingRef = useRef<HTMLHeadingElement>(null);
 const [sound, setSound] = useState(false);
 const [playing, setPlaying] = useState(false);
 const [failed, setFailed] = useState(false);

 useEffect(() => {
  const media = video.current!;
  let canceled = false;
  async function start() {
   media.muted = false;
   try { await media.play(); }
   catch {
    if (canceled) return;
    media.muted = true;
    try { await media.play(); } catch { /* Keep manual play available. */ }
   }
   if (!canceled) { setSound(!media.muted && !media.paused); setPlaying(!media.paused); }
  }
  void start();
  return () => { canceled = true; media.pause(); };
 }, []);

 useEffect(() => {
  const noise = noiseRef.current!, warp = warpRef.current!, heading = headingRef.current!;
  // Keep the ragged-edge size proportional to the text (tuned at 96px).
  const fit = () => {
   const k = heading.clientHeight / 230; // tuned on a ~230px-tall headline
   noise.setAttribute("baseFrequency", String(0.18 / k));
   warp.setAttribute("scale", String(3.5 * k));
  };
  fit();
  const observer = new ResizeObserver(fit); observer.observe(heading);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => observer.disconnect();
  let seed = 1;
  // Hand-drawn "boil": redraw the ragged outline ~8 times a second, letters stay put.
  const timer = setInterval(() => { if (!document.hidden) noise.setAttribute("seed", String((seed = seed % 30 + 1))); }, 120);
  return () => { clearInterval(timer); observer.disconnect(); };
 }, []);

 async function toggleSound() {
  const media = video.current!;
  if (sound) { media.muted = true; setSound(false); return; }
  media.muted = false;
  try { await media.play(); setSound(true); } catch { media.muted = true; setSound(false); }
 }
 async function togglePlayback() {
  const media = video.current!;
  if (!media.paused) media.pause();
  else { try { await media.play(); } catch { setPlaying(false); } }
 }
 return <main className="scene">
  <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
   <filter id="boil" x="-5%" y="-10%" width="110%" height="120%">
    <feTurbulence ref={noiseRef} type="fractalNoise" baseFrequency="0.18" numOctaves="2" seed="1" result="n" />
    <feDisplacementMap ref={warpRef} in="SourceGraphic" in2="n" scale="3.5" result="d" />
    <feComponentTransfer in="d"><feFuncA type="discrete" tableValues="0 0 1 1 1" /></feComponentTransfer>
   </filter>
  </svg>
  <h1 ref={headingRef} className="headline"><img src="/headline.svg" alt="enough job hunting, have some chiikawa :3" width={3114} height={682} /></h1>
  <div className="character">
   <video ref={video} src="/media/chiikawa.mp4" poster="/media/poster.webp" loop playsInline preload="auto" aria-label="Chiikawa dancing in a Santa hat" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onVolumeChange={() => setSound(!!video.current && !video.current.muted && !video.current.paused)} onError={() => setFailed(true)} />
   <button className="playback" onClick={togglePlayback} aria-label={playing ? "Pause video" : "Play video"}>{playing ? "pause" : "play"}</button>
  </div>
  <button className="sound-control" onClick={toggleSound} aria-label={sound ? "Turn sound off" : "Turn sound on"}>
   <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" />{sound ? <path d="M17 8c2 2 2 6 0 8" /> : <path d="m17 10 4 4m0-4-4 4" />}</svg>
   <span>sound {sound ? "on" : "off"}</span>
  </button>
  {failed && <p className="media-error" role="status">The video couldn’t load. <button onClick={() => window.location.reload()}>Try again?</button></p>}
 </main>;
}
