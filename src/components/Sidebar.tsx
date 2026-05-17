"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import {
  HiMagnifyingGlass, HiMusicalNote, HiHeart,
  HiFire, HiGlobeAlt, HiCog6Tooth, HiShieldCheck,
  HiSun, HiMoon,
} from "react-icons/hi2";

const navLinks = [
  { href: "#search",   label: "Search",    icon: HiMagnifyingGlass },
  { href: "#trending", label: "Trending",  icon: HiFire },
  { href: "#discover", label: "Discover",  icon: HiGlobeAlt },
  { href: "#liked",    label: "Liked Songs",icon: HiHeart },
  { href: "#library",  label: "Library",   icon: HiMusicalNote },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeSection, setActiveSection] = useState("search");

  useEffect(() => {
    setMounted(true);
  }, []);

  // IntersectionObserver Scroll Spy
  useEffect(() => {
    if (pathname !== "/") return;

    const sections = ["search", "trending", "discover", "liked", "library"];
    
    // Tiny delay to ensure DOM nodes are fully rendered before observing
    const timer = setTimeout(() => {
      const scrollContainer = document.getElementById("main-content");
      const observers = sections.map((id) => {
        const el = document.getElementById(id);
        if (!el) return null;

        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          },
          {
            root: scrollContainer,
            // Triggers when section occupies upper-middle of view
            rootMargin: "-15% 0px -55% 0px",
            threshold: 0,
          }
        );
        observer.observe(el);
        return { observer, el };
      });

      return () => {
        observers.forEach((item) => {
          if (item) item.observer.unobserve(item.el);
        });
      };
    }, 500);

    return () => clearTimeout(timer);
  }, [pathname]);

  const handleNavClick = (href: string, e: React.MouseEvent) => {
    if (href.startsWith("#")) {
      const id = href.replace("#", "");
      const element = document.getElementById(id);
      if (element) {
        e.preventDefault();
        element.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveSection(id);
      }
    }
  };

  return (
    <>
      {/* Sidebar for Desktop & Mobile Landscape */}
      <div className="bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-screen flex-col p-3 md:p-4 flex-shrink-0 transition-all duration-300 hidden md:flex portrait:hidden landscape:flex w-16 md:w-64">
        {/* Brand */}
        <div className="flex items-center gap-3 px-1 md:px-2 mb-8 mt-2 justify-center md:justify-start">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <HiMusicalNote className="text-white text-xl" />
          </div>
          <span className="font-bold text-xl text-slate-800 dark:text-slate-100 tracking-tight hidden md:block">SonicWave</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1">
          {navLinks.map((link) => {
            const sectionId = link.href.replace("#", "");
            const isActive = activeSection === sectionId && pathname === "/";
            return (
              <a key={link.href} href={pathname === "/" ? link.href : `/${link.href}`} onClick={(e) => handleNavClick(link.href, e)}>
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer justify-center md:justify-start ${
                    isActive 
                      ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700/50 font-semibold" 
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <link.icon className={`text-xl flex-shrink-0 ${isActive ? "text-indigo-500" : ""}`} />
                  <span className="text-sm hidden md:block truncate">{link.label}</span>
                </div>
              </a>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="mt-auto space-y-1 pt-4 border-t border-slate-200 dark:border-slate-800">
          {/* Dark Mode Toggle */}
          {mounted && (
            <div 
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all cursor-pointer group justify-center md:justify-between"
            >
              <div className="flex items-center gap-3 justify-center md:justify-start">
                {theme === "dark" ? (
                  <HiSun className="text-xl text-amber-500 animate-pulse flex-shrink-0" />
                ) : (
                  <HiMoon className="text-xl text-indigo-500 flex-shrink-0" />
                )}
                <span className="text-sm font-medium hidden md:block">Dark Mode</span>
              </div>
              <div className="w-9 h-5 bg-slate-200 dark:bg-slate-700 rounded-full p-0.5 transition-colors relative hidden md:block">
                <div className={`w-4 h-4 bg-white dark:bg-indigo-400 rounded-full shadow-md transform duration-250 ${
                  theme === "dark" ? "translate-x-4" : "translate-x-0"
                }`} />
              </div>
            </div>
          )}

          <Link href="/admin">
            <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer justify-center md:justify-start ${
              pathname === "/admin" 
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700/50 font-semibold"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}>
              <HiShieldCheck className="text-xl flex-shrink-0" />
              <span className="text-sm font-medium hidden md:block">Admin</span>
            </div>
          </Link>
          <Link href="/settings">
            <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer justify-center md:justify-start ${
              pathname === "/settings" 
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700/50 font-semibold"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}>
              <HiCog6Tooth className="text-xl flex-shrink-0" />
              <span className="text-sm font-medium hidden md:block">Settings</span>
            </div>
          </Link>
        </div>
      </div>

      {/* Bottom Nav Bar for Mobile Portrait */}
      <div className="fixed bottom-0 left-0 right-0 h-16 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-t border-slate-200/50 dark:border-slate-800/50 flex items-center justify-around md:hidden portrait:flex landscape:hidden shadow-[0_-8px_30px_rgba(0,0,0,0.05)] transition-colors duration-300">
        {navLinks.map((link) => {
          const sectionId = link.href.replace("#", "");
          const isActive = activeSection === sectionId && pathname === "/";
          return (
            <a 
              key={link.href} 
              href={pathname === "/" ? link.href : `/${link.href}`}
              onClick={(e) => handleNavClick(link.href, e)}
              className="flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all"
            >
              <link.icon className={`text-xl transition-transform duration-200 ${
                isActive 
                  ? "text-indigo-600 dark:text-indigo-400 scale-110 font-bold" 
                  : "text-slate-400 dark:text-slate-500 hover:text-slate-650"
              }`} />
              <span className={`text-[9px] mt-0.5 font-medium transition-colors ${
                isActive 
                  ? "text-indigo-600 dark:text-indigo-400 font-semibold" 
                  : "text-slate-450 dark:text-slate-500"
              }`}>{link.label.split(" ")[0]}</span>
            </a>
          );
        })}
      </div>
    </>
  );
}
