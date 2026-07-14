import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ChevronRight, Home, Sparkles } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="bg-[#060B13] min-h-screen text-[#F8FAFC] flex flex-col justify-center items-center px-4 relative overflow-hidden select-none">
      {/* Decorative Cyan Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />

      <div className="text-center space-y-6 max-w-md z-10 animate-in fade-in zoom-in duration-500">
        <div className="flex justify-center mb-2">
          <span className="w-16 h-16 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 shadow-xl shadow-cyan-500/10">
            <HelpCircle className="w-8 h-8" />
          </span>
        </div>
        
        <div className="space-y-2">
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-400 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> 404 ERROR RESOLUTION
          </div>
          <h1 className="text-5xl font-black tracking-tight text-white">Lost In Space</h1>
          <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            The database node, route URL, or portfolio resource you are querying does not exist in our active routing table.
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 border border-cyan-400 text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-full shadow-lg shadow-blue-500/20 hover:scale-102 transition duration-300"
          >
            <Home className="w-4 h-4" /> Go Home
          </Link>
          <Link
            to="/contact"
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-[#0B1524]/60 border border-slate-800 text-slate-400 hover:text-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition duration-300"
          >
            Report Bug <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
