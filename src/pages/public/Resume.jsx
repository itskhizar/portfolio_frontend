import React from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, Award, GraduationCap, Briefcase, Code, Terminal, CheckCircle } from 'lucide-react';
import { useReveal } from '../../hooks/useReveal';

export const Resume = () => {
  const [headerRef, headerVisible] = useReveal(0.05);
  const [summaryRef, summaryVisible] = useReveal(0.1);
  const [skillsRef, skillsVisible] = useReveal(0.1);
  const [expRef, expVisible] = useReveal(0.1);
  const [eduRef, eduVisible] = useReveal(0.1);

  return (
    <div className="bg-[#0c141f] min-h-screen text-[#dce3f3] selection:bg-[#0891B2]/30 custom-scrollbar relative z-10">
      {/* Background Matrix Grid */}
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0" />
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-[#0891B2]/4 rounded-full blur-[150px] pointer-events-none z-0" />

      <main className="relative z-10 pt-6 sm:pt-10 pb-20 px-6 md:px-12 max-w-[1100px] mx-auto space-y-12">
        {/* Header / Actions */}
        <header className="border-b border-[#1E3A5F] pb-8 flex flex-col md:flex-row md:items-center justify-between gap-6" ref={headerRef}>
          <div className={`space-y-2 reveal ${headerVisible ? 'visible' : ''}`}>
            <nav className="flex items-center gap-2 text-[#0891B2] font-mono text-[12px] tracking-widest uppercase">
              <Link className="opacity-60 hover:opacity-100 transition-opacity" to="/">HOME</Link>
              <span className="opacity-30">/</span>
              <span>CURRICULUM VITAE</span>
            </nav>
            <h1 className="font-heading text-4xl sm:text-5xl text-[#F1F5F9] font-bold tracking-tight">Khizar Ahmad</h1>
            <p className="font-mono text-sm sm:text-base text-[#0891B2] uppercase tracking-wider font-semibold">
              Full-Stack Software Engineer • React, NestJS, PHP & PostgreSQL
            </p>
          </div>

          <div className={`flex items-center gap-3 reveal reveal-delay-1 ${headerVisible ? 'visible' : ''}`}>
            <a
              href="/Khizar_Ahmad_Resume.pdf?v=3"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3.5 bg-[#0891B2] text-[#060D18] hover:bg-[#0e7490] rounded-xl font-bold text-sm transition-all shadow-lg shadow-[#0891B2]/20 flex items-center gap-2 group"
            >
              <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
              <span>Download PDF Resume</span>
            </a>
          </div>
        </header>

        {/* Executive Summary */}
        <section className={`glass-card p-6 sm:p-8 rounded-2xl border border-[#1E3A5F] reveal ${summaryVisible ? 'visible' : ''}`} ref={summaryRef}>
          <div className="flex items-center gap-3 mb-4 text-[#0891B2]">
            <Terminal className="w-5 h-5" />
            <h2 className="font-heading text-xl font-bold text-[#F1F5F9] uppercase tracking-wider">Executive Summary</h2>
          </div>
          <p className="text-[#94A3B8] text-base leading-relaxed">
            Versatile Full-Stack Software Engineer with proven experience designing and delivering production-grade web applications, SaaS platforms, enterprise CRMs, and RESTful microservices. Proficient across the entire Software Development Life Cycle (SDLC)—from architecture and relational schema modeling (PostgreSQL, MySQL) to responsive frontend engineering (React, Tailwind CSS, TypeScript) and robust backend development (NestJS, PHP, TypeORM). Experienced in client collaboration, requirement analysis, and delivering secure, scalable software for international clients across healthcare, education, recruitment, finance, and digital media industries.
          </p>
        </section>

        {/* Technical Skills Matrix */}
        <section className={`space-y-6 reveal ${skillsVisible ? 'visible' : ''}`} ref={skillsRef}>
          <div className="flex items-center gap-3 text-[#0891B2]">
            <Code className="w-5 h-5" />
            <h2 className="font-heading text-xl font-bold text-[#F1F5F9] uppercase tracking-wider">Technical Expertise</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-[#1E3A5F]">
              <h3 className="font-mono text-xs text-[#0891B2] uppercase tracking-widest font-bold mb-4">// Frontend Engineering</h3>
              <div className="flex flex-wrap gap-2">
                {['React.js', 'TypeScript', 'JavaScript (ES6+)', 'Tailwind CSS', 'Next.js', 'HTML5 & CSS3', 'jQuery', 'AJAX', 'Responsive Design', 'State Management'].map((skill, i) => (
                  <span key={i} className="px-3 py-1.5 bg-[#0F2236] border border-[#1E3A5F] rounded-lg text-xs font-mono text-[#F1F5F9]">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-[#1E3A5F]">
              <h3 className="font-mono text-xs text-[#0891B2] uppercase tracking-widest font-bold mb-4">// Backend Architecture</h3>
              <div className="flex flex-wrap gap-2">
                {['NestJS', 'PHP', 'Node.js', 'REST API Design', 'TypeORM', 'JWT Authentication', 'Microservices', 'Role-Based Access (RBAC)'].map((skill, i) => (
                  <span key={i} className="px-3 py-1.5 bg-[#0F2236] border border-[#1E3A5F] rounded-lg text-xs font-mono text-[#F1F5F9]">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-[#1E3A5F]">
              <h3 className="font-mono text-xs text-[#0891B2] uppercase tracking-widest font-bold mb-4">// Database & Cloud Storage</h3>
              <div className="flex flex-wrap gap-2">
                {['PostgreSQL', 'MySQL', 'Relational Schema Design', 'Cloudinary API', 'AWS S3', 'Query Optimization'].map((skill, i) => (
                  <span key={i} className="px-3 py-1.5 bg-[#0F2236] border border-[#1E3A5F] rounded-lg text-xs font-mono text-[#F1F5F9]">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-[#1E3A5F]">
              <h3 className="font-mono text-xs text-[#0891B2] uppercase tracking-widest font-bold mb-4">// DevOps, Tools & Best Practices</h3>
              <div className="flex flex-wrap gap-2">
                {['Git & GitHub', 'Docker', 'Vite', 'Postman', 'SDLC / Agile', 'CI/CD Pipelines', 'System Architecture'].map((skill, i) => (
                  <span key={i} className="px-3 py-1.5 bg-[#0F2236] border border-[#1E3A5F] rounded-lg text-xs font-mono text-[#F1F5F9]">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Featured Software Engineering Work */}
        <section className={`space-y-6 reveal ${expVisible ? 'visible' : ''}`} ref={expRef}>
          <div className="flex items-center gap-3 text-[#0891B2]">
            <Briefcase className="w-5 h-5" />
            <h2 className="font-heading text-xl font-bold text-[#F1F5F9] uppercase tracking-wider">Production Software Projects</h2>
          </div>

          <div className="space-y-6">
            {[
              {
                title: 'Filenod Academy – SaaS Learning Platform',
                role: 'Lead Full-Stack Developer',
                tech: ['PHP', 'MySQL', 'AJAX', 'jQuery', 'Bootstrap'],
                url: 'https://academy.filenod.com',
                highlights: [
                  'Engineered multi-tenant SaaS architecture for academic institutions to manage students, courses, grading, and attendance.',
                  'Implemented role-based dashboards for administrators, instructors, and enrolled students with dynamic AJAX updates.'
                ]
              },
              {
                title: 'Roomzy – Student Accommodation Platform',
                role: 'Full-Stack Software Engineer',
                tech: ['React.js', 'Tailwind CSS', 'NestJS', 'PostgreSQL', 'TypeORM'],
                url: 'https://roomzy.com.pk',
                highlights: [
                  'Built a student accommodation marketplace with NestJS backend, TypeORM entity relations, and PostgreSQL database.',
                  'Implemented property listing management, user authentication, interactive search, and cloud image uploads via Cloudinary.'
                ]
              },
              {
                title: 'TA Recruit – UK Recruitment System',
                role: 'Full-Stack Developer (Client Contract)',
                tech: ['PHP', 'MySQL', 'AJAX', 'jQuery', 'Bootstrap'],
                url: 'https://tarecruit.co.uk',
                highlights: [
                  'Automated UK recruitment processes, compliance documentation, candidate onboarding, and recruiter-employer workflows.',
                  'Built secure file management, candidate status tracking, and admin analytics reporting.'
                ]
              },
              {
                title: 'TechyWild – Blogging & CMS Platform',
                role: 'Full-Stack Developer',
                tech: ['PHP', 'MySQL', 'AJAX', 'JavaScript', 'Bootstrap'],
                url: 'https://blogging.khizarahmad.com',
                highlights: [
                  'Designed a multi-author content publishing platform with rich text editor, category filtering, and role permissions.',
                  'Engineered dynamic AJAX content loading and real-time comment moderation.'
                ]
              },
              {
                title: 'Al Rasheed Hospital Management System',
                role: 'Software Engineer',
                tech: ['PHP', 'MySQL', 'jQuery', 'AJAX'],
                url: 'https://arh.com.pk',
                highlights: [
                  'Digitized healthcare operations including online appointment scheduling, doctor profiles, patient registration, and news announcements.'
                ]
              }
            ].map((proj, idx) => (
              <div key={idx} className="glass-card p-6 rounded-2xl border border-[#1E3A5F] space-y-3 hover:border-[#0891B2]/50 transition-all">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="font-heading text-lg font-bold text-[#F1F5F9]">{proj.title}</h3>
                  <a href={proj.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-xs text-[#0891B2] hover:underline">
                    <span>{proj.url.replace('https://', '')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="font-mono text-xs text-[#64748B] font-semibold uppercase">{proj.role}</p>
                <div className="flex flex-wrap gap-1.5 py-1">
                  {proj.tech.map((t, i) => (
                    <span key={i} className="px-2 py-0.5 bg-[#0F2236] border border-[#1E3A5F] rounded text-[10.5px] font-mono text-[#94A3B8]">
                      {t}
                    </span>
                  ))}
                </div>
                <ul className="space-y-1.5 pt-1">
                  {proj.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-[#94A3B8]">
                      <CheckCircle className="w-3.5 h-3.5 text-[#0891B2] flex-shrink-0 mt-1" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Education & Achievements */}
        <section className={`grid grid-cols-1 md:grid-cols-2 gap-8 reveal ${eduVisible ? 'visible' : ''}`} ref={eduRef}>
          <div className="glass-card p-6 rounded-2xl border border-[#1E3A5F] space-y-4">
            <div className="flex items-center gap-3 text-[#0891B2]">
              <GraduationCap className="w-5 h-5" />
              <h2 className="font-heading text-lg font-bold text-[#F1F5F9] uppercase tracking-wider">Education</h2>
            </div>
            <div>
              <p className="font-mono text-xs text-[#0891B2]">2022 – 2026</p>
              <h3 className="font-bold text-[#F1F5F9] text-base">Bachelor of Science in Computer Science (BS CS)</h3>
              <p className="text-xs text-[#94A3B8] mt-1">AWKUM University</p>
              <p className="text-xs text-[#64748B] mt-2 leading-relaxed">
                Focused on software engineering principles, algorithms, database management systems, web architecture, and distributed systems.
              </p>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-[#1E3A5F] space-y-4">
            <div className="flex items-center gap-3 text-[#0891B2]">
              <Award className="w-5 h-5" />
              <h2 className="font-heading text-lg font-bold text-[#F1F5F9] uppercase tracking-wider">Competencies & Strengths</h2>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-[#94A3B8]">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2]" />
                Full Software Development Life Cycle (SDLC) Leadership
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2]" />
                Relational Database Design & Query Optimization
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2]" />
                Clean Code Architecture & Maintainable Refactoring
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2]" />
                International Client Technical Communication & Delivery
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2]" />
                Languages: English (Professional), Urdu (Native)
              </li>
            </ul>
          </div>
        </section>

        {/* Bottom CTA Card */}
        <div className="glass-panel p-8 rounded-3xl border border-[#0891B2]/30 text-center space-y-4">
          <h3 className="font-heading text-2xl font-bold text-[#F1F5F9]">Ready to Discuss Your Software Project?</h3>
          <p className="text-sm text-[#94A3B8] max-w-xl mx-auto">
            Available for remote full-time software engineering roles, hybrid contracts, and enterprise SaaS solutions.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link to="/start-project" className="px-6 py-3 bg-[#0891B2] text-[#060D18] font-bold rounded-xl text-sm hover:bg-[#0e7490] transition">
              Start a Project Request
            </Link>
            <a href="/Khizar_Ahmad_Resume.pdf?v=3" download="Khizar_Ahmad_Resume.pdf" className="px-6 py-3 border border-[#1E3A5F] hover:border-[#0891B2] text-[#F1F5F9] rounded-xl font-bold text-sm transition">
              Download PDF Resume
            </a>
          </div>
        </div>
      </main>
    </div>
  );
};
