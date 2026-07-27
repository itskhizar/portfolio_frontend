import React, { useState, useEffect } from 'react';
import { Sparkles, Code2, HelpCircle } from 'lucide-react';
import api from '../../services/api';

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

          // Dynamically compute category tabs
          const uniqueCats = ['All', ...new Set(activeSkills.map(s => s.category))];
          setCategories(uniqueCats);
        }
      })
      .catch((err) => console.log('Skills database fetch fallbacks:', err))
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

  // Compute tabs if using fallback
  const displayedCategories = skills.length > 0
    ? categories
    : ['All', 'Frontend', 'Backend', 'DevOps', 'Data & AI'];

  // Filter logic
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

  // Renders a visual 5-dot metric matching Google Stitch Skills design
  const renderProficiencyMeter = (level) => {
    return (
      <div className="flex gap-1.5 mt-2">
        {Array.from({ length: 5 }).map((_, idx) => (
          <span
            key={idx}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${idx < level
                ? level === 5
                  ? 'bg-[#6cd3f7] shadow-[0_0_8px_rgba(108,211,247,0.7)] scale-105'
                  : 'bg-[#6cd3f7] shadow-[0_0_5px_rgba(108,211,247,0.4)]'
                : 'bg-[#2e3541]'
              }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="bg-[#0c141f] min-h-screen text-[#dce3f3] selection:bg-[#6cd3f7]/30 pt-6 sm:pt-10 pb-16 px-6 sm:px-8 max-w-[1200px] mx-auto relative z-10">
      {/* Background Grid Matrix */}
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0"></div>

      {/* Header Section */}
      <section className="mb-16 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#0891B2]/30 bg-[#0891B2]/5 mb-6">
          <span className="w-2 h-2 rounded-full bg-[#0891B2] animate-pulse"></span>
          <span className="font-mono text-[12px] text-[#0891B2] uppercase tracking-widest">Stack Architecture</span>
        </div>
        <h1 className="font-heading text-5xl md:text-7xl mb-4 text-[#F1F5F9] tracking-tight">Skills &amp; Technologies</h1>
        <p className="text-[#94A3B8] text-lg max-w-2xl leading-relaxed">
          A technical deep-dive into the specialized toolkits and frameworks utilized to architect scalable high-performance digital systems.
        </p>
      </section>

      {/* Filter Tabs */}
      <section className="mb-12 relative z-10">
        <div className="flex flex-wrap gap-3 p-1.5 bg-[#19202c] rounded-xl w-fit border border-[#3e484d]/30 select-none">
          {displayedCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-lg font-mono text-[12px] tracking-wider uppercase transition-all duration-200 ${activeCategory.toLowerCase() === cat.toLowerCase()
                  ? 'bg-[#0891B2] text-[#0c141f] font-bold shadow-lg'
                  : 'text-[#bdc8ce] hover:bg-[#232a36]'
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
          <div className="w-12 h-12 border-4 border-[#0891B2] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative z-10" id="skills-grid">
          {filteredSkills.map((skill, index) => (
            <div
              key={index}
              className="skill-card group bg-[#0F2236] border border-[#1E3A5F] p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-[#0891B2] hover:shadow-[0_0_20px_rgba(8,145,178,0.2)]"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-xl bg-[#232a36] flex items-center justify-center border border-[#3e484d]/50 group-hover:border-[#0891B2] transition-colors">
                  <span className="material-symbols-outlined text-[#0891B2] text-2xl">
                    {skill.category?.toLowerCase() === 'frontend' ? 'terminal' :
                      skill.category?.toLowerCase() === 'backend' ? 'hub' :
                        skill.category?.toLowerCase() === 'devops' ? 'cloud' :
                          skill.category?.toLowerCase() === 'database' ? 'database' : 'code'}
                  </span>
                </div>
                <span className="font-mono text-[10px] px-2 py-1 rounded bg-[#2e3541] text-[#bdc8ce] border border-[#3e484d] uppercase">
                  {skill.category}
                </span>
              </div>
              <h3 className="font-bold text-[#F1F5F9] text-[16px] mb-1">{skill.name}</h3>
              <p className="text-xs text-[#475569] mb-4">{skill.subtitle || 'Expertise Level'}</p>
              {renderProficiencyMeter(skill.proficiency_level || 4)}
            </div>
          ))}
        </div>
      )}

      {/* Proficiency Legend */}
      <section className="mt-20 border-t border-[#3e484d]/30 pt-12 relative z-10">
        <div className="bg-[#151c27] p-8 rounded-3xl border border-[#3e484d]/30 relative overflow-hidden">
          {/* Glow Background */}
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-[#0891B2]/10 blur-[100px] pointer-events-none"></div>
          <h4 className="font-mono text-[#0891B2] mb-8 uppercase tracking-widest text-center text-[12px]">Expertise Scale Legend</h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="flex flex-col items-center text-center">
              <div className="flex gap-1 mb-3">
                <span className="w-2 h-2 rounded-full bg-[#0891B2]"></span>
                <span className="w-2 h-2 rounded-full bg-[#2e3541]"></span>
                <span className="w-2 h-2 rounded-full bg-[#2e3541]"></span>
                <span className="w-2 h-2 rounded-full bg-[#2e3541]"></span>
                <span className="w-2 h-2 rounded-full bg-[#2e3541]"></span>
              </div>
              <span className="font-bold text-sm text-[#F1F5F9]">Familiar</span>
              <p className="text-[11px] text-[#475569] mt-1">Conceptual understanding</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="flex gap-1 mb-3">
                <span className="w-2 h-2 rounded-full bg-[#0891B2]"></span>
                <span className="w-2 h-2 rounded-full bg-[#0891B2]"></span>
                <span className="w-2 h-2 rounded-full bg-[#2e3541]"></span>
                <span className="w-2 h-2 rounded-full bg-[#2e3541]"></span>
                <span className="w-2 h-2 rounded-full bg-[#2e3541]"></span>
              </div>
              <span className="font-bold text-sm text-[#F1F5F9]">Working</span>
              <p className="text-[11px] text-[#475569] mt-1">Daily development usage</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="flex gap-1 mb-3">
                <span className="w-2 h-2 rounded-full bg-[#0891B2]"></span>
                <span className="w-2 h-2 rounded-full bg-[#0891B2]"></span>
                <span className="w-2 h-2 rounded-full bg-[#0891B2]"></span>
                <span className="w-2 h-2 rounded-full bg-[#2e3541]"></span>
                <span className="w-2 h-2 rounded-full bg-[#2e3541]"></span>
              </div>
              <span className="font-bold text-sm text-[#F1F5F9]">Proficient</span>
              <p className="text-[11px] text-[#475569] mt-1">Deep system integration</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="flex gap-1 mb-3">
                <span className="w-2 h-2 rounded-full bg-[#0891B2]"></span>
                <span className="w-2 h-2 rounded-full bg-[#0891B2]"></span>
                <span className="w-2 h-2 rounded-full bg-[#0891B2]"></span>
                <span className="w-2 h-2 rounded-full bg-[#0891B2]"></span>
                <span className="w-2 h-2 rounded-full bg-[#2e3541]"></span>
              </div>
              <span className="font-bold text-sm text-[#F1F5F9]">Advanced</span>
              <p className="text-[11px] text-[#475569] mt-1">Optimization &amp; Architecture</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="flex gap-1 mb-3">
                <span className="w-2 h-2 rounded-full bg-[#0891B2] shadow-[0_0_5px_#6cd3f7]"></span>
                <span className="w-2 h-2 rounded-full bg-[#0891B2] shadow-[0_0_5px_#6cd3f7]"></span>
                <span className="w-2 h-2 rounded-full bg-[#0891B2] shadow-[0_0_5px_#6cd3f7]"></span>
                <span className="w-2 h-2 rounded-full bg-[#0891B2] shadow-[0_0_5px_#6cd3f7]"></span>
                <span className="w-2 h-2 rounded-full bg-[#0891B2] shadow-[0_0_5px_#6cd3f7]"></span>
              </div>
              <span className="font-bold text-sm text-[#F1F5F9]">Mastery</span>
              <p className="text-[11px] text-[#475569] mt-1">Subject matter expert</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
