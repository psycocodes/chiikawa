"use client";
import { useEffect, useRef, useState } from "react";

export default function Chiikawa() {
 const video = useRef<HTMLVideoElement>(null);
 const heading = useRef<HTMLHeadingElement>(null);
 const canvas = useRef<HTMLCanvasElement>(null);
 const [sound, setSound] = useState(false);
 const [playing, setPlaying] = useState(false);
 const [failed, setFailed] = useState(false);
 const [painted, setPainted] = useState(false);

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
  const el = heading.current!, target = canvas.current!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let disposed = false, tick = 0;
  let observer: ResizeObserver | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  async function setup() {
   const family = getComputedStyle(el).fontFamily;
   await document.fonts.load(`700 48px ${family}`);
   if (disposed) return;
   const draw = () => {
    const size = parseFloat(getComputedStyle(el).fontSize), w = el.clientWidth, scale = 1.5;
    const h = Math.ceil(size * 2.55);
    target.width = Math.round(w * scale); target.height = Math.round(h * scale);
    const ctx = target.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.font = `700 ${size * scale}px ${family}`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ["enough job hunting,", "have some chiikawa"].forEach((line, i) => {
     ctx.fillStyle = i ? "#ba6878" : "#68483d";
     ctx.fillText(line, target.width / 2, size * scale * (.68 + 1.2 * i), target.width - 2);
    });
    if (!reduced.matches) {
     const data = ctx.getImageData(0, 0, target.width, target.height).data;
     const pixels: number[] = [];
     for (let j = 0; j < data.length; j += 4) if (data[j + 3] > 180) pixels.push(j / 4);
     let seed = 481 + tick * 37;
     for (let n = 0; n < 3 && pixels.length; n++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const px = pixels[Math.floor(seed / 4294967296 * pixels.length)];
      ctx.clearRect(px % target.width, Math.floor(px / target.width), n === 0 ? 2 : 1, 1);
     }
    }
    setPainted(true);
   };
   observer = new ResizeObserver(draw); observer.observe(el); draw();
   timer = setInterval(() => { if (!document.hidden && !reduced.matches) { tick++; draw(); } }, 900);
  }
  void setup();
  return () => { disposed = true; observer?.disconnect(); clearInterval(timer); };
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
  <h1 ref={heading} className="headline">
   <span className={painted ? "sr-only" : "heading-fallback"}>enough job hunting,<span>have some chiikawa</span></span>
   <canvas ref={canvas} aria-hidden="true" className={painted ? "heading-canvas" : "heading-canvas hidden"} />
  </h1>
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
