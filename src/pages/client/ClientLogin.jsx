import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, Shield, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const ClientLogin = () => {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({
        x: (e.clientX - window.innerWidth / 2) * 0.008,
        y: (e.clientY - window.innerHeight / 2) * 0.008,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Please enter your email and password.'); return; }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role !== 'client') {
        setError('This portal is for clients only. Use the admin login instead.');
        setLoading(false);
        return;
      }
      if (!user.first_login_complete) {
        navigate('/client/forced-password-reset', { replace: true });
      } else {
        addToast(`Welcome back, ${user.name || 'Client'}!`, 'success');
        navigate('/client/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0c141f] flex items-center justify-center p-6 overflow-hidden"
      style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* Dot matrix background */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(rgba(30, 58, 95, 0.3) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        backgroundPosition: `${mousePos.x}px ${mousePos.y}px`,
        transition: 'background-position 0.1s ease',
      }} />

      {/* Atmospheric gradient overlay */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-[#0c141f] via-[#070e19] to-[#0c141f] opacity-90" />

      {/* Floating glow orbs */}
      <div className="absolute top-20 left-[15%] w-64 h-64 bg-[#6cd3f7]/5 rounded-full blur-[100px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-20 right-[15%] w-80 h-80 bg-[#2fd9f4]/5 rounded-full blur-[120px] animate-pulse pointer-events-none" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/2 left-1/4 w-40 h-40 bg-[#044dd3]/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-[440px]">

        {/* Brand Header */}
        <div className="flex flex-col items-center mb-10">
          <Link to="/" className="group">
            <div className="w-16 h-16 mb-4 rounded-xl p-0.5 bg-gradient-to-br from-[#1E3A5F] to-transparent border border-[#3e484d] flex items-center justify-center overflow-hidden group-hover:border-[#6cd3f7]/40 transition-colors">
              <div className="w-full h-full rounded-[10px] bg-gradient-to-br from-[#6cd3f7] to-[#044dd3] flex items-center justify-center">
                <span className="text-[#001f28] font-extrabold text-2xl" style={{ fontFamily: "'Syne', sans-serif" }}>K</span>
              </div>
            </div>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-[#6cd3f7]" style={{ fontFamily: "'Syne', sans-serif" }}>
            Client Portal
          </h1>
          <p className="text-xs font-mono text-[#bdc8ce] uppercase tracking-[0.2em] mt-1">
            Project Control Center
          </p>
        </div>

        {/* Auth Glass Card */}
        <div className="rounded-2xl border border-[#1E3A5F] p-8 relative overflow-hidden transition-all duration-500 hover:border-[#6cd3f7]/30"
          style={{ backdropFilter: 'blur(12px)', background: 'rgba(15, 34, 54, 0.85)', boxShadow: '0 0 20px rgba(8, 145, 178, 0.08)' }}>

          {/* Top accent line */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#6cd3f7]/40 to-transparent" />

          <header className="mb-7">
            <h2 className="text-xl font-bold text-[#F1F5F9] mb-1.5" style={{ fontFamily: "'Syne', sans-serif" }}>Access Portal</h2>
            <p className="text-sm text-[#94A3B8]">Enter your credentials to manage your project workspace.</p>
          </header>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-950/40 border border-rose-800/40 text-rose-300 text-sm font-semibold flex items-start gap-2.5">
              <Shield className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" id="loginForm">

            {/* Email */}
            <div className="space-y-2">
              <label htmlFor="email" className="flex items-center gap-2 text-xs font-mono text-[#bdc8ce] uppercase tracking-widest">
                <span className="w-4 h-4 text-[#6cd3f7]">@</span>
                Email Address
              </label>
              <div className="relative group">
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                  autoComplete="email"
                  placeholder="name@company.com"
                  className="w-full bg-[#070e19] border border-[#1E3A5F] rounded-xl px-4 py-3.5 text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:ring-2 focus:ring-[#6cd3f7]/20 focus:border-[#6cd3f7] transition-all text-sm"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="flex items-center gap-2 text-xs font-mono text-[#bdc8ce] uppercase tracking-widest">
                  <Lock className="w-3.5 h-3.5 text-[#6cd3f7]" />
                  Password
                </label>
                <span className="text-[10px] font-mono text-[#6cd3f7] uppercase tracking-wider cursor-pointer hover:underline">
                  Forgot?
                </span>
              </div>
              <div className="relative group">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  className="w-full bg-[#070e19] border border-[#1E3A5F] rounded-xl px-4 py-3.5 pr-12 text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:ring-2 focus:ring-[#6cd3f7]/20 focus:border-[#6cd3f7] transition-all text-sm"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#bdc8ce] hover:text-[#6cd3f7] transition-colors">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-3">
              <input
                id="remember"
                type="checkbox"
                checked={form.remember}
                onChange={e => setForm({ ...form, remember: e.target.checked })}
                className="w-4 h-4 rounded border-[#1E3A5F] bg-[#070e19] text-[#6cd3f7] focus:ring-[#6cd3f7]/20 accent-[#6cd3f7]"
              />
              <label htmlFor="remember" className="text-sm text-[#bdc8ce] cursor-pointer select-none">
                Stay authenticated for 30 days
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#6cd3f7] text-[#003543] font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-60 hover:scale-[1.02] active:scale-95 hover:shadow-[0_0_30px_rgba(108,211,247,0.3)]"
            >
              {loading ? (
                <><div className="w-5 h-5 border-2 border-[#003543] border-t-transparent rounded-full animate-spin" /> Authenticating...</>
              ) : (
                <>Sign In <ArrowLeft className="w-4 h-4 rotate-180" /></>
              )}
            </button>
          </form>

          {/* Back to Portfolio */}
          <div className="mt-7 pt-7 border-t border-[#1E3A5F] flex justify-center">
            <Link to="/" className="group flex items-center gap-2 text-xs font-mono text-[#bdc8ce] hover:text-[#6cd3f7] transition-colors uppercase tracking-widest">
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              Return to Portfolio
            </Link>
          </div>
        </div>

        {/* Security Badges */}
        <div className="mt-7 flex justify-center items-center gap-5 text-[10px] font-mono text-[#475569] uppercase tracking-widest opacity-60">
          <span className="flex items-center gap-1.5">
            <Lock className="w-3 h-3" /> AES-256
          </span>
          <span className="w-1 h-1 bg-[#475569] rounded-full" />
          <span className="flex items-center gap-1.5">
            <Shield className="w-3 h-3" /> ISO 27001
          </span>
          <span className="w-1 h-1 bg-[#475569] rounded-full" />
          <span>SSL Secured</span>
        </div>

        {/* Not a client */}
        <p className="text-center text-xs text-[#475569] mt-5">
          Not a client yet?{' '}
          <Link to="/start-project" className="text-[#6cd3f7] font-bold hover:underline">Start a project →</Link>
        </p>
      </div>
    </div>
  );
};
