import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, User, GitBranch, ExternalLink, MessageCircle, Mail, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { mergeProfile, DEFAULT_PROFILE } from '../utils/apiHelpers';

export const PublicLayout = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [profile, setProfile] = useState({ ...DEFAULT_PROFILE, social_links: { ...DEFAULT_PROFILE.social_links } });

  // Scroll handler to transition transparent navbar to solid dark navy
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);

    // Fetch public profile settings from NestJS API
    api.get('/profile')
      .then((res) => {
        if (res.data) setProfile(mergeProfile(res.data));
      })
      .catch((err) => console.log('Using default profile fallbacks:', err));

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Skills', path: '/skills' },
    { label: 'Journey', path: '/journey' },
    { label: 'Projects', path: '/projects' },
    { label: 'Strategy', path: '/strategy' },
    { label: 'Services', path: '/services' },
    { label: 'Blog', path: '/blog' },
    { label: 'Reviews', path: '/reviews' },
    { label: 'Contact', path: '/contact' }
  ];

  return (
    <div className="min-h-screen bg-[#060D18] text-[#dce3f3] flex flex-col font-sans select-none overflow-x-hidden antialiased">
      {/* ────────────────────────────────────────── NAVBAR ────────────────────────────────────────── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 h-[76px] flex items-center transition-all duration-500 ${isScrolled
            ? 'bg-[#060D18]/85 border-b border-cyan-950/80 backdrop-blur-lg shadow-[0_4px_30px_rgba(8,145,178,0.06)]'
            : 'bg-transparent border-b border-transparent'
          }`}
      >
        <div className="max-w-[1280px] w-full mx-auto px-6 sm:px-8 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#0891B2]/10 border border-[#0891B2]/30 flex items-center justify-center text-[#22D3EE] group-hover:border-[#22D3EE] transition-all duration-300">
              <span className="font-mono text-sm font-bold">&lt;/&gt;</span>
            </div>
            <div className="font-heading text-lg sm:text-xl font-extrabold tracking-tight text-[#f1f5f9] group-hover:text-[#22D3EE] transition-colors duration-300">
              {(profile.name || 'KHIZAR').split(' ')[0].toUpperCase()}
              <span className="text-[#22D3EE]"></span>
            </div>
          </Link>

          {/* Desktop Nav Links — centered */}
          <div className="hidden lg:flex flex-1 items-center justify-center gap-1 xl:gap-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `text-[12.5px] font-medium tracking-wide transition-all py-2 px-2.5 rounded-lg relative group ${isActive ? 'text-[#22D3EE] font-semibold bg-[#22D3EE]/5' : 'text-[#94A3B8] hover:text-[#f1f5f9] hover:bg-white/3'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span
                      className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] bg-[#22D3EE] shadow-[0_0_8px_#22D3EE] rounded-full transition-all duration-300 ${isActive ? 'w-4/5' : 'w-0 group-hover:w-4/5'
                        }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Header Actions */}
          <div className="hidden md:flex items-center gap-3 flex-shrink-0">
            {isAuthenticated ? (
              <Link
                to={user?.role === 'admin' ? '/admin/dashboard' : '/client/dashboard'}
                className="text-[13px] font-bold text-[#dce3f3] hover:text-[#22D3EE] flex items-center gap-2 border border-[#1E3A5F]/60 bg-[#0F2236]/40 hover:bg-[#0F2236]/90 px-4 py-2 rounded-xl transition duration-350"
              >
                <User className="w-4 h-4 text-[#22D3EE]" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <Link
                to="/client/login"
                className="text-[13px] font-bold text-[#94A3B8] hover:text-[#f1f5f9] flex items-center gap-1.5 px-3 py-2 transition duration-300"
              >
                <span>Client Access</span>
              </Link>
            )}
            <Link
              to="/start-project"
              className="text-[13px] font-bold text-[#060D18] bg-[#22D3EE] hover:bg-[#0891B2] hover:scale-[1.03] active:scale-[0.97] hover:shadow-[0_0_20px_rgba(34,211,238,0.3)] px-5 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Hire Me</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile Hamburguer */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-[#94A3B8] hover:text-[#f1f5f9] rounded-xl hover:bg-[#0F2236]/40 transition duration-300"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>


      {/* ────────────────────────────────────────── MOBILE DRAWER ────────────────────────────────────────── */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#060D18]/98 backdrop-blur-xl flex flex-col pt-24 px-6 lg:hidden">
          <div className="flex flex-col gap-3 overflow-y-auto flex-grow pb-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-bold text-slate-200 hover:text-[#22D3EE] py-2 transition border-b border-[#1E3A5F]/20 last:border-0"
              >
                {link.label}
              </Link>
            ))}
            <div className="h-[1px] bg-[#1E3A5F]/40 my-4" />

            <div className="flex flex-col gap-3 mt-auto">
              {isAuthenticated ? (
                <Link
                  to={user?.role === 'admin' ? '/admin/dashboard' : '/client/dashboard'}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center text-base font-bold text-slate-200 border border-[#1E3A5F]/60 bg-[#0F2236] py-3 rounded-xl hover:bg-[#152B42] transition flex items-center justify-center gap-2"
                >
                  <User className="w-5 h-5 text-[#22D3EE]" />
                  <span>Go to Portal Dashboard</span>
                </Link>
              ) : (
                <Link
                  to="/client/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center text-base font-bold text-[#94A3B8] hover:text-[#f1f5f9] border border-[#1E3A5F]/60 py-3 rounded-xl hover:bg-[#0F2236] transition"
                >
                  Client Login
                </Link>
              )}
              <Link
                to="/start-project"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-center text-base font-bold text-[#060D18] bg-[#22D3EE] py-3 rounded-xl transition flex items-center justify-center gap-2"
              >
                <span>Hire Me</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────── CONTENT OUTLET ────────────────────────────────────────── */}
      <main className="flex-grow pt-[76px]">
        <Outlet />
      </main>

      {/* ────────────────────────────────────────── FOOTER ────────────────────────────────────────── */}
      <footer className="bg-[#040912] border-t border-[#1E3A5F]/50 py-16 relative overflow-hidden">
        {/* Subtle Background Glows */}
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-[#0891B2]/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-indigo-900/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-14 relative z-10">
          {/* Column 1: Brand Info */}
          <div className="flex flex-col gap-5">
            <Link to="/" className="flex items-center gap-2 group w-fit">
              <div className="w-7 h-7 rounded-lg bg-[#0891B2]/10 border border-[#0891B2]/30 flex items-center justify-center text-[#22D3EE]">
                <span className="font-mono text-xs font-bold">&lt;/&gt;</span>
              </div>
              <div className="font-heading text-lg font-bold text-[#f1f5f9] tracking-tight">
                {(profile.name || 'KHIZAR').split(' ')[0].toUpperCase()}
                <span className="text-[#22D3EE]">.DEV</span>
              </div>
            </Link>
            <p className="text-[13.5px] text-[#94A3B8] leading-relaxed max-w-xs">
              {profile.bio || "Crafting high-performance web products, scalable API infrastructures, and intelligent UI experiences."}
            </p>
            <div className="flex items-center gap-3 mt-2">
              <a
                href={profile.social_links.github}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl border border-[#1E3A5F]/60 bg-[#070E1A] hover:border-[#22D3EE] hover:text-[#22D3EE] hover:-translate-y-1 hover:shadow-[0_0_12px_rgba(34,211,238,0.2)] transition-all duration-300 flex items-center justify-center text-[#94A3B8]"
              >
                <GitBranch className="w-4.5 h-4.5" />
              </a>
              <a
                href={profile.social_links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl border border-[#1E3A5F]/60 bg-[#070E1A] hover:border-[#22D3EE] hover:text-[#22D3EE] hover:-translate-y-1 hover:shadow-[0_0_12px_rgba(34,211,238,0.2)] transition-all duration-300 flex items-center justify-center text-[#94A3B8]"
              >
                <ExternalLink className="w-4.5 h-4.5" />
              </a>
              <a
                href={profile.social_links.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl border border-[#1E3A5F]/60 bg-[#070E1A] hover:border-[#22D3EE] hover:text-[#22D3EE] hover:-translate-y-1 hover:shadow-[0_0_12px_rgba(34,211,238,0.2)] transition-all duration-300 flex items-center justify-center text-[#94A3B8]"
              >
                <MessageCircle className="w-4.5 h-4.5" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold tracking-widest uppercase text-[#f1f5f9] border-l-2 border-[#22D3EE] pl-2.5">
              Explore
            </h4>
            <div className="flex flex-col gap-3">
              <Link to="/projects" className="text-[13.5px] text-[#94A3B8] hover:text-[#22D3EE] hover:translate-x-1 transition-all duration-300">Case Studies</Link>
              <Link to="/skills" className="text-[13.5px] text-[#94A3B8] hover:text-[#22D3EE] hover:translate-x-1 transition-all duration-300">Technical Stack</Link>
              <Link to="/journey" className="text-[13.5px] text-[#94A3B8] hover:text-[#22D3EE] hover:translate-x-1 transition-all duration-300">Journey Archive</Link>
              <Link to="/blog" className="text-[13.5px] text-[#94A3B8] hover:text-[#22D3EE] hover:translate-x-1 transition-all duration-300">Technical Blog</Link>
            </div>
          </div>

          {/* Column 3: Actions */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold tracking-widest uppercase text-[#f1f5f9] border-l-2 border-[#22D3EE] pl-2.5">
              Services
            </h4>
            <div className="flex flex-col gap-3">
              <Link to="/client/login" className="text-[13.5px] text-[#94A3B8] hover:text-[#22D3EE] hover:translate-x-1 transition-all duration-300">Client Portal</Link>
              <Link to="/start-project" className="text-[13.5px] text-[#94A3B8] hover:text-[#22D3EE] hover:translate-x-1 transition-all duration-300">Submit Request</Link>
              <Link to="/strategy" className="text-[13.5px] text-[#94A3B8] hover:text-[#22D3EE] hover:translate-x-1 transition-all duration-300">Workflow Strategy</Link>
            </div>
          </div>

          {/* Column 4: Contact & Availability */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold tracking-widest uppercase text-[#f1f5f9] border-l-2 border-[#22D3EE] pl-2.5">
              Availability
            </h4>
            <div className="flex flex-col gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#10B9810f] border border-[#10B98130] rounded-xl w-fit">
                <span className={`w-2 h-2 rounded-full ${profile.availability_status === 'available'
                    ? 'bg-[#10B981] animate-pulse'
                    : 'bg-amber-500'
                  }`} />
                <span className="text-xs font-mono font-semibold capitalize text-emerald-400">
                  {profile.availability_status === 'available' ? 'Available' : 'Limited Intake'}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-[13.5px] text-[#94A3B8]">
                <MapPin className="w-4 h-4 text-[#22D3EE] flex-shrink-0" />
                <span>{profile.location || 'Remote'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13.5px] text-[#94A3B8] hover:text-[#22D3EE] transition-colors duration-300">
                <Mail className="w-4 h-4 text-[#22D3EE] flex-shrink-0" />
                <a href={`mailto:${profile.email}`}>{profile.email || 'contact@khizar.dev'}</a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 border-t border-[#1E3A5F]/20 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
          <p className="text-xs text-[#64748B]">
            &copy; {new Date().getFullYear()} {profile.name || 'Khizar'}. Developed with meticulous attention to detail.
          </p>
          <div className="flex gap-5 font-mono text-[10px] tracking-widest text-[#475569]">
            <span>EST. 2018</span>
            <span>·</span>
            <span>V4.1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
