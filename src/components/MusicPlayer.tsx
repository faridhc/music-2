"use client";
import { motion } from "framer-motion";
import { useAudio } from "@/context/AudioContext";
import { HiPlay, HiPause, HiForward, HiBackward, HiArrowPath, HiArrowsRightLeft, HiSpeakerWave, HiSpeakerXMark } from "react-icons/hi2";
import { useCallback } from "react";

const fmt = (s: number) => { 
  if (!s || isNaN(s)) return "0:00"; 
  return `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,"0")}`; 
};

export default function MusicPlayer() {
  const { 
    currentSong, isPlaying, progress, duration, volume, isMuted, shuffle, repeat,
    togglePlayPause, nextSong, prevSong, seek, setVolume, toggleMute, toggleShuffle, toggleRepeat 
  } = useAudio();

  const pct = duration > 0 ? (progress / duration) * 100 : 0;

  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    seek(((e.clientX - rect.left) / rect.width) * duration);
  }, [duration, seek]);

  if (!currentSong) return null;

  return (
    <motion.div 
      initial={{ y: 100, opacity: 0 }} 
      animate={{ y: 0, opacity: 1 }}
      className="fixed z-50 backdrop-blur-xl border-slate-200 dark:border-slate-800 shadow-2xl transition-all duration-300
        /* Desktop */
        md:bottom-0 md:left-0 md:right-0 md:rounded-none md:border-t md:bg-white/95 md:dark:bg-slate-950/95 md:px-6 md:py-3.5
        
        /* Mobile Portrait */
        portrait:bottom-20 portrait:left-4 portrait:right-4 portrait:rounded-2xl portrait:border portrait:bg-white/90 portrait:dark:bg-slate-900/90 portrait:px-4 portrait:py-2.5
        
        /* Mobile Landscape */
        landscape:bottom-0 landscape:left-16 landscape:right-0 landscape:rounded-none landscape:border-t landscape:bg-white/95 landscape:dark:bg-slate-950/95 landscape:px-4 landscape:py-1.5 landscape:h-12
      "
    >
      {/* Seek Bar */}
      <div className="w-full h-1 bg-slate-200 dark:bg-slate-700/80 rounded-full cursor-pointer mb-2.5 landscape:mb-1 group" onClick={handleSeek}>
        <div className="h-full bg-gradient-to-r from-indigo-500 to-sky-400 rounded-full relative" style={{ width: `${pct}%` }}>
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-indigo-500 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>
      
      <div className="flex items-center justify-between gap-3 h-full">
        {/* Song Info */}
        <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-0">
          <div className="relative flex-shrink-0">
            <img 
              src={currentSong.coverImage} 
              alt={currentSong.title} 
              className="w-10 h-10 md:w-12 md:h-12 landscape:w-8 landscape:h-8 rounded-lg md:rounded-xl object-cover shadow-md" 
            />
            {isPlaying && (
              <div className="absolute inset-0 rounded-lg md:rounded-xl bg-black/25 flex items-center justify-center landscape:hidden">
                <div className="flex gap-0.5 items-end h-3">
                  {[1,2,3].map(i => (
                    <motion.div 
                      key={i} 
                      className="w-0.5 bg-white rounded-full"
                      animate={{ height: ["40%","100%","40%"] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }} 
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{currentSong.title}</p>
            <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 landscape:hidden md:block">{currentSong.artistName}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
          <button 
            onClick={toggleShuffle} 
            className={`p-1.5 rounded-full transition-colors portrait:block landscape:hidden md:block ${
              shuffle ? "text-indigo-500" : "text-slate-450 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            <HiArrowsRightLeft className="text-sm md:text-base" />
          </button>
          
          <button 
            onClick={prevSong} 
            className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
          >
            <HiBackward className="text-lg md:text-xl" />
          </button>
          
          <motion.button 
            whileTap={{ scale: 0.9 }} 
            onClick={togglePlayPause}
            className="w-9 h-9 md:w-11 md:h-11 bg-gradient-to-br from-indigo-500 to-sky-400 rounded-full flex items-center justify-center shadow-md text-white hover:brightness-105 transition-all"
          >
            {isPlaying ? <HiPause className="text-lg md:text-xl" /> : <HiPlay className="text-lg md:text-xl ml-0.5" />}
          </motion.button>
          
          <button 
            onClick={nextSong} 
            className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
          >
            <HiForward className="text-lg md:text-xl" />
          </button>
          
          <button 
            onClick={toggleRepeat}
            className={`p-1.5 rounded-full relative transition-colors portrait:block landscape:hidden md:block ${
              repeat !== "none" ? "text-indigo-500" : "text-slate-455 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            <HiArrowPath className="text-sm md:text-base" />
            {repeat === "one" && (
              <span className="absolute -top-0.5 -right-0.5 text-[8px] font-bold bg-indigo-500 text-white rounded-full w-3 h-3 flex items-center justify-center">1</span>
            )}
          </button>
        </div>

        {/* Volume & Details (Desktop Only) */}
        <div className="flex items-center gap-3 flex-1 justify-end">
          <span className="text-xs text-slate-400 dark:text-slate-500 hidden xl:block tabular-nums">
            {fmt(progress)} / {fmt(duration)}
          </span>
          <div className="hidden md:flex items-center gap-2">
            <button onClick={toggleMute} className="text-slate-450 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
              {isMuted || volume === 0 ? <HiSpeakerXMark className="text-lg" /> : <HiSpeakerWave className="text-lg" />}
            </button>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={isMuted ? 0 : volume}
              onChange={e => setVolume(parseFloat(e.target.value))} 
              className="w-20 h-1 accent-indigo-500 cursor-pointer bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none" 
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
