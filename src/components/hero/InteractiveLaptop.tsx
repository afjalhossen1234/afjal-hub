import React from 'react';
import { Shield, Lock, Globe, Sparkles } from 'lucide-react';

export const InteractiveLaptop: React.FC = () => {
  return (
    <div className="relative w-full max-w-[500px] h-[360px] sm:h-[420px] flex items-center justify-center select-none">
      
      {/* Background Ambient Radial Glow */}
      <div className="absolute w-72 h-72 rounded-full bg-gradient-to-tr from-cyan-500/25 via-blue-600/30 to-purple-600/25 blur-3xl -z-10 animate-pulse-glow" />

      {/* Orbital Glowing Ellipse Rings (Reference Image match) */}
      <div className="absolute w-[440px] h-[210px] rounded-[100%] border border-cyan-400/40 shadow-glow-cyan animate-orbit pointer-events-none -rotate-12" />
      <div className="absolute w-[400px] h-[190px] rounded-[100%] border border-purple-500/35 shadow-glow-purple animate-orbit-reverse pointer-events-none rotate-6" />

      {/* Floating Service Badge: Google */}
      <div className="absolute -top-2 right-12 z-20 animate-float shadow-glow-cyan">
        <div className="w-12 h-12 rounded-2xl bg-slate-900/90 border border-cyan-400/50 p-2.5 backdrop-blur-md flex items-center justify-center transform hover:scale-110 transition-transform cursor-pointer">
          <svg className="w-full h-full" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
          </svg>
        </div>
      </div>

      {/* Floating Service Badge: YouTube */}
      <div className="absolute top-16 -left-2 z-20 animate-float-reverse shadow-glow-purple">
        <div className="w-12 h-12 rounded-2xl bg-slate-900/90 border border-rose-500/50 p-2.5 backdrop-blur-md flex items-center justify-center transform hover:scale-110 transition-transform cursor-pointer">
          <svg className="w-full h-full text-red-500 fill-current" viewBox="0 0 24 24">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
          </svg>
        </div>
      </div>

      {/* Floating Service Badge: ChatGPT */}
      <div className="absolute top-36 -left-6 z-20 animate-float shadow-glow-cyan">
        <div className="w-11 h-11 rounded-2xl bg-[#091524]/90 border border-emerald-400/50 p-2 backdrop-blur-md flex items-center justify-center transform hover:scale-110 transition-transform cursor-pointer">
          <div className="w-full h-full rounded-full bg-emerald-500/20 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-emerald-400 animate-spin-slow" />
          </div>
        </div>
      </div>

      {/* Floating Service Badge: Web Globe */}
      <div className="absolute bottom-20 -left-1 z-20 animate-float-reverse">
        <div className="w-11 h-11 rounded-2xl bg-slate-900/90 border border-cyan-400/50 p-2 backdrop-blur-md flex items-center justify-center transform hover:scale-110 transition-transform cursor-pointer shadow-glow-cyan">
          <Globe className="w-5 h-5 text-cyan-300" />
        </div>
      </div>

      {/* Floating Security Shield Badge (Matching bottom-right of laptop in Reference Image) */}
      <div className="absolute bottom-6 right-2 sm:right-6 z-30 animate-float shadow-glow-blue">
        <div className="relative w-16 h-18 sm:w-20 sm:h-22 rounded-2xl bg-gradient-to-b from-blue-600/80 to-cyan-500/80 p-[2px] backdrop-blur-md">
          <div className="w-full h-full bg-[#050C1F]/90 rounded-[14px] flex flex-col items-center justify-center p-2">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-cyan-400/40 flex items-center justify-center mb-1">
              <Shield className="w-5 h-5 text-cyan-300" />
            </div>
            <div className="flex items-center gap-1">
              <Lock className="w-3 h-3 text-cyan-400" />
              <span className="text-[9px] font-bold text-cyan-200">Secure</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Isometric Cyber Laptop (Pure CSS / HTML / Vector) */}
      <div className="relative w-[340px] sm:w-[410px] transform perspective-1000 rotate-y-[-10deg] rotate-x-[8deg] transition-transform duration-500 hover:rotate-y-[-4deg] hover:rotate-x-[4deg]">
        
        {/* Laptop Display Top Lid */}
        <div className="relative mx-auto w-[290px] sm:w-[350px] h-[190px] sm:h-[225px] rounded-t-2xl bg-gradient-to-b from-slate-800 to-slate-950 p-[3px] shadow-[0_0_35px_rgba(0,245,255,0.35)] border-t border-x border-cyan-400/60">
          
          {/* Bezel Camera */}
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center">
            <div className="w-0.5 h-0.5 bg-cyan-400 rounded-full"></div>
          </div>

          {/* Screen Display Content */}
          <div className="w-full h-full rounded-t-xl bg-[#040817] p-4 flex flex-col items-center justify-center relative overflow-hidden">
            
            {/* Screen Neon Background Grid & Glow */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e3a8a_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-cyan-950/40 via-transparent to-transparent"></div>

            {/* Glowing Brand Mark on Screen (Matching Reference Image) */}
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 p-[2px] shadow-glow-cyan mb-2">
                <div className="w-full h-full bg-[#030712] rounded-[10px] flex items-center justify-center">
                  <span className="text-2xl font-black bg-gradient-to-r from-cyan-300 to-purple-400 bg-clip-text text-transparent">
                    A
                  </span>
                </div>
              </div>

              <h2 className="text-base sm:text-lg font-black text-white tracking-wide">
                Afjal Hub
              </h2>
              <p className="text-[10px] sm:text-xs text-cyan-300 font-semibold tracking-wider uppercase mt-0.5">
                All in One Platform
              </p>
            </div>

            {/* Glowing horizontal laser line on screen */}
            <div className="absolute bottom-2 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
          </div>
        </div>

        {/* Laptop Hinge */}
        <div className="mx-auto w-[310px] sm:w-[370px] h-3 bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 rounded-sm border-x border-slate-600"></div>

        {/* Laptop Base Keyboard Deck */}
        <div className="relative mx-auto w-[330px] sm:w-[395px] h-5 rounded-b-xl bg-gradient-to-b from-slate-800 to-slate-950 border border-slate-700 shadow-[0_12px_25px_rgba(0,0,0,0.8)] flex items-center justify-center">
          {/* Front Opening Notch */}
          <div className="w-16 h-1 rounded-full bg-slate-600/80 mb-2"></div>
          {/* Underglow LED strip */}
          <div className="absolute -bottom-1 left-4 right-4 h-1.5 bg-cyan-400/80 blur-sm rounded-full"></div>
        </div>

      </div>

    </div>
  );
};
