import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, FileText, GraduationCap, Award, Terminal, Layers, Cloud } from 'lucide-react';
import api from '../../services/api';

export const About = () => {
  const [profile, setProfile] = useState({
    name: 'Khizar',
    full_name: 'Khizar',
    professional_title: 'Full-Stack Software Engineer',
    bio: 'With over a decade of experience in building scalable digital infrastructure, I bridge the gap between complex engineering requirements and elegant user experiences. My approach is rooted in the philosophy of "Structural Integrity"—ensuring that every line of code serves a strategic purpose.',
    availability_status: 'available',
    location: 'Mumbai, India',
    email: 'khizar@portfolio.dev',
    resume_url: '#',
    social_links: {
      github: '#',
      linkedin: '#',
      twitter: '#',
      whatsapp: '#'
    }
  });

  const [skills, setSkills] = useState([]);
  const [qualifications, setQualifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch profile settings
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

    // Fetch skills for dynamic specialties
    api.get('/skills?limit=100')
      .then(res => {
        const data = res.data?.data || res.data || [];
        if (data.length > 0) setSkills(data);
      })
      .catch(() => {});

    // Fetch qualifications from dedicated endpoint
    api.get('/qualifications')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setQualifications(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const displayedEducation = qualifications.filter(q => q.type === 'degree' && q.is_active);
  const displayedCertifications = qualifications.filter(q => q.type === 'certification' && q.is_active);

  // Build specialties from skills or use static fallback
  const skillCategories = [...new Set(skills.map(s => s.category).filter(Boolean))];
  const dynamicSpecialties = skillCategories.slice(0, 3).map(cat => ({
    title: cat,
    icon: cat.toLowerCase().includes('front') ? 'layers'
      : cat.toLowerCase().includes('back') ? 'terminal'
      : cat.toLowerCase().includes('devops') || cat.toLowerCase().includes('cloud') ? 'cloud'
      : 'terminal',
    desc: `Specialized in ${skills.filter(s => s.category === cat).map(s => s.name).slice(0, 5).join(', ')} and more.`,
  }));

  const specialties = dynamicSpecialties.length > 0 ? dynamicSpecialties : [
    {
      title: 'Backend Architecture',
      icon: 'terminal',
      desc: 'Designing robust microservices and distributed systems using Go, Node.js, and Python. Focus on database optimization and high-availability clusters.'
    },
    {
      title: 'Frontend Engineering',
      icon: 'layers',
      desc: 'Building pixel-perfect, high-performance interfaces with React, TypeScript, and Tailwind CSS. Emphasis on accessibility and performance profiling.'
    },
    {
      title: 'DevOps & Cloud',
      icon: 'cloud',
      desc: 'Automating infrastructure as code with Terraform and Kubernetes. Expert deployment pipelines across AWS, GCP, and Azure environments.'
    }
  ];

  return (
    <div className="bg-[#0c141f] min-h-screen text-[#dce3f3] selection:bg-[#0891B2]/30 custom-scrollbar relative z-10 pt-[72px]">
      {/* Background Matrix Decor */}
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0"></div>

      {/* Header Section */}
      <header className="py-20 px-8 max-w-[1200px] mx-auto relative z-10">
        <div className="flex flex-col gap-4">
          <nav className="flex items-center gap-2 text-[#0891B2] font-mono text-[12px] tracking-widest">
            <Link className="opacity-60 hover:opacity-100" to="/">HOME</Link>
            <span className="opacity-30">/</span>
            <span>ABOUT ME</span>
          </nav>
          <h1 className="font-heading text-5xl md:text-6xl text-[#F1F5F9] font-bold tracking-tight">About Me</h1>
          <div className="h-1 w-24 bg-[#0891B2] rounded-full"></div>
        </div>
      </header>

      {/* Bio Section */}
      <section className="pb-24 px-8 max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-[1fr_1.5fr] gap-16 items-start relative z-10">
        <div className="relative group">
          <div className="absolute -inset-4 bg-[#0891B2]/20 blur-3xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
          <div className="relative rounded-2xl overflow-hidden border border-[#1E3A5F] cyan-glow shadow-xl">
            <img
              alt="Software Engineer Profile"
              className="w-full aspect-square object-cover transition-transform duration-700 group-hover:scale-105"
             src={profile.profile_image_url || "/myself.jpeg"}
            />
          </div>
          <div className="absolute -bottom-6 -right-6 glass-card p-6 rounded-xl hidden md:block">
            <p className="font-mono text-[12px] text-[#0891B2] mb-1 tracking-widest uppercase">AVAILABILITY</p>
            <p className="font-semibold text-emerald-400 flex items-center gap-2 text-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Open for Q4 Projects
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <div>
            <h2 className="font-heading text-3xl font-bold text-[#F1F5F9] mb-2">Lead Systems Architect</h2>
            <p className="font-mono text-[12px] text-[#0891B2] uppercase tracking-widest">Specialized in High-Performance Computing</p>
          </div>
          <div className="space-y-6 text-[#bdc8ce] text-[16px] leading-relaxed">
            <p>{profile.bio}</p>
            <p>
              Collaborating with technical teams, I design products with a strict focus on modular code, zero technical debt, secure credentials segregation, and seamless deployment models. My work is defined by precision, performance, and a relentless pursuit of technical excellence.
            </p>
          </div>
          <div className="flex gap-4">
            {profile.resume_url && profile.resume_url !== '#' ? (
              <a
                href={profile.resume_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#0891B2] text-[#060D18] px-8 py-4 rounded-lg font-bold hover:translate-y-[-2px] hover:shadow-[0_0_20px_rgba(8,145,178,0.3)] transition-all flex items-center gap-2 text-md"
              >
                Download CV
                <FileText className="w-4 h-4" />
              </a>
            ) : (
              <button
                disabled
                className="bg-white/10 text-slate-500 px-8 py-4 rounded-lg font-bold cursor-not-allowed flex items-center gap-2 text-md border border-white/10"
                title="CV not yet uploaded"
              >
                CV Not Available
                <FileText className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Stats Row */}
      <section className="bg-[#151c27] border-y border-[#3e484d]/30 py-16 mb-24 relative z-10">
        <div className="max-w-[1200px] mx-auto px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center md:text-left">
            <div className="font-heading text-[40px] font-extrabold text-[#0891B2] mb-2 leading-none">12+</div>
            <div className="font-mono text-[12px] text-[#bdc8ce] tracking-widest uppercase">YEARS EXPERIENCE</div>
          </div>
          <div className="text-center md:text-left">
            <div className="font-heading text-[40px] font-extrabold text-[#0891B2] mb-2 leading-none">150+</div>
            <div className="font-mono text-[12px] text-[#bdc8ce] tracking-widest uppercase">SUCCESSFUL DEPLOYS</div>
          </div>
          <div className="text-center md:text-left">
            <div className="font-heading text-[40px] font-extrabold text-[#0891B2] mb-2 leading-none">99.9%</div>
            <div className="font-mono text-[12px] text-[#bdc8ce] tracking-widest uppercase">UPTIME RECORD</div>
          </div>
          <div className="text-center md:text-left">
            <div className="font-heading text-[40px] font-extrabold text-[#0891B2] mb-2 leading-none">24/7</div>
            <div className="font-mono text-[12px] text-[#bdc8ce] tracking-widest uppercase">SYSTEM MONITORING</div>
          </div>
        </div>
      </section>

      {/* Specializations Section */}
      <section className="pb-24 px-8 max-w-[1200px] mx-auto relative z-10">
        <div className="mb-12">
          <h2 className="font-heading text-3xl font-bold text-[#F1F5F9] mb-4">What I Specialize In</h2>
          <div className="h-0.5 w-16 bg-[#0891B2]"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {specialties.map((spec, i) => (
            <div key={i} className="glass-card p-8 rounded-2xl hover:-translate-y-1 hover:border-[#0891B2] hover:shadow-[0_0_25px_rgba(8,145,178,0.2)] transition-all">
              <span className="material-symbols-outlined text-4xl text-[#0891B2] mb-6 block" style={{ fontVariationSettings: "'FILL' 1" }}>
                {spec.icon}
              </span>
              <h3 className="font-heading text-2xl text-[#F1F5F9] mb-4">{spec.title}</h3>
              <p className="text-sm text-[#bdc8ce] leading-relaxed">{spec.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Education & Certifications */}
      <section className="pb-24 px-8 max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 relative z-10">
        <div>
          <h2 className="font-heading text-3xl font-bold text-[#F1F5F9] mb-12">Education</h2>
          {loading ? (
            <div className="flex py-10">
              <div className="w-8 h-8 border-4 border-[#0891B2] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="space-y-12 border-l border-[#1E3A5F] pl-8 relative">
              {displayedEducation.map((edu, idx) => (
                <div key={idx} className="relative group">
                  <div className={`absolute -left-[40px] top-1.5 w-4 h-4 rounded-full border-4 border-[#0c141f] ${idx === 0 ? 'bg-[#0891B2]' : 'bg-[#3e484d]'}`}></div>
                  <p className="font-mono text-[12px] text-[#0891B2] mb-2">
                    {edu.year || 'Recent'}
                  </p>
                  <h4 className="font-bold text-[#F1F5F9] text-lg">{edu.title}</h4>
                  <p className="text-[#bdc8ce] text-sm mb-2">{edu.institution}</p>
                  <p className="text-xs text-[#bdc8ce] opacity-75">{edu.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div>
          <h2 className="font-heading text-3xl font-bold text-[#F1F5F9] mb-12">Certifications</h2>
          <div className="grid grid-cols-1 gap-4">
            {displayedCertifications.map((cert, i) => (
              <div key={i} className="glass-card p-6 rounded-xl flex items-center gap-4">
                <div className="w-12 h-12 bg-[#0891B2]/10 rounded flex items-center justify-center text-[#0891B2]">
                  <span className="material-symbols-outlined">verified</span>
                </div>
                <div>
                  <h4 className="font-bold text-[#F1F5F9]">{cert.title}</h4>
                  <p className="text-[#bdc8ce] text-sm">{cert.institution || cert.description || ''}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Work Process */}
      <section className="pb-24 px-8 max-w-[1200px] mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="font-heading text-3xl font-bold text-[#F1F5F9] mb-4">How I Work</h2>
          <p className="text-[#bdc8ce] max-w-xl mx-auto">A structured engineering process designed for reliability and speed.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="relative flex flex-col items-center text-center group">
            <div className="w-16 h-16 rounded-full bg-[#152B42] border border-[#0891B2] flex items-center justify-center mb-6 relative z-10 group-hover:bg-[#0891B2] group-hover:text-[#0c141f] transition-all duration-300">
              <span className="font-heading text-2xl font-bold">01</span>
            </div>
            <h4 className="font-bold text-[#F1F5F9] mb-2 text-lg">Discovery</h4>
            <p className="text-xs text-[#bdc8ce]">Analyzing project requirements and identifying core technical constraints.</p>
          </div>
          <div className="relative flex flex-col items-center text-center group">
            <div className="w-16 h-16 rounded-full bg-[#152B42] border border-[#0891B2] flex items-center justify-center mb-6 relative z-10 group-hover:bg-[#0891B2] group-hover:text-[#0c141f] transition-all duration-300">
              <span className="font-heading text-2xl font-bold">02</span>
            </div>
            <h4 className="font-bold text-[#F1F5F9] mb-2 text-lg">Architecture</h4>
            <p className="text-xs text-[#bdc8ce]">Drafting system schematics and selecting the optimal technology stack.</p>
          </div>
          <div className="relative flex flex-col items-center text-center group">
            <div className="w-16 h-16 rounded-full bg-[#152B42] border border-[#0891B2] flex items-center justify-center mb-6 relative z-10 group-hover:bg-[#0891B2] group-hover:text-[#0c141f] transition-all duration-300">
              <span className="font-heading text-2xl font-bold">03</span>
            </div>
            <h4 className="font-bold text-[#F1F5F9] mb-2 text-lg">Development</h4>
            <p className="text-xs text-[#bdc8ce]">Agile implementation with continuous integration and testing cycles.</p>
          </div>
          <div className="relative flex flex-col items-center text-center group">
            <div className="w-16 h-16 rounded-full bg-[#152B42] border border-[#0891B2] flex items-center justify-center mb-6 relative z-10 group-hover:bg-[#0891B2] group-hover:text-[#0c141f] transition-all duration-300">
              <span className="font-heading text-2xl font-bold">04</span>
            </div>
            <h4 className="font-bold text-[#F1F5F9] mb-2 text-lg">Optimization</h4>
            <p className="text-xs text-[#bdc8ce]">Performance profiling and scaling to ensure long-term stability.</p>
          </div>
        </div>
      </section>

      {/* Bottom Social Row */}
      <section className="py-12 border-t border-[#1E3A5F]/40 bg-[#070e19] relative z-10">
        <div className="max-w-[1200px] mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-[#bdc8ce] text-md">Let's build something significant together.</p>
          <div className="flex gap-4">
            <a className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:text-[#0891B2] hover:border-[#0891B2] hover:shadow-[0_0_15px_rgba(8,145,178,0.3)] transition-all" href={profile.social_links.linkedin} target="_blank" rel="noreferrer">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"></path></svg>
            </a>
            <a className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:text-[#0891B2] hover:border-[#0891B2] hover:shadow-[0_0_15px_rgba(8,145,178,0.3)] transition-all" href={profile.social_links.github} target="_blank" rel="noreferrer">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.041-1.416-4.041-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"></path></svg>
            </a>
            <a className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:text-[#0891B2] hover:border-[#0891B2] hover:shadow-[0_0_15px_rgba(8,145,178,0.3)] transition-all" href={profile.social_links.twitter} target="_blank" rel="noreferrer">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.84 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"></path></svg>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
