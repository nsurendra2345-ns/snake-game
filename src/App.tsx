import { useState } from 'react';
import { motion } from 'motion/react';
import { Music, Gamepad2, Info } from 'lucide-react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [totalScore, setTotalScore] = useState(0);

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col font-sans">
      {/* Background Grid & Effects */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[#050505]" />
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(#222 1px, transparent 1px), linear-gradient(90deg, #222 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }}
        />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-cyan-500/5 via-transparent to-fuchsia-500/5" />
        
        {/* Animated Background Blobs */}
        <motion.div 
          animate={{ scale: [1, 1.2, 1], x: [0, 50, 0], y: [0, -50, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-1/4 -left-20 w-96 h-96 bg-cyan-500/10 blur-[100px] rounded-full"
        />
        <motion.div 
          animate={{ scale: [1.2, 1, 1.2], x: [0, -30, 0], y: [0, 40, 0] }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute bottom-1/4 -right-20 w-80 h-80 bg-fuchsia-500/10 blur-[100px] rounded-full"
        />
      </div>

      {/* Header */}
      <header className="relative z-10 w-full p-6 flex items-center justify-between border-b border-white/5 glass-panel">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.6)]">
            <Gamepad2 size={24} className="text-black" />
          </div>
          <div>
            <h1 
              className="text-2xl font-digital font-black tracking-tighter uppercase neon-text-cyan flex items-center gap-2 text-glitch"
              data-text="NEON BITS"
            >
              NEON <span className="text-white/20">BITS</span>
            </h1>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">Arcade & Audio Fusion</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <nav className="flex items-center gap-6 text-xs font-mono uppercase tracking-widest text-white/50">
            <a href="#" className="hover:text-cyan-400 transition-colors">Arcade</a>
            <a href="#" className="hover:text-fuchsia-400 transition-colors">Mixer</a>
            <a href="#" className="hover:text-white transition-colors">Lab</a>
          </nav>
          <div className="h-4 w-[1px] bg-white/20" />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]" />
            <span className="text-[10px] font-mono text-white/60">SYSTEM ONLINE</span>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 max-w-7xl mx-auto w-full">
        {/* Left/Center: Game Stage */}
        <div className="lg:col-span-8 flex flex-col justify-center items-center">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="w-full flex flex-col items-center"
          >
            <SnakeGame onScoreUpdate={setTotalScore} />
          </motion.div>
        </div>

        {/* Right: Music Player */}
        <div className="lg:col-span-4 flex flex-col justify-center">
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col gap-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <Music className="text-fuchsia-400" size={20} />
              <h2 className="text-sm font-mono uppercase tracking-[0.2em] text-fuchsia-400 font-bold">Now Broadcasting</h2>
            </div>
            
            <MusicPlayer />

            <div className="glass-panel p-4 rounded-2xl border-white/5 mt-4">
              <div className="flex items-start gap-3">
                <Info size={16} className="text-white/30 mt-1" />
                <p className="text-[10px] font-mono text-white/40 leading-relaxed uppercase tracking-wide">
                  HINT: EAT THE NEON ORBS TO INCREASE YOUR AMPLITUDE BUT BEWARE OF THE EDGE OF THE FREQUENCY.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 p-4 border-t border-white/5 flex items-center justify-center text-[10px] font-mono whitespace-nowrap text-white/20 tracking-[0.4em] uppercase">
        © 2026 DIGITAL NEON CORE // VERSION 1.0.4 // BUFFERING...
      </footer>
    </div>
  );
}
