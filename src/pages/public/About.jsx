import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Terminal, Layers, Cloud, Download, Eye } from 'lucide-react';
import api from '../../services/api';
import { useReveal } from '../../hooks/useReveal';

// Animated counter hook
function useCounter(end, duration = 1500, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start || !end) return;
    let startTime = null;
    const numericEnd = parseFloat(end.replace(/[^0-9.]/g, ''));
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(eased * numericEnd));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [start, end, duration]);
  return count;
}

const StatCard = ({ value, label, visible }) => {
  const suffix = value.replace(/[0-9.]/g, '');
  const numeric = useCounter(value, 1500, visible);
  return (
    <div className="text-center md:text-left">
      <div className="font-heading text-[40px] font-extrabold text-[#0891B2] mb-2 leading-none">
        {numeric}{suffix}
      </div>
      <div className="font-mono text-[12px] text-[#bdc8ce] tracking-widest uppercase">{label}</div>
    </div>
  );
};

export const About = () => {
  const [profile, setProfile] = useState({
    name: 'Khizar',
    full_name: 'Khizar Ahmed',
    professional_title: 'Full-Stack Software Engineer',
    bio: 'Passionate full-stack engineer with expertise in NestJS, React, and PostgreSQL. I combine systems thinking with clean architecture to deliver production-grade web applications.',
    availability_status: 'available',
    location: 'Abbottabad, Pakistan',
    email: 'devworkspace3300@gmail.com',
    resume_url: '#',
    social_links: { github: '#', linkedin: '#', twitter: '#', whatsapp: '#' }
  });

  const [skills, setSkills] = useState([]);
  const [qualifications, setQualifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [heroRef, heroVisible] = useReveal(0.05);
  const [statsRef, statsVisible] = useReveal(0.1);
  const [specRef, specVisible] = useReveal(0.1);
  const [eduRef, eduVisible] = useReveal(0.1);
  const [processRef, processVisible] = useReveal(0.1);

  useEffect(() => {
    api.get('/profile')
      .then(res => {
        if (res.data) {
          setProfile(prev => ({
            ...prev,
            ...res.data,
            name: res.data.full_name || prev.name,
            email: res.data.email_public || res.data.email || prev.email,
            profile_image_url: res.data.profile_image_url || null,
            social_links: {
              github: res.data.github_url || prev.social_links?.github || '#',
              linkedin: res.data.linkedin_url || prev.social_links?.linkedin || '#',
              twitter: res.data.twitter_url || prev.social_links?.twitter || '#',
              whatsapp: res.data.whatsapp_number
                ? (res.data.whatsapp_number.startsWith('http') ? res.data.whatsapp_number : `https://wa.me/${res.data.whatsapp_number}`)
                : (prev.social_links?.whatsapp || '#')
            }
          }));
        }
      })
      .catch(err => console.log('Profile API fallbacks in About:', err));

    api.get('/skills?limit=100')
      .then(res => {
        const data = res.data?.data || res.data || [];
        if (data.length > 0) setSkills(data);
      })
      .catch(() => { });

    api.get('/qualifications')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setQualifications(data);
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const displayedEducation = qualifications.filter(q => q.type === 'degree' && q.is_active);
  const displayedCertifications = qualifications.filter(q => q.type === 'certification' && q.is_active);

  const skillCategories = [...new Set(skills.map(s => s.category).filter(Boolean))];
  const dynamicSpecialties = skillCategories.slice(0, 3).map(cat => ({
    title: cat,
    iconType: cat.toLowerCase().includes('front') ? 'layers'
      : cat.toLowerCase().includes('back') ? 'terminal'
        : cat.toLowerCase().includes('devops') || cat.toLowerCase().includes('cloud') ? 'cloud'
          : 'terminal',
    desc: `Specialized in ${skills.filter(s => s.category === cat).map(s => s.name).slice(0, 5).join(', ')} and more.`,
  }));

  const specialties = dynamicSpecialties.length > 0 ? dynamicSpecialties : [
    { title: 'Backend & System Architecture', iconType: 'terminal', desc: 'Designing robust web ecosystems using NestJS, Node.js, Laravel, PHP 8, MySQL, and PostgreSQL. Focused on database optimization and microservices.' },
    { title: 'Frontend Engineering', iconType: 'layers', desc: 'Building pixel-perfect, high-performance interfaces with React, TypeScript, Vite, and Tailwind CSS. Emphasis on speed, state management, and UX.' },
    { title: 'DevOps & Infrastructure', iconType: 'cloud', desc: 'Automating deployments with Docker, Nginx, Railway, Vercel, and CI/CD pipelines across cloud platforms.' }
  ];

  const getSpecIcon = (iconType) => {
    const cls = 'w-8 h-8 text-[#0891B2]';
    if (iconType === 'layers') return <Layers className={cls} />;
    if (iconType === 'cloud') return <Cloud className={cls} />;
    return <Terminal className={cls} />;
  };

  const stats = [
    { value: '4+', label: 'Years Experience' },
    { value: '50+', label: 'Projects Delivered' },
    { value: '99.9%', label: 'Uptime Record' },
    { value: '24/7', label: 'System Monitoring' },
  ];

  const workProcess = [
    { num: '01', title: 'Discovery', desc: 'Analyzing project requirements and identifying core technical constraints.' },
    { num: '02', title: 'Architecture', desc: 'Drafting system schematics and selecting the optimal technology stack.' },
    { num: '03', title: 'Development', desc: 'Agile implementation with continuous integration and testing cycles.' },
    { num: '04', title: 'Optimization', desc: 'Performance profiling and scaling to ensure long-term stability.' },
  ];

  return (
    <div className="bg-[#0c141f] min-h-screen text-[#dce3f3] selection:bg-[#0891B2]/30 custom-scrollbar relative z-10">
      {/* Background Matrix Decor */}
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0" />

      {/* Ambient Glows */}
      <div className="fixed top-0 right-0 w-[600px] h-[600px] bg-[#0891B2]/3 rounded-full blur-[180px] pointer-events-none z-0" />
      <div className="fixed bottom-0 left-0 w-[400px] h-[400px] bg-indigo-950/8 rounded-full blur-[150px] pointer-events-none z-0" />

      {/* ── HEADER SECTION ── */}
      <header className="pt-6 sm:pt-10 pb-4 sm:pb-6 px-6 sm:px-8 max-w-[1200px] mx-auto relative z-10" ref={heroRef}>
        <div className={`flex flex-col gap-3 reveal ${heroVisible ? 'visible' : ''}`}>
          <nav className="flex items-center gap-2 text-[#0891B2] font-mono text-[12px] tracking-widest">
            <Link className="opacity-60 hover:opacity-100 transition-opacity" to="/">HOME</Link>
            <span className="opacity-30">/</span>
            <span>ABOUT ME</span>
          </nav>
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl text-[#F1F5F9] font-bold tracking-tight">About Me</h1>
          <div className="h-1 w-24 bg-gradient-to-r from-[#0891B2] to-transparent rounded-full" />
        </div>
      </header>

      {/* ── BIO SECTION ── */}
      <section className="pb-16 sm:pb-20 px-6 sm:px-8 max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-[1fr_1.6fr] gap-10 md:gap-16 items-center relative z-10">
        {/* Profile Image */}
        <div className={`relative group reveal reveal-delay-1 ${heroVisible ? 'visible' : ''}`}>
          <div className="absolute -inset-6 bg-[#0891B2]/10 blur-3xl opacity-30 group-hover:opacity-60 transition-opacity duration-700 rounded-full" />
          <div className="relative rounded-2xl overflow-hidden border border-[#1E3A5F] shadow-2xl shadow-black/40 group-hover:shadow-[0_0_60px_rgba(8,145,178,0.2)] transition-all duration-700">
            <img
              alt="Khizar Ahmed — Software Engineer"
              className="w-full aspect-[4/5] object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
              style={{ objectPosition: 'center center', imageRendering: '-webkit-optimize-contrast' }}
              src={profile.profile_image_url || '/portfolio_image-cropped.png'}
              onError={(e) => { e.target.src = '/portfolio_image-cropped.png'; }}
            />
            {/* Gradient overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c141f]/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-br from-[#0891B2]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          </div>

          {/* Availability Badge */}
          <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 z-10">
            <div className="glass-card px-5 py-2 rounded-full flex items-center gap-2.5 text-[11px] font-mono shadow-xl shadow-black/50 border border-[#1E3A5F]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
              </span>
              <span className="text-emerald-400 font-bold tracking-widest uppercase">Open for Projects</span>
            </div>
          </div>

          {/* Corner accent */}
          <div className="absolute -top-3 -right-3 w-6 h-6 border-t-2 border-r-2 border-[#0891B2]/60 rounded-tr-lg" />
          <div className="absolute -bottom-8 -left-3 w-6 h-6 border-b-2 border-l-2 border-[#0891B2]/60 rounded-bl-lg" />
        </div>

        {/* Bio Text */}
        <div className={`flex flex-col gap-8 reveal reveal-delay-2 ${heroVisible ? 'visible' : ''}`}>
          <div>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#F1F5F9] mb-2">
              {profile.professional_title || 'Full-Stack Engineer'}
            </h2>
            <p className="font-mono text-[12px] text-[#0891B2] uppercase tracking-widest">Specialized in High-Performance Web Systems</p>
          </div>
          <div className="space-y-5 text-[#bdc8ce] text-[16px] leading-relaxed">
            <p>{profile.bio}</p>
            <p>
              Collaborating with technical teams, I design products with a strict focus on modular code,
              zero technical debt, secure credentials segregation, and seamless deployment models. My work
              is defined by precision, performance, and a relentless pursuit of technical excellence.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex rounded-xl overflow-hidden shadow-[0_0_20px_rgba(8,145,178,0.2)] border border-[#0891B2]/30">
              {/* View button */}
              <a
                href="/Khizar_Ahmad_Resume.pdf?v=3"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#0891B2] text-[#060D18] px-6 py-3.5 font-bold hover:bg-[#06b6d4] hover:shadow-[0_0_25px_rgba(8,145,178,0.5)] transition-all duration-300 flex items-center gap-2 text-sm"
                title="View CV in browser"
              >
                <Eye className="w-4 h-4" />
                View CV
              </a>
              {/* Divider */}
              <div className="w-px bg-[#060D18]/30" />
              {/* Download button */}
              <a
                href="/Khizar_Ahmad_Resume.pdf?v=3"
                download="Khizar_Ahmad_Resume.pdf"
                className="bg-[#0891B2] text-[#060D18] px-4 py-3.5 font-bold hover:bg-[#06b6d4] hover:shadow-[0_0_25px_rgba(8,145,178,0.5)] transition-all duration-300 flex items-center gap-1 text-sm"
                title="Download CV"
              >
                <Download className="w-4 h-4" />
              </a>
            </div>
            <Link
              to="/contact"
              className="px-8 py-3.5 border border-[#1E3A5F] hover:border-[#0891B2]/60 hover:bg-[#0c141f] text-[#dce3f3] rounded-xl font-bold transition-all duration-300 hover:translate-y-[-2px]"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

      {/* ── STATS ROW ── */}
      <section className="bg-[#151c27] border-y border-[#3e484d]/20 py-16 mb-24 relative z-10" ref={statsRef}>
        <div className="max-w-[1200px] mx-auto px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <div key={i} className={`reveal ${['reveal-delay-1', 'reveal-delay-2', 'reveal-delay-3', 'reveal-delay-4'][i]} ${statsVisible ? 'visible' : ''}`}>
              <StatCard value={stat.value} label={stat.label} visible={statsVisible} />
            </div>
          ))}
        </div>
      </section>

      {/* ── SPECIALIZATIONS SECTION ── */}
      <section className="pb-24 px-8 max-w-[1200px] mx-auto relative z-10" ref={specRef}>
        <div className={`mb-12 reveal ${specVisible ? 'visible' : ''}`}>
          <span className="font-mono text-[11px] text-[#0891B2] uppercase tracking-widest font-bold block mb-3">// What I Do</span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#F1F5F9] mb-4">What I Specialize In</h2>
          <div className="h-0.5 w-16 bg-gradient-to-r from-[#0891B2] to-transparent" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {specialties.map((spec, i) => (
            <div
              key={i}
              className={`glass-card p-8 rounded-2xl group hover:-translate-y-2 hover:border-[#0891B2] hover:shadow-[0_0_30px_rgba(8,145,178,0.15)] transition-all duration-500 reveal ${['reveal-delay-1', 'reveal-delay-2', 'reveal-delay-3'][i]} ${specVisible ? 'visible' : ''}`}
            >
              <div className="w-14 h-14 bg-[#0891B2]/8 border border-[#0891B2]/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#0891B2]/20 group-hover:border-[#0891B2]/50 transition-all duration-350">
                {getSpecIcon(spec.iconType)}
              </div>
              <h3 className="font-heading text-xl font-bold text-[#F1F5F9] mb-4 group-hover:text-[#0891B2] transition-colors duration-300">{spec.title}</h3>
              <p className="text-sm text-[#bdc8ce] leading-relaxed">{spec.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TECH STACK MASTERY (MERN & LAMP ECOSYSTEMS) ── */}
      <section className="pb-24 px-8 max-w-[1200px] mx-auto relative z-10">
        <div className="mb-12">
          <span className="font-mono text-[11px] text-[#0891B2] uppercase tracking-widest font-bold block mb-3">// Technology Stack Proficiency</span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#F1F5F9] mb-4">Dual Stack Mastery: MERN &amp; LAMP</h2>
          <div className="h-0.5 w-16 bg-gradient-to-r from-[#0891B2] to-transparent" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* MERN STACK CARD */}
          <div className="glass-card p-8 rounded-2xl border border-[#1E3A5F] hover:border-[#0891B2]/60 hover:shadow-[0_0_30px_rgba(8,145,178,0.15)] transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#61DAFB]/10 border border-[#61DAFB]/30 flex items-center justify-center text-[#61DAFB]">
                  <span className="material-symbols-outlined text-2xl">code</span>
                </div>
                <div>
                  <h3 className="font-heading text-xl font-bold text-[#F1F5F9]">MERN Ecosystem</h3>
                  <span className="font-mono text-[10px] text-[#61DAFB] uppercase tracking-widest font-bold">Modern JavaScript &amp; TypeScript</span>
                </div>
              </div>
              <span className="px-3 py-1 bg-[#61DAFB]/10 border border-[#61DAFB]/30 text-[#61DAFB] font-mono text-[10px] rounded-full font-bold uppercase">React • Node</span>
            </div>

            <p className="text-sm text-[#bdc8ce] leading-relaxed mb-6">
              Building scalable single-page applications, real-time dashboards, and microservices backends with React, Node.js, NestJS, and TypeScript.
            </p>

            <div className="flex flex-wrap gap-2">
              {['React.js', 'Node.js', 'NestJS', 'TypeScript', 'Express', 'Next.js', 'PostgreSQL', 'Tailwind CSS'].map(tech => (
                <span key={tech} className="px-3 py-1.5 bg-[#0F2236] border border-[#1E3A5F] rounded-lg font-mono text-xs text-[#dce3f3] hover:border-[#61DAFB]/50 transition-all">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* LAMP STACK CARD */}
          <div className="glass-card p-8 rounded-2xl border border-[#1E3A5F] hover:border-[#FF2D20]/60 hover:shadow-[0_0_30px_rgba(255,45,32,0.15)] transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#777BB4]/10 border border-[#777BB4]/30 flex items-center justify-center text-[#777BB4]">
                  <span className="material-symbols-outlined text-2xl">terminal</span>
                </div>
                <div>
                  <h3 className="font-heading text-xl font-bold text-[#F1F5F9]">LAMP &amp; PHP Ecosystem</h3>
                  <span className="font-mono text-[10px] text-[#FF2D20] uppercase tracking-widest font-bold">Laravel &amp; Relational Data</span>
                </div>
              </div>
              <span className="px-3 py-1 bg-[#FF2D20]/10 border border-[#FF2D20]/30 text-[#FF2D20] font-mono text-[10px] rounded-full font-bold uppercase">Laravel • PHP</span>
            </div>

            <p className="text-sm text-[#bdc8ce] leading-relaxed mb-6">
              Architecting secure, high-performance web applications, enterprise portals, and REST APIs powered by PHP 8, Laravel, MySQL, and Nginx.
            </p>

            <div className="flex flex-wrap gap-2">
              {['PHP 8', 'Laravel 11', 'MySQL', 'REST APIs', 'Blade', 'Eloquent ORM', 'WordPress', 'WooCommerce'].map(tech => (
                <span key={tech} className="px-3 py-1.5 bg-[#0F2236] border border-[#1E3A5F] rounded-lg font-mono text-xs text-[#dce3f3] hover:border-[#FF2D20]/50 transition-all">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CAREER JOURNEY TIMELINE ── */}
      <section className="pb-24 px-8 max-w-[1200px] mx-auto relative z-10">
        <div className="mb-12">
          <span className="font-mono text-[11px] text-[#0891B2] uppercase tracking-widest font-bold block mb-3">// Milestone Journey</span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#F1F5F9] mb-4">Career & Growth Timeline</h2>
          <div className="h-0.5 w-16 bg-gradient-to-r from-[#0891B2] to-transparent" />
        </div>

        <div className="space-y-8 border-l border-[#1E3A5F] pl-6 sm:pl-8 relative">
          {[
            { period: '2022 – 2026', title: 'BS Computer Science Degree', org: 'Hazara University', desc: 'Core computer science fundamentals, data structures, relational DBMS, operating systems, and web architecture.' },
            { period: '2023 – 2024', title: 'Filenod Academy Platform', org: 'SaaS Engineering', desc: 'Engineered a complete Learning Management SaaS platform managing students, courses, grades, & administrative operations.' },
            { period: '2024 – 2025', title: 'Enterprise Web & UK Client Projects', org: 'International Deliverables', desc: 'Delivered TA Recruit (UK Recruitment system), Al Rasheed Hospital Management, and Roomzy Student Accommodation marketplace.' },
            { period: '2025 – Present', title: 'Software Engineering & SaaS Expansion', org: 'Full-Stack Architecture', desc: 'Building high-throughput NestJS microservices, PostgreSQL databases, React interfaces, and digital client collaboration platforms.' }
          ].map((item, idx) => (
            <div key={idx} className="relative group">
              <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full border-4 border-[#0c141f] bg-[#0891B2] group-hover:scale-125 transition-transform" />
              <div className="glass-card p-6 rounded-2xl border border-[#1E3A5F]/60 hover:border-[#0891B2]/50 transition-all">
                <span className="font-mono text-xs text-[#0891B2] font-bold">{item.period}</span>
                <h4 className="font-bold text-[#F1F5F9] text-lg mt-1">{item.title}</h4>
                <p className="text-[#64748B] text-xs font-mono uppercase tracking-wider mb-2">{item.org}</p>
                <p className="text-sm text-[#bdc8ce] leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PROFESSIONAL COMPETENCIES & LANGUAGES ── */}
      <section className="pb-24 px-8 max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10">
        <div className="glass-card p-8 rounded-2xl border border-[#1E3A5F]">
          <span className="font-mono text-[11px] text-[#0891B2] uppercase tracking-widest font-bold block mb-3">// Core Competencies</span>
          <h3 className="font-heading text-2xl font-bold text-[#F1F5F9] mb-6">Engineering Capabilities</h3>
          <ul className="space-y-3">
            {[
              'Software Architecture & System Design',
              'Full SDLC Management & Agile Practices',
              'Relational Database Modeling (PostgreSQL, MySQL)',
              'Client Requirement Analysis & Technical Scoping',
              'RESTful API Engineering & JWT Security',
              'Modular Component Systems & Clean Architecture'
            ].map((comp, idx) => (
              <li key={idx} className="flex items-center gap-3 text-sm text-[#bdc8ce]">
                <span className="w-2 h-2 rounded-full bg-[#0891B2]" />
                <span>{comp}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-8">
          <div className="glass-card p-8 rounded-2xl border border-[#1E3A5F]">
            <span className="font-mono text-[11px] text-[#0891B2] uppercase tracking-widest font-bold block mb-3">// Communication</span>
            <h3 className="font-heading text-2xl font-bold text-[#F1F5F9] mb-6">Languages</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-[#0F2236] rounded-xl border border-[#1E3A5F]">
                <h4 className="font-bold text-[#F1F5F9] text-base">English</h4>
                <p className="text-xs text-[#0891B2] font-mono mt-1">Professional Working</p>
              </div>
              <div className="p-4 bg-[#0F2236] rounded-xl border border-[#1E3A5F]">
                <h4 className="font-bold text-[#F1F5F9] text-base">Urdu</h4>
                <p className="text-xs text-[#0891B2] font-mono mt-1">Native / Fluent</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 rounded-2xl border border-[#1E3A5F]">
            <span className="font-mono text-[11px] text-[#0891B2] uppercase tracking-widest font-bold block mb-3">// Personal Passions</span>
            <h3 className="font-heading text-2xl font-bold text-[#F1F5F9] mb-6">Interests & Pursuits</h3>
            <div className="flex flex-wrap gap-2">
              {['High-Performance Web Systems', 'SaaS Multi-Tenancy', 'Open Source', 'Football & Sports', 'Continuous Learning'].map((interest, i) => (
                <span key={i} className="px-3.5 py-2 bg-[#0F2236] border border-[#1E3A5F] rounded-xl text-xs font-mono text-[#F1F5F9]">
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── EDUCATION & CERTIFICATIONS ── */}
      <section className="pb-24 px-8 max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 relative z-10" ref={eduRef}>
        {/* Education */}
        <div className={`reveal ${eduVisible ? 'visible' : ''}`}>
          <span className="font-mono text-[11px] text-[#0891B2] uppercase tracking-widest font-bold block mb-3">// Academic Background</span>
          <h2 className="font-heading text-3xl font-bold text-[#F1F5F9] mb-12">Education</h2>
          {loading ? (
            <div className="flex py-10">
              <div className="w-8 h-8 border-4 border-[#0891B2] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : displayedEducation.length > 0 ? (
            <div className="space-y-12 border-l border-[#1E3A5F] pl-8 relative">
              {displayedEducation.map((edu, idx) => (
                <div key={idx} className="relative group">
                  <div className={`absolute -left-[40px] top-1.5 w-4 h-4 rounded-full border-4 border-[#0c141f] transition-colors duration-300 ${idx === 0 ? 'bg-[#0891B2]' : 'bg-[#3e484d] group-hover:bg-[#0891B2]/60'}`} />
                  <p className="font-mono text-[12px] text-[#0891B2] mb-2">{edu.year || 'Recent'}</p>
                  <h4 className="font-bold text-[#F1F5F9] text-lg mb-1">{edu.title}</h4>
                  <p className="text-[#bdc8ce] text-sm mb-2">{edu.institution}</p>
                  <p className="text-xs text-[#bdc8ce] opacity-75">{edu.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="border-l border-[#1E3A5F] pl-8">
              <div className="relative group">
                <div className="absolute -left-[40px] top-1.5 w-4 h-4 rounded-full border-4 border-[#0c141f] bg-[#0891B2]" />
                <p className="font-mono text-[12px] text-[#0891B2] mb-2">2022 – 2026</p>
                <h4 className="font-bold text-[#F1F5F9] text-lg mb-1">BS Computer Science</h4>
                <p className="text-[#bdc8ce] text-sm mb-2">AWKUM University</p>
                <p className="text-xs text-[#bdc8ce] opacity-75">Specialized in software engineering, distributed systems, and modern web architectures.</p>
              </div>
            </div>
          )}
        </div>

        {/* Certifications */}
        <div className={`reveal reveal-delay-2 ${eduVisible ? 'visible' : ''}`}>
          <span className="font-mono text-[11px] text-[#0891B2] uppercase tracking-widest font-bold block mb-3">// Professional</span>
          <h2 className="font-heading text-3xl font-bold text-[#F1F5F9] mb-12">Certifications</h2>
          <div className="grid grid-cols-1 gap-4">
            {displayedCertifications.length > 0 ? displayedCertifications.map((cert, i) => (
              <div key={i} className="glass-card p-6 rounded-xl flex items-center gap-4 hover:border-[#0891B2]/60 hover:-translate-y-0.5 transition-all duration-300">
                <div className="w-12 h-12 bg-[#0891B2]/10 rounded-xl flex items-center justify-center text-[#0891B2] flex-shrink-0 border border-[#0891B2]/20">
                  <span className="material-symbols-outlined">verified</span>
                </div>
                <div>
                  <h4 className="font-bold text-[#F1F5F9]">{cert.title}</h4>
                  <p className="text-[#bdc8ce] text-sm">{cert.institution || cert.description || ''}</p>
                </div>
              </div>
            )) : (
              <div className="glass-card p-6 rounded-xl flex items-center gap-4 hover:border-[#0891B2]/60 transition-all duration-300">
                <div className="w-12 h-12 bg-[#0891B2]/10 rounded-xl flex items-center justify-center text-[#0891B2] flex-shrink-0 border border-[#0891B2]/20">
                  <span className="material-symbols-outlined">verified</span>
                </div>
                <div>
                  <h4 className="font-bold text-[#F1F5F9]">Modern Full-Stack Development</h4>
                  <p className="text-[#bdc8ce] text-sm">React, NestJS, PostgreSQL & AWS</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── WORK PROCESS ── */}
      <section className="pb-24 px-8 max-w-[1200px] mx-auto relative z-10" ref={processRef}>
        <div className={`text-center mb-16 reveal ${processVisible ? 'visible' : ''}`}>
          <span className="font-mono text-[11px] text-[#0891B2] uppercase tracking-widest font-bold block mb-3">// My Methodology</span>
          <h2 className="font-heading text-3xl font-bold text-[#F1F5F9] mb-4">How I Work</h2>
          <p className="text-[#bdc8ce] max-w-xl mx-auto">A structured engineering process designed for reliability and speed.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {workProcess.map((step, i) => (
            <div key={i} className={`relative flex flex-col items-center text-center group reveal ${['reveal-delay-1', 'reveal-delay-2', 'reveal-delay-3', 'reveal-delay-4'][i]} ${processVisible ? 'visible' : ''}`}>
              <div className="w-16 h-16 rounded-2xl bg-[#152B42] border border-[#0891B2] flex items-center justify-center mb-6 relative z-10 group-hover:bg-[#0891B2] group-hover:text-[#0c141f] group-hover:scale-110 group-hover:shadow-[0_0_25px_rgba(8,145,178,0.3)] transition-all duration-400">
                <span className="font-heading text-2xl font-bold">{step.num}</span>
              </div>
              <h4 className="font-bold text-[#F1F5F9] mb-2 text-lg group-hover:text-[#0891B2] transition-colors duration-300">{step.title}</h4>
              <p className="text-xs text-[#bdc8ce]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── BOTTOM SOCIAL ROW ── */}
      <section className="py-12 border-t border-[#1E3A5F]/40 bg-[#070e19] relative z-10">
        <div className="max-w-[1200px] mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-[#bdc8ce] text-md">Let's build something significant together.</p>
          <div className="flex gap-4">
            <a className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:text-[#0891B2] hover:border-[#0891B2] hover:shadow-[0_0_15px_rgba(8,145,178,0.3)] transition-all duration-300" href={profile.social_links.linkedin} target="_blank" rel="noreferrer">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
            </a>
            <a className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:text-[#0891B2] hover:border-[#0891B2] hover:shadow-[0_0_15px_rgba(8,145,178,0.3)] transition-all duration-300" href={profile.social_links.github} target="_blank" rel="noreferrer">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.041-1.416-4.041-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
            </a>
            <a className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:text-[#0891B2] hover:border-[#0891B2] hover:shadow-[0_0_15px_rgba(8,145,178,0.3)] transition-all duration-300" href={profile.social_links.twitter} target="_blank" rel="noreferrer">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.84 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" /></svg>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
