import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track } from '../types';

const DUMMY_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Cybernetic Echoes',
    artist: 'AI Synth Division',
    url: 'https://cdn.pixabay.com/audio/2022/03/10/audio_c8c8a1694b.mp3', // Synthwave placeholder
    cover: 'https://picsum.photos/seed/cyber/400/400',
  },
  {
    id: '2',
    title: 'Neon Drift',
    artist: 'Vapor Core',
    url: 'https://cdn.pixabay.com/audio/2022/01/21/audio_24e0300ef6.mp3', // Lo-fi electronic
    cover: 'https://picsum.photos/seed/neon/400/400',
  },
  {
    id: '3',
    title: 'Bitstream Pulse',
    artist: 'Data Flow',
    url: 'https://cdn.pixabay.com/audio/2022/10/24/audio_3d9804867d.mp3', // Techno pulse
    cover: 'https://picsum.photos/seed/pulse/400/400',
  },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleEnded = () => {
    handleNext();
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="glass-panel p-6 rounded-3xl neon-border-magenta w-full max-w-sm">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      <div className="flex flex-col items-center gap-4">
        <motion.div
          key={currentTrack.id}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative w-48 h-48 rounded-2xl overflow-hidden shadow-2xl"
        >
          <img
            src={currentTrack.cover}
            alt={currentTrack.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
             {isPlaying && (
               <div className="flex gap-1 items-end h-6">
                 {[1, 2, 3, 4].map((i) => (
                   <motion.div
                     key={i}
                     animate={{ height: ['20%', '100%', '20%'] }}
                     transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                     className="w-1 bg-magenta-500 rounded-full bg-fuchsia-500 shadow-[0_0_8px_#f5d0fe]"
                   />
                 ))}
               </div>
             )}
          </div>
        </motion.div>

        <div className="text-center">
          <h3 
            className="font-digital font-bold text-2xl neon-text-magenta text-glitch"
            data-text={currentTrack.title}
          >
            {currentTrack.title}
          </h3>
          <p className="font-mono text-xs text-white/50 uppercase tracking-widest">{currentTrack.artist}</p>
        </div>

        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
          <motion.div
            className="h-full bg-fuchsia-500 shadow-[0_0_10px_#f5d0fe]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center gap-6 mt-2">
          <button
            onClick={handlePrev}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white"
          >
            <SkipBack size={24} />
          </button>
          <button
            onClick={togglePlay}
            className="w-16 h-16 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full transition-all border border-white/20 neon-border-magenta"
          >
            {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} className="ml-1" fill="currentColor" />}
          </button>
          <button
            onClick={handleNext}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white"
          >
            <SkipForward size={24} />
          </button>
        </div>

        <div className="flex items-center gap-2 w-full px-4 text-white/30">
          <Volume2 size={16} />
          <div className="h-[2px] flex-1 bg-white/10 rounded-full relative">
            <div className="absolute left-0 top-0 h-full w-2/3 bg-white/30 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
