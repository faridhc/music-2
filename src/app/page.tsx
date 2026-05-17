"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

// Icons
import {
  HiMagnifyingGlass, HiXMark, HiUser, HiMusicalNote,
  HiArrowLeft, HiFire, HiSparkles, HiHeart, HiQueueList,
  HiShieldCheck, HiCog6Tooth
} from "react-icons/hi2";

// Components
import SongCard from "@/components/SongCard";
import SongRow from "@/components/SongRow";

// Hooks & Data
import { useLibrary } from "@/hooks/useLibrary";
import { demoPlaylists, demoSongs } from "@/lib/demoData";
import { Song, Playlist } from "@/types";

// Animation Variants
const scrollVariants = {
  hidden: { opacity: 0, y: 35 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1] as const, // easeOutExpo
      staggerChildren: 0.08
    }
  }
};

export default function SinglePageApp() {
  const { likedSongs, playlists, isLoaded } = useLibrary();

  // Smooth scroll to hash on mount
  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        const timer = setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 300);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  return (
    <div className="min-h-screen text-[var(--color-text-main)] transition-colors duration-300">
      {/* Search Section */}
      <motion.section
        id="search"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={scrollVariants}
        className="p-6 md:p-8 max-w-7xl mx-auto border-b border-slate-100 dark:border-slate-800/40 scroll-mt-16 md:scroll-mt-20"
      >
        <SearchSection />
      </motion.section>

      {/* Trending Section */}
      <motion.section
        id="trending"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={scrollVariants}
        className="p-6 md:p-8 max-w-5xl mx-auto border-b border-slate-100 dark:border-slate-800/40 scroll-mt-16 md:scroll-mt-20"
      >
        <TrendingSection />
      </motion.section>

      {/* Discover Section */}
      <motion.section
        id="discover"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={scrollVariants}
        className="p-6 md:p-8 max-w-7xl mx-auto border-b border-slate-100 dark:border-slate-800/40 scroll-mt-16 md:scroll-mt-20"
      >
        <DiscoverSection />
      </motion.section>

      {/* Liked Songs Section */}
      <motion.section
        id="liked"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={scrollVariants}
        className="p-6 md:p-8 max-w-5xl mx-auto border-b border-slate-100 dark:border-slate-800/40 scroll-mt-16 md:scroll-mt-20"
      >
        <LikedSection likedSongs={likedSongs} isLoaded={isLoaded} />
      </motion.section>

      {/* Library Section */}
      <motion.section
        id="library"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={scrollVariants}
        className="p-6 md:p-8 max-w-7xl mx-auto scroll-mt-16 md:scroll-mt-20 pb-20"
      >
        <LibrarySection likedSongs={likedSongs} playlists={playlists} isLoaded={isLoaded} />
      </motion.section>
    </div>
  );
}

/* ==========================================
   🔍 SEARCH SECTION COMPONENT
   ========================================== */
function SearchSection() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"songs" | "authors">("songs");
  const [results, setResults] = useState<Song[]>([]);
  const [authorResults, setAuthorResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Author Profile State
  const [selectedAuthor, setSelectedAuthor] = useState<any | null>(null);
  const [authorTracks, setAuthorTracks] = useState<Song[]>([]);
  const [loadingAuthor, setLoadingAuthor] = useState(false);

  // Fetch Author Tracks
  useEffect(() => {
    if (!selectedAuthor) return;
    const fetchAuthorTracks = async () => {
      setLoadingAuthor(true);
      try {
        const hostRes = await axios.get("https://api.audius.co");
        const host = hostRes.data.data[0];
        const res = await axios.get(`${host}/v1/users/${selectedAuthor.id}/tracks?app_name=sonicwave`);
        
        let audiusSongs: Song[] = res.data.data.map((track: any) => ({
          _id: track.id,
          title: track.title,
          artistName: track.user.name,
          artist: "audius",
          duration: track.duration,
          plays: track.play_count || 0,
          coverImage: track.artwork?.["480x480"] || track.artwork?.["150x150"] || selectedAuthor.profile_picture?.["480x480"] || "https://images.unsplash.com/photo-1614149162883-504ce4d13909?auto=format&fit=crop&q=80&w=600",
          audioUrl: `${host}/v1/tracks/${track.id}/stream?app_name=sonicwave`,
          genre: track.genre,
          tags: [track.genre?.toLowerCase()].filter(Boolean),
          likes: [],
          isExplicit: false,
          license: "audius"
        }));
        
        audiusSongs.sort((a, b) => (b.plays || 0) - (a.plays || 0));
        setAuthorTracks(audiusSongs);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingAuthor(false);
      }
    };
    fetchAuthorTracks();
  }, [selectedAuthor]);

  // Debounced Search Fetching
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.trim() === "") {
        setResults([]);
        setAuthorResults([]);
        return;
      }

      setLoading(true);
      try {
        const hostRes = await axios.get("https://api.audius.co");
        const host = hostRes.data.data[0];

        if (activeTab === "authors") {
          const res = await axios.get(`${host}/v1/users/search?query=${encodeURIComponent(query)}&app_name=sonicwave`);
          setAuthorResults(res.data.data || []);
        } else {
          const res = await axios.get(`${host}/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=sonicwave`);
          let audiusSongs: Song[] = res.data.data.map((track: any) => ({
            _id: track.id,
            title: track.title,
            artistName: track.user.name,
            artist: "audius",
            duration: track.duration,
            plays: track.play_count || 0,
            coverImage: track.artwork?.["480x480"] || track.artwork?.["150x150"] || "https://images.unsplash.com/photo-1614149162883-504ce4d13909?auto=format&fit=crop&q=80&w=600",
            audioUrl: `${host}/v1/tracks/${track.id}/stream?app_name=sonicwave`,
            genre: track.genre,
            tags: [track.genre?.toLowerCase()].filter(Boolean),
            likes: [],
            isExplicit: false,
            license: "audius"
          }));

          audiusSongs.sort((a, b) => {
            const aTitle = a.title.toLowerCase();
            const bTitle = b.title.toLowerCase();
            const aIsRemix = aTitle.includes("remix") || aTitle.includes("bootleg");
            const bIsRemix = bTitle.includes("remix") || bTitle.includes("bootleg");
            if (aIsRemix && !bIsRemix) return 1;
            if (!aIsRemix && bIsRemix) return -1;
            return (b.plays || 0) - (a.plays || 0);
          });
          setResults(audiusSongs);
        }
      } catch (error) {
        console.error("Error fetching search results:", error);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query, activeTab]);

  if (selectedAuthor) {
    return (
      <div>
        <motion.button 
          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
          onClick={() => setSelectedAuthor(null)}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold mb-6 transition-colors"
        >
          <HiArrowLeft /> Back to Search
        </motion.button>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-6 mb-8 bg-[var(--color-surface)] dark:bg-slate-800/80 p-5 md:p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-300">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-700 ring-4 ring-indigo-50 dark:ring-slate-800 shadow-md flex-shrink-0 flex items-center justify-center">
            {selectedAuthor.profile_picture ? (
              <img src={selectedAuthor.profile_picture?.["480x480"] || selectedAuthor.profile_picture?.["150x150"]} alt={selectedAuthor.name} className="w-full h-full object-cover" />
            ) : (
              <HiUser className="text-4xl md:text-5xl text-slate-350 dark:text-slate-500" />
            )}
          </div>
          <div>
            <h1 className="text-2xl md:text-4xl font-bold text-[var(--color-text-main)]">{selectedAuthor.name}</h1>
            <p className="text-[var(--color-text-muted)] mt-1">{selectedAuthor.follower_count?.toLocaleString()} followers</p>
          </div>
        </motion.div>

        <h2 className="text-lg md:text-xl font-bold text-[var(--color-text-main)] mb-4 flex items-center gap-2">
          <HiMusicalNote className="text-indigo-500 dark:text-indigo-400" /> Top Tracks by {selectedAuthor.name}
        </h2>
        
        {loadingAuthor ? (
          <div className="py-16 flex justify-center"><div className="w-10 h-10 border-4 border-indigo-200 dark:border-slate-800 border-t-indigo-550 rounded-full animate-spin" /></div>
        ) : authorTracks.length > 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {authorTracks.map((song, i) => (
              <motion.div key={song._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <SongCard song={song} queue={authorTracks} index={i} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-16 bg-[var(--color-surface)] dark:bg-slate-800/80 rounded-2xl border border-slate-100 dark:border-slate-800"><p className="text-[var(--color-text-muted)]">No tracks found for this artist.</p></div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-main)]">Global Search</h1>
          <p className="text-xs md:text-sm text-[var(--color-text-muted)]">Search millions of songs and artists globally via Audius API</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6 max-w-2xl">
        <HiMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
        <input
          type="text" value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search songs, electronic, lofi, or artists..."
          className="w-full pl-12 pr-10 py-3 rounded-2xl bg-[var(--color-surface)] dark:bg-slate-800/85 border border-slate-200 dark:border-slate-700 text-[var(--color-text-main)] placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 shadow-sm text-sm font-medium transition-all duration-300"
        />
        {query && (
          <button onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <HiXMark className="text-lg" />
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-100 dark:border-slate-850 pb-4">
        <button
          onClick={() => setActiveTab("songs")}
          className={`px-4 py-2 rounded-full text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 ${
            activeTab === "songs" ? "bg-indigo-500 text-white shadow-md shadow-indigo-200 dark:shadow-none" : "bg-[var(--color-surface)] dark:bg-slate-800 text-[var(--color-text-muted)] hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200/85 dark:border-slate-700/60"
          }`}
        >
          <HiMusicalNote className="text-lg" /> Songs
        </button>
        <button
          onClick={() => setActiveTab("authors")}
          className={`px-4 py-2 rounded-full text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 ${
            activeTab === "authors" ? "bg-indigo-500 text-white shadow-md shadow-indigo-200 dark:shadow-none" : "bg-[var(--color-surface)] dark:bg-slate-800 text-[var(--color-text-muted)] hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200/85 dark:border-slate-700/60"
          }`}
        >
          <HiUser className="text-lg" /> Artists
        </button>
      </div>

      {/* Results Panel */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-16 flex justify-center">
            <div className="w-10 h-10 border-4 border-indigo-200 dark:border-slate-800 border-t-indigo-500 rounded-full animate-spin" />
          </motion.div>
        ) : activeTab === "authors" && authorResults.length > 0 ? (
          <motion.div key="authors" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {authorResults.map((author, i) => (
              <motion.div 
                key={author.id} 
                onClick={() => setSelectedAuthor(author)}
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }}
                className="bg-[var(--color-surface)] dark:bg-slate-800/90 p-4 rounded-2xl border border-slate-150 dark:border-slate-750 shadow-sm text-center hover:shadow-md transition-all duration-300 cursor-pointer group"
              >
                <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-tr from-indigo-100 to-violet-200 mx-auto mb-3 ring-4 ring-slate-50 dark:ring-slate-700 group-hover:ring-indigo-400/50 transition-all flex items-center justify-center shadow-inner">
                  {author.profile_picture ? (
                    <img src={author.profile_picture?.["150x150"] || author.profile_picture?.["480x480"]} alt={author.name} className="w-full h-full object-cover" />
                  ) : (
                    <HiUser className="text-3xl text-indigo-400" />
                  )}
                </div>
                <p className="font-bold text-[var(--color-text-main)] text-xs md:text-sm truncate">{author.name}</p>
                <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">{author.follower_count?.toLocaleString() || 0} followers</p>
              </motion.div>
            ))}
          </motion.div>
        ) : activeTab === "songs" && results.length > 0 ? (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {results.map((song, i) => (
              <motion.div key={song._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <SongCard song={song} queue={results} index={i} />
              </motion.div>
            ))}
          </motion.div>
        ) : query ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16 bg-[var(--color-surface)] dark:bg-slate-800/80 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm max-w-md mx-auto p-6 transition-colors duration-300">
            <HiMagnifyingGlass className="text-4xl text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-[var(--color-text-main)] font-bold text-base">No {activeTab} found</p>
          </motion.div>
        ) : (
          <motion.div key="start" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16 bg-[var(--color-surface)] dark:bg-slate-800/80 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm max-w-xl mx-auto p-8 transition-colors duration-300">
            <HiMagnifyingGlass className="text-5xl text-indigo-400/80 mx-auto mb-3 animate-pulse" />
            <h3 className="text-[var(--color-text-main)] font-bold text-lg md:text-xl">Search Global Music</h3>
            <p className="text-[var(--color-text-muted)] text-xs md:text-sm mt-1.5 max-w-md mx-auto">
              Search for your favorite electronic tracks, artists, remixes, and discover new songs to build your library.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================
   🔥 TRENDING SECTION COMPONENT
   ========================================== */
function TrendingSection() {
  const [sorted, setSorted] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const hostRes = await axios.get("https://api.audius.co");
        const host = hostRes.data.data[0];
        const res = await axios.get(`${host}/v1/tracks/trending?app_name=sonicwave&limit=30`);
        
        const tracks: Song[] = res.data.data.map((track: any) => ({
          _id: track.id,
          title: track.title,
          artistName: track.user.name,
          artist: "audius",
          duration: track.duration,
          plays: track.play_count || 0,
          coverImage: track.artwork?.["480x480"] || track.artwork?.["150x150"] || "https://images.unsplash.com/photo-1614149162883-504ce4d13909?auto=format&fit=crop&q=80&w=600",
          audioUrl: `${host}/v1/tracks/${track.id}/stream?app_name=sonicwave`,
          genre: track.genre,
          tags: [],
          likes: [],
          isExplicit: false,
          license: "audius"
        }));
        setSorted(tracks);
      } catch (e) {
        console.error("Error fetching trending tracks:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, []);

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-orange-400 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
          <HiFire className="text-white text-xl md:text-2xl" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-main)]">Trending</h1>
          <p className="text-xs md:text-sm text-[var(--color-text-muted)]">Most popular and played tracks right now globally</p>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Top 3 Highlight Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6">
            {sorted.slice(0, 3).map((song, i) => (
              <motion.div key={song._id}
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05 }}
                className="relative rounded-2xl overflow-hidden group cursor-pointer shadow-md hover:shadow-xl transition-all"
              >
                <img src={song.coverImage} alt={song.title} className="w-full h-40 md:h-44 object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                <div className="absolute top-3 left-3 w-7 h-7 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xs">#{i + 1}</span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 min-w-0">
                  <p className="text-white font-bold text-sm md:text-base truncate">{song.title}</p>
                  <p className="text-white/70 text-xs md:text-sm truncate mt-0.5">{song.artistName}</p>
                  <p className="text-white/45 text-[10px] mt-1">{song.plays.toLocaleString()} plays</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Full List Rows */}
          <div className="bg-[var(--color-surface)] dark:bg-slate-900/40 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 overflow-hidden transition-colors duration-300">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/80 flex items-center gap-4 text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              <span className="w-8 text-center">#</span>
              <span className="w-10"></span>
              <span className="flex-1">Title</span>
              <span className="hidden sm:block w-20 text-right">Plays</span>
              <span className="w-16 text-right">Duration</span>
              <span className="w-8"></span>
            </div>
            {sorted.map((song, i) => (
              <SongRow key={song._id} song={song} queue={sorted} index={i} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ==========================================
   ✨ DISCOVER SECTION COMPONENT
   ========================================== */
const categories = [
  { name: "Electronic", color: "from-violet-500 to-indigo-500", img: "https://images.unsplash.com/photo-1571974599782-87624638275e?auto=format&fit=crop&q=80&w=300" },
  { name: "Lo-Fi",      color: "from-emerald-500 to-teal-500",  img: "https://images.unsplash.com/photo-1519682577862-22b62b24e493?auto=format&fit=crop&q=80&w=300" },
  { name: "Hip-Hop",    color: "from-orange-500 to-red-500",     img: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=300" },
  { name: "Ambient",    color: "from-sky-500 to-blue-500",       img: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&q=80&w=300" },
  { name: "Jazz",       color: "from-amber-500 to-yellow-500",   img: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=300" },
  { name: "Classical",  color: "from-rose-500 to-pink-500",      img: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&q=80&w=300" },
];

function DiscoverSection() {
  const [shuffled, setShuffled] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDiscover = async () => {
      try {
        const hostRes = await axios.get("https://api.audius.co");
        const host = hostRes.data.data[0];
        const res = await axios.get(`${host}/v1/tracks/trending/underground?app_name=sonicwave&limit=12`);
        
        const tracks: Song[] = res.data.data.map((track: any) => ({
          _id: track.id,
          title: track.title,
          artistName: track.user.name,
          artist: "audius",
          duration: track.duration,
          plays: track.play_count || 0,
          coverImage: track.artwork?.["480x480"] || track.artwork?.["150x150"] || "https://images.unsplash.com/photo-1614149162883-504ce4d13909?auto=format&fit=crop&q=80&w=600",
          audioUrl: `${host}/v1/tracks/${track.id}/stream?app_name=sonicwave`,
          genre: track.genre,
          tags: [],
          likes: [],
          isExplicit: false,
          license: "audius"
        }));
        setShuffled(tracks);
      } catch (e) {
        console.error("Error fetching discover tracks:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchDiscover();
  }, []);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
          <HiSparkles className="text-white text-xl md:text-2xl" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-main)]">Discover</h1>
          <p className="text-xs md:text-sm text-[var(--color-text-muted)]">Explore trending underground items & select specific genres</p>
        </div>
      </div>

      {/* Genre Grid */}
      <div className="mb-10">
        <h2 className="text-base md:text-lg font-bold text-[var(--color-text-main)] mb-4">Browse by Genre</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat, i) => (
            <motion.div key={cat.name}
              initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }}
              whileHover={{ scale: 1.04, y: -2 }}
              className={`relative h-20 md:h-24 rounded-2xl overflow-hidden cursor-pointer shadow-md bg-gradient-to-br ${cat.color}`}
            >
              <img src={cat.img} alt={cat.name} className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-30 group-hover:scale-105 transition-transform" />
              <div className="absolute inset-0 flex items-end p-3">
                <span className="text-white font-bold text-xs md:text-sm">{cat.name}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Underground Tracks */}
      <div className="mb-10">
        <h2 className="text-base md:text-lg font-bold text-[var(--color-text-main)] mb-4 flex items-center gap-2">
          <HiMusicalNote className="text-indigo-500" /> Discover Underground Hits
        </h2>
        {loading ? (
          <div className="flex justify-center py-10"><div className="w-7 h-7 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {shuffled.map((song, i) => (
              <motion.div key={song._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <SongCard song={song} queue={shuffled} index={i} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Playlists */}
      <div>
        <h2 className="text-base md:text-lg font-bold text-[var(--color-text-main)] mb-4">Featured Playlists</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {demoPlaylists.map((pl, i) => (
            <motion.div key={pl._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              whileHover={{ y: -3 }}
              className="group rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer bg-[var(--color-surface)] dark:bg-slate-800/90 border border-slate-100 dark:border-slate-800/80">
              <div className="aspect-square relative overflow-hidden">
                <img src={pl.coverImage} alt={pl.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 min-w-0">
                  <p className="text-xs md:text-sm font-bold text-white truncate">{pl.name}</p>
                  <p className="text-[10px] text-white/70 mt-0.5">{pl.songCount} songs · {pl.genre}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================
   ❤️ LIKED SONGS SECTION COMPONENT
   ========================================== */
function LikedSection({ likedSongs, isLoaded }: { likedSongs: Song[]; isLoaded: boolean }) {
  if (!isLoaded) return <div className="py-10 flex justify-center"><div className="w-6 h-6 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-rose-450 to-pink-500 rounded-2xl flex items-center justify-center shadow-xl flex-shrink-0">
          <HiHeart className="text-white text-3xl md:text-4xl" />
        </div>
        <div>
          <p className="text-[10px] md:text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">My Vault</p>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-main)]">Liked Songs</h1>
          <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{likedSongs.length} tracks favorited</p>
        </div>
      </div>

      {likedSongs.length > 0 ? (
        <div className="bg-[var(--color-surface)] dark:bg-slate-900/40 rounded-2xl shadow-sm border border-slate-150 dark:border-slate-800/80 overflow-hidden transition-colors duration-300">
          {likedSongs.map((song, i) => (
            <SongRow key={song._id} song={song} queue={likedSongs} index={i} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-[var(--color-surface)] dark:bg-slate-800/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 border-dashed p-6 transition-colors duration-300">
          <HiHeart className="text-4xl text-slate-200 dark:text-slate-700 mx-auto mb-3" />
          <p className="text-[var(--color-text-main)] font-semibold text-base">Your liked songs appear here</p>
          <p className="text-[var(--color-text-muted)] text-xs mt-1">Tap the heart icon on any song to save it here.</p>
        </div>
      )}
    </div>
  );
}

/* ==========================================
   🎵 LIBRARY SECTION COMPONENT
   ========================================== */
function LibrarySection({ likedSongs, playlists, isLoaded }: { likedSongs: Song[]; playlists: Playlist[]; isLoaded: boolean }) {
  if (!isLoaded) return <div className="py-10 flex justify-center"><div className="w-6 h-6 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-indigo-500 to-sky-400 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
          <HiQueueList className="text-white text-xl md:text-2xl" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-main)]">Your Library</h1>
          <p className="text-xs md:text-sm text-[var(--color-text-muted)]">Manage your personal playlists and favorite audio creations</p>
        </div>
      </div>

      {/* Playlists Section */}
      <div className="mb-10">
        <h2 className="text-base md:text-lg font-bold text-[var(--color-text-main)] mb-4 flex items-center gap-2">
          <HiQueueList className="text-indigo-500" /> Playlists
        </h2>
        {playlists.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {playlists.map((pl, i) => (
              <motion.div key={pl._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                whileHover={{ y: -3 }}
                className="group rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer bg-[var(--color-surface)] dark:bg-slate-800/90 border border-slate-150 dark:border-slate-800/80">
                <div className="aspect-square relative overflow-hidden">
                  <img src={pl.coverImage} alt={pl.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 min-w-0">
                    <p className="text-xs md:text-sm font-bold text-white truncate">{pl.name}</p>
                    <p className="text-[10px] text-white/70 mt-0.5">{pl.songCount} songs</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-[var(--color-surface)] dark:bg-slate-800/40 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-850 border-dashed text-center">
            <p className="text-[var(--color-text-muted)] text-sm font-medium">You haven't created any playlists yet.</p>
          </div>
        )}
      </div>

      {/* Liked Songs Short-grid */}
      <div>
        <h2 className="text-base md:text-lg font-bold text-[var(--color-text-main)] mb-4 flex items-center gap-2">
          <HiMusicalNote className="text-sky-500" /> Favorites
        </h2>
        {likedSongs.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {likedSongs.slice(0, 4).map((song, i) => (
              <motion.div key={song._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <SongCard song={song} queue={likedSongs} index={i} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-[var(--color-surface)] dark:bg-slate-800/40 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-850 border-dashed text-center">
            <p className="text-[var(--color-text-muted)] text-sm font-medium">Liked songs will show up as easy-access cards here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
