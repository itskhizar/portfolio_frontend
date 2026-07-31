import React, { useState, useEffect } from 'react';
import api from '../../services/api';

// Official technology URL map — used to make each skill card clickable
const TECH_URLS = {
  'React': 'https://react.dev',
  'TypeScript / React': 'https://react.dev',
  'TypeScript': 'https://www.typescriptlang.org',
  'Node.js': 'https://nodejs.org',
  'Node.js / Go': 'https://nodejs.org',
  'NestJS': 'https://nestjs.com',
  'PHP': 'https://www.php.net',
  'PHP 8': 'https://www.php.net',
  'Laravel': 'https://laravel.com',
  'PostgreSQL': 'https://www.postgresql.org',
  'PostgreSQL / Redis': 'https://www.postgresql.org',
  'MySQL': 'https://www.mysql.com',
  'Tailwind': 'https://tailwindcss.com',
  'Tailwind / CSS3': 'https://tailwindcss.com',
  'Tailwind CSS': 'https://tailwindcss.com',
  'Docker': 'https://www.docker.com',
  'Docker / Terraform': 'https://www.docker.com',
  'Kubernetes': 'https://kubernetes.io',
  'Kubernetes / AWS': 'https://aws.amazon.com',
  'AWS': 'https://aws.amazon.com',
  'Python': 'https://www.python.org',
  'Python / Django': 'https://www.python.org',
  'Go': 'https://go.dev',
  'Redis': 'https://redis.io',
  'PyTorch / TensorFlow': 'https://pytorch.org',
  'Next.js': 'https://nextjs.org',
  'WordPress': 'https://wordpress.org',
  'Shopify': 'https://www.shopify.com',
  'GraphQL': 'https://graphql.org',
  'Vue': 'https://vuejs.org',
  'MongoDB': 'https://www.mongodb.com',
};

function getTechUrl(skill) {
  // If the skill record has an icon_url that is a valid URL, use it
  if (skill.icon_url && skill.icon_url.startsWith('http')) return skill.icon_url;
  const name = skill.name || '';
  // Exact match first
  if (TECH_URLS[name]) return TECH_URLS[name];
  // Partial match fallback
  for (const [key, url] of Object.entries(TECH_URLS)) {
    if (name.toLowerCase().includes(key.toLowerCase())) return url;
  }
  // Google search as last resort
  return `https://www.google.com/search?q=${encodeURIComponent(name + ' official documentation')}`;
}

export const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/skills')
      .then((res) => {
        if (Array.isArray(res.data)) {
          const activeSkills = res.data.filter(s => s.is_active);
          setSkills(activeSkills);
          const uniqueCats = ['All', ...new Set(activeSkills.map(s => s.category))];
          setCategories(uniqueCats);
        }
      })
      .catch((err) => console.log('Skills fetch fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  const fallbackSkills = [
    { name: 'TypeScript / React', category: 'Frontend', proficiency_level: 5, subtitle: 'Enterprise Application Logic' },
    { name: 'Node.js / Go', category: 'Backend', proficiency_level: 4, subtitle: 'Distributed Microservices' },
    { name: 'Kubernetes / AWS', category: 'DevOps', proficiency_level: 4, subtitle: 'Cloud Infrastructure' },
    { name: 'PostgreSQL / Redis', category: 'Database', proficiency_level: 5, subtitle: 'Persistence & Caching' },
    { name: 'Tailwind / CSS3', category: 'Frontend', proficiency_level: 5, subtitle: 'Atomic UI Systems' },
    { name: 'Python / Django', category: 'Backend', proficiency_level: 3, subtitle: 'RESTful System Architectures' },
    { name: 'PyTorch / TensorFlow', category: 'Data & AI', proficiency_level: 3, subtitle: 'ML & Neural Networks' },
    { name: 'Docker / Terraform', category: 'DevOps', proficiency_level: 5, subtitle: 'Infrastructure as Code' }
  ];

  const displayedSkills = skills.length > 0 ? skills : fallbackSkills;

  const displayedCategories = skills.length > 0
    ? categories
    : ['All', 'Frontend', 'Backend', 'DevOps', 'Data & AI'];

  const filteredSkills = activeCategory === 'All'
    ? displayedSkills
    : displayedSkills.filter(s => {
      const cat = s.category.toLowerCase();
      const active = activeCategory.toLowerCase();
      if (active === 'data & ai' || active === 'data') {
        return cat.includes('data') || cat.includes('ai');
      }
      return cat === active;
    });

  const getCategoryIcon = (category) => {
    const c = category?.toLowerCase() || '';
    if (c === 'frontend') return 'terminal';
    if (c === 'backend') return 'hub';
    if (c === 'devops') return 'cloud';
    if (c === 'database') return 'database';
    if (c.includes('data') || c.includes('ai')) return 'psychology';
    return 'code';
  };

  const renderProficiencyMeter = (level) => (
    <div className="flex gap-1.5 mt-2">
      {Array.from({ length: 5 }).map((_, idx) => (
        <span
          key={idx}
          className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
            idx < level
              ? level === 5
                ? 'bg-[#22D3EE] shadow-[0_0_8px_rgba(34,211,238,0.7)] scale-105'
                : 'bg-[#22D3EE] shadow-[0_0_5px_rgba(34,211,238,0.4)]'
              : 'bg-[#1E3A5F]'
          }`}
        />
      ))}
    </div>
  );

  return (
    <div className="bg-[#060D18] min-h-screen text-[#dce3f3] selection:bg-[#22D3EE]/30 pt-6 sm:pt-10 pb-16 px-6 sm:px-8 max-w-[1200px] mx-auto relative z-10">
      {/* Background Grid */}
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0" />

      {/* Header */}
      <section className="mb-16 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/5 mb-6">
          <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-pulse" />
          <span className="font-mono text-[12px] text-[#22D3EE] uppercase tracking-widest">Stack Architecture</span>
        </div>
        <h1 className="font-heading text-5xl md:text-7xl mb-4 text-[#F1F5F9] tracking-tight">Skills & Technologies</h1>
        <p className="text-[#94A3B8] text-lg max-w-2xl leading-relaxed">
          A technical deep-dive into the specialised toolkits and frameworks used to architect scalable, high-performance digital systems.
          <span className="block mt-1 text-sm text-[#64748B] font-mono">Click any card to visit the official documentation ↗</span>
        </p>
      </section>

      {/* Filter Tabs */}
      <section className="mb-12 relative z-10">
        <div className="flex flex-wrap gap-3 p-1.5 bg-[#0B1423] rounded-xl w-fit border border-[#1E3A5F]/40 select-none">
          {displayedCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-lg font-mono text-[12px] tracking-wider uppercase transition-all duration-200 ${
                activeCategory.toLowerCase() === cat.toLowerCase()
                  ? 'bg-[#22D3EE] text-[#060D18] font-bold shadow-lg'
                  : 'text-[#64748B] hover:bg-[#1E3A5F]/50 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Skills Grid */}
      {loading ? (
        <div className="flex justify-center py-20 relative z-10">
          <div className="w-12 h-12 border-4 border-[#22D3EE] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 relative z-10" id="skills-grid">
          {filteredSkills.map((skill, index) => {
            const techUrl = getTechUrl(skill);
            return (
              <a
                key={index}
                href={techUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`Visit official ${skill.name} website`}
                className="group bg-[#0B1423] border border-[#1E3A5F]/70 p-5 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-[#22D3EE]/50 hover:shadow-[0_4px_24px_rgba(34,211,238,0.12)] hover:bg-[#0F2236] block"
              >
                {/* Top row: icon + category badge + external link arrow */}
                <div className="flex justify-between items-start mb-5">
                  <div className="w-11 h-11 rounded-xl bg-[#1E3A5F]/40 flex items-center justify-center border border-[#1E3A5F] group-hover:border-[#22D3EE]/50 transition-colors">
                    <span className="material-symbols-outlined text-[#22D3EE] text-xl group-hover:scale-110 transition-transform">
                      {getCategoryIcon(skill.category)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[9px] px-2 py-0.5 rounded-md bg-[#1E3A5F]/60 text-[#64748B] border border-[#1E3A5F] uppercase tracking-wider">
                      {skill.category}
                    </span>
                    <span
                      className="material-symbols-outlined text-[14px] text-[#475569] group-hover:text-[#22D3EE] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                      style={{ fontVariationSettings: "'FILL' 0" }}
                    >
                      open_in_new
                    </span>
                  </div>
                </div>

                {/* Skill name */}
                <h3 className="font-bold text-[#E2E8F0] text-[15px] mb-1 group-hover:text-[#22D3EE] transition-colors leading-snug">
                  {skill.name}
                </h3>

                {/* Subtitle */}
                <p className="text-[11px] text-[#475569] mb-4 group-hover:text-[#64748B] transition-colors">
                  {skill.subtitle || 'Expertise Level'}
                </p>

                {/* Proficiency dots */}
                {renderProficiencyMeter(skill.proficiency_level || 4)}
              </a>
            );
          })}
        </div>
      )}

      {/* Proficiency Legend */}
      <section className="mt-20 border-t border-[#1E3A5F]/40 pt-12 relative z-10">
        <div className="bg-[#0B1423] p-8 rounded-3xl border border-[#1E3A5F]/40 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-[#22D3EE]/5 blur-[100px] pointer-events-none" />
          <h4 className="font-mono text-[#22D3EE] mb-8 uppercase tracking-widest text-center text-[11px]">
            Expertise Scale
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {[
              { label: 'Familiar', desc: 'Conceptual understanding', dots: 1 },
              { label: 'Working', desc: 'Daily development usage', dots: 2 },
              { label: 'Proficient', desc: 'Deep system integration', dots: 3 },
              { label: 'Advanced', desc: 'Optimization & Architecture', dots: 4 },
              { label: 'Mastery', desc: 'Subject matter expert', dots: 5 },
            ].map(({ label, desc, dots }) => (
              <div key={label} className="flex flex-col items-center text-center">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span
                      key={i}
                      className={`w-2 h-2 rounded-full ${
                        i < dots
                          ? dots === 5
                            ? 'bg-[#22D3EE] shadow-[0_0_5px_rgba(34,211,238,0.8)]'
                            : 'bg-[#22D3EE]'
                          : 'bg-[#1E3A5F]'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-bold text-sm text-[#F1F5F9]">{label}</span>
                <p className="text-[11px] text-[#475569] mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
