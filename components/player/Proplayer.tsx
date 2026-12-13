'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import Hls from 'hls.js';

interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number;
  src: string;
  bitrate?: number;
  codec?: string;
  cover?: string;
  lufs?: number;
}

interface LyricLine { time: number; text: string; }
interface Comment { id: string; userId: string; name: string; avatar: string; text: string; createdAt: string; }

const API = 'https://standalone-media-player.grahamonline-edu.workers.dev';

export default function ProPlayer({ session }: { session: any }) {
  const { data: clientSession } = useSession();
  const user = clientSession?.user || session?.user;
  
  const [tracks, setTracks] = useState<Track[]>([]);
  const [queue, setQueue] = useState<Track[]>([]);
  const [idx, setIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [tab, setTab] = useState<'queue' | 'lyrics' | 'comments'>('queue');
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [cmdOpen, setCmdOpen] = useState(false);
  
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const track = queue[idx];
  const isVideo = track && /\.(mp4|webm|m3u8)$/i.test(track.src);

  // Load tracks
  useEffect(() => {
    fetch(`${API}/api/tracks`).then(r => r.json()).then(setTracks);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');
  }, []);

  // Load HLS or src
  useEffect(() => {
    if (!track || !mediaRef.current) return;
    const el = mediaRef.current;
    
    if (track.src.endsWith('.m3u8') && Hls.isSupported()) {
      if (hlsRef.current) hlsRef.current.destroy();
      hlsRef.current = new Hls();
      hlsRef.current.loadSource(track.src);
      hlsRef.current.attachMedia(el as HTMLVideoElement);
    } else {
      el.src = track.src;
    }
    
    // Load lyrics + comments
    fetch(`/api/lyrics?trackId=${track.id}`).then(r => r.json()).then(d => setLyrics(parseLRC(d.lrc || '')));
    fetch(`/api/comments?trackId=${track.id}`).then(r => r.json()).then(setComments);
  }, [track]);

  // Player controls
  const playPause = () => {
    if (!mediaRef.current) return;
    if (isPlaying) {
      mediaRef.current.pause();
      setIsPlaying(false);
    } else {
      mediaRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const seek = (t: number) => { if (mediaRef.current) mediaRef.current.currentTime = t; };
  const next = () => setIdx(i => (i + 1) % queue.length);
  const prev = () => setIdx(i => (i - 1 + queue.length) % queue.length);

  // Download
  const download = () => {
    if (!track) return;
    window.open(`/api/download?url=${encodeURIComponent(track.src)}&name=${track.title}.mp3`, '_blank');
  };

  // CMD+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setCmdOpen(v => !v); }
      if (e.code === 'Space' && !cmdOpen) { e.preventDefault(); playPause(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cmdOpen, isPlaying]);

  function parseLRC(lrc: string): LyricLine[] {
    return lrc.split('\n').map(line => {
      const m = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
      if (!m) return null;
      return { time: +m[1] * 60 + +m[2], text: m[3].trim() };
    }).filter(Boolean) as LyricLine[];
  }

  const fmt = (s: number) => `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,'0')}`;

  return (
    <div className="h-screen w-full grid grid-rows-[64px_1fr_88px] bg-[#0A0C10] text-[#F5F5F7]">
      {/* Header */}
      <header className="flex items-center px-5 border-b border-[#2A2E38]">
        <h1 className="text-lg font-bold mr-8">Pro<span className="text-[#C6F466]">Player</span></h1>
        <input placeholder="Search tracks, artists, albums..." className="flex-1 max-w-md h-9 bg-[#1A1D24] border border-[#2A2E38] rounded-lg px-3 text-sm outline-none focus:border-[#C6F466]" />
        <div className="ml-auto">
          {user ? (
            <button onClick={() => signOut()} className="flex items-center gap-2">
              <img src={user.image || ''} className="w-8 h-8 rounded-full" alt="" />
            </button>
          ) : (
            <button onClick={() => signIn()} className="px-4 h-9 bg-[#C6F466] text-[#0A0C10] rounded-lg text-sm font-medium">Sign In</button>
          )}
        </div>
      </header>

      {/* Main */}
      <main className="grid grid-cols-[240px_1fr_320px] overflow-hidden">
        {/* Sidebar */}
        <aside className="border-r border-[#2A2E38] p-4 overflow-y-auto">
          <h3 className="text-xs text-[#8B92A3] uppercase mb-2">Library</h3>
          {tracks.map(t => (
            <button key={t.id} onClick={() => setQueue([t, ...queue])} className="w-full text-left p-2 rounded hover:bg-[#1A1D24] text-sm truncate">{t.title}</button>
          ))}
        </aside>

        {/* Player */}
        <section className="flex flex-col items-center justify-center p-8">
          {isVideo ? (
            <video ref={mediaRef as any} className="w-full max-w-2xl aspect-video bg-black rounded-lg" onTimeUpdate={e => setTime(e.currentTarget.currentTime)} onLoadedMetadata={e => setDuration(e.currentTarget.duration)} />
          ) : (
            <audio ref={mediaRef as any} onTimeUpdate={e => setTime(e.currentTarget.currentTime)} onLoadedMetadata={e => setDuration(e.currentTarget.duration)} />
          )}
          {!isVideo && track && (
            <div className="w-full max-w-2xl aspect-video bg-[#1A1D24] rounded-lg bg-cover bg-center" style={{backgroundImage: `url(${track.cover})`}} />
          )}
          <div className="mt-6 text-center">
            <h2 className="text-2xl font-semibold">{track?.title || 'Nothing playing'}</h2>
            <p className="text-[#8B92A3]">{track?.artist}</p>
            {track && <p className="text-xs text-[#5A6170] mt-1">{track.codec} • {track.bitrate}kbps • LUFS {track.lufs || '-14.0'}</p>}
          </div>
        </section>

        {/* Right Panel */}
        <aside className="border-l border-[#2A2E38] flex flex-col">
          <div className="flex border-b border-[#2A2E38]">
            {(['queue','lyrics','comments'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)} className={`flex-1 py-3 text-sm capitalize ${tab === t ? 'border-b-2 border-[#C6F466] text-[#F5F5F7]' : 'text-[#8B92A3]'}`}>{t}</button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {tab === 'queue' && queue.map((t, i) => (
              <div key={t.id} className={`p-2 rounded text-sm ${i === idx ? 'bg-[#1A1D24]' : ''}`}>{t.title}</div>
            ))}
            {tab === 'lyrics' && lyrics.map((l, i) => (
              <button key={i} onClick={() => seek(l.time)} className={`block w-full text-left py-1 text-sm ${time >= l.time ? 'text-[#C6F466]' : 'text-[#8B92A3]'}`}>{l.text}</button>
            ))}
            {tab === 'comments' && (
              <div className="space-y-3">
                {user && (
                  <form onSubmit={async e => {
                    e.preventDefault();
                    const text = (e.target as any).text.value;
                    await fetch('/api/comments', { method: 'POST', body: JSON.stringify({ trackId: track?.id, text }) });
                    (e.target as any).reset();
                  }}>
                    <input name="text" placeholder="Add a comment..." className="w-full bg-[#1A1D24] border border-[#2A2E38] rounded px-3 py-2 text-sm" />
                  </form>
                )}
                {comments.map(c => (
                  <div key={c.id} className="text-sm"><b>{c.name}</b> <span className="text-[#5A6170] text-xs">{c.createdAt}</span><p>{c.text}</p></div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </main>

      {/* Player Bar */}
      <footer className="border-t border-[#2A2E38] flex items-center px-5 gap-4">
        <button onClick={prev}>⏮</button>
        <button onClick={playPause} className="w-10 h-10 bg-[#F5F5F7] text-[#0A0C10] rounded-full">{isPlaying ? '⏸' : '▶'}</button>
        <button onClick={next}>⏭</button>
        <span className="text-xs w-10">{fmt(time)}</span>
        <input type="range" min={0} max={duration} value={time} onChange={e => seek(+e.target.value)} className="flex-1" />
        <span className="text-xs w-10">{fmt(duration)}</span>
        <button onClick={download} className="text-xs px-3 py-1.5 border border-[#2A2E38] rounded">Download</button>
      </footer>

      {/* CMD+K */}
      {cmdOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-start justify-center pt-[20vh] z-50" onClick={() => setCmdOpen(false)}>
          <div className="w-full max-w-xl bg-[#1A1D24] border border-[#2A2E38] rounded-lg" onClick={e => e.stopPropagation()}>
            <input autoFocus placeholder="Ask AI, play track, or run command..." className="w-full bg-transparent p-4 outline-none border-b border-[#2A2E38]" />
          </div>
        </div>
      )}
    </div>
  );
                                     }
