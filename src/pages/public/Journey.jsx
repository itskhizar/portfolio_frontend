import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Briefcase, GraduationCap, Award, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../services/api';

export const Journey = () => {
  const [milestones, setMilestones] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState({});

  useEffect(() => {
    api.get('/journey')
      .then(res => {
        const raw = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        
        // Dynamically classify milestones so they can be filtered properly
        const processed = raw.map(m => {
          let type = 'career';
          let company = '';
          const titleLower = (m.title || '').toLowerCase();
          
          if (titleLower.includes('learning') || titleLower.includes('started') || titleLower.includes('study') || titleLower.includes('university') || titleLower.includes('school')) {
            type = 'education';
            company = 'Learning & Development';
          } else if (titleLower.includes('mastered') || titleLower.includes('adopted') || titleLower.includes('launched') || titleLower.includes('achieved')) {
            type = 'achievement';
            company = 'Milestone Achievement';
          } else {
            company = 'Professional Role';
          }
          
          return {
            ...m,
            milestone_type: m.milestone_type || type,
            company_name: m.company_name || company
          };
        });

        // Sort in descending order (newest first)
        const sorted = [...processed].sort((a, b) => {
          const da = new Date(a.event_date || a.milestone_date || 0);
          const db = new Date(b.event_date || b.milestone_date || 0);
          return db - da;
        });
        setMilestones(sorted);
      })
      .catch(err => console.log('Journey fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const fallbackMilestones = [
    {
      id: 'm1',
      title: 'Lead Solutions Architect',
      company_name: 'SYSTEMS_ARCH GLOBAL',
      milestone_type: 'career', // career, education, achievement
      event_date: '2022-01-15T12:00:00.000Z',
      description: 'Orchestrating high-scale cloud migrations and developing proprietary infrastructure frameworks for Fortune 500 tech partners.',
      icon_url: ''
    },
    {
      id: 'm2',
      title: 'M.Sc. Distributed Systems',
      company_name: 'TECH UNIVERSITY OF MUNICH',
      milestone_type: 'education',
      event_date: '2020-09-01T12:00:00.000Z',
      description: 'Thesis focused on low-latency consensus algorithms in edge computing environments. Graduated with First Class Honors.',
      icon_url: ''
    },
    {
      id: 'm3',
      title: 'Senior Software Engineer',
      company_name: 'NEURAL NETWORKS INC.',
      milestone_type: 'career',
      event_date: '2018-07-01T12:00:00.000Z',
      description: 'Specialized in Go and Rust backend development for high-frequency trading platforms. Reduced API latency by 40% across core services.',
      icon_url: ''
    },
    {
      id: 'm4',
      title: 'Backend Developer',
      company_name: 'STARTUP LABS',
      milestone_type: 'career',
      event_date: '2017-01-01T12:00:00.000Z',
      description: 'Full-stack development using Node.js and React. Built a scalable MVP from zero to 10k monthly active users in 6 months.',
      icon_url: ''
    },
    {
      id: 'm5',
      title: 'B.Sc. Computer Science',
      company_name: 'UNIVERSITY OF CALIFORNIA',
      milestone_type: 'education',
      event_date: '2013-09-01T12:00:00.000Z',
      description: 'Core foundations in data structures, algorithms, and systems programming. Dean\'s List for 6 consecutive semesters.',
      icon_url: ''
    }
  ];

  const displayedMilestones = milestones.length > 0 ? milestones : fallbackMilestones;

  // Filter lists
  const filteredMilestones = activeFilter === 'All'
    ? displayedMilestones
    : displayedMilestones.filter(m => {
      const type = m.milestone_type || 'career';
      return type.toLowerCase() === activeFilter.toLowerCase();
    });

  const toggleExpand = (id) => {
    setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getMilestoneStyle = (type) => {
    const safeType = (type || 'career').toLowerCase();
    switch (safeType) {
      case 'education':
        return {
          border: 'education-accent',
          text: 'text-[#a2eeff]',
          icon: 'school'
        };
      case 'career':
      default:
        return {
          border: 'career-accent',
          text: 'text-[#6cd3f7]',
          icon: 'work'
        };
    }
  };

  const formatMilestoneDate = (dateStr, type) => {
    if (!dateStr) return 'Ongoing';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return 'Ongoing';
    const year = date.getFullYear();
    const safeType = (type || 'career').toLowerCase();
    if (safeType === 'education') {
      return `SEPT ${year} — DEC ${year + 2}`;
    }
    return `JAN ${year} — NOW`;
  };

  return (
    <div className="bg-[#0c141f] min-h-screen text-[#dce3f3] selection:bg-[#6cd3f7]/30 custom-scrollbar relative z-10 pt-[72px]">
      {/* Background Matrix Grid */}
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0"></div>

      <main className="relative z-10 overflow-hidden min-h-screen">
        {/* Page Header */}
        <section className="max-w-[1200px] mx-auto px-8 pt-16 pb-8 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="font-mono text-[12px] uppercase tracking-widest text-[#0891B2] mb-4 block">Chronicle</span>
              <h1 className="font-heading text-5xl md:text-6xl text-[#F1F5F9] font-bold tracking-tight">My Journey</h1>
            </div>
            {/* Filter Tabs */}
            <div className="flex bg-[#19202c] p-1 rounded-xl border border-[#3e484d]/30 select-none">
              {['All', 'Education', 'Career'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveFilter(tab)}
                  className={`px-6 py-2 rounded-lg font-mono text-[12px] tracking-wider uppercase transition-colors duration-200 ${activeFilter === tab
                      ? 'bg-[#0891B2] text-[#0c141f] font-bold shadow-lg'
                      : 'text-[#bdc8ce] hover:text-[#0891B2]'
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline Section */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-[#0891B2] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <section className="max-w-[1200px] mx-auto px-8 py-16 relative">
            {/* Central Line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px timeline-line -translate-x-1/2 hidden md:block"></div>
            <div className="flex flex-col gap-12 relative">
              {filteredMilestones.map((item, idx) => {
                const styles = getMilestoneStyle(item.milestone_type);
                const isExpanded = expandedIds[item.id || item.title];
                const dateLabel = formatMilestoneDate(item.event_date, item.milestone_type);
                const isEven = idx % 2 === 0;

                return (
                  <div key={item.id || item.title} className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center relative">
                    {/* Left Side Content */}
                    <div className={`md:pr-16 order-2 md:order-1 ${isEven ? 'md:text-right' : 'md:opacity-0 md:pointer-events-none md:select-none'}`}>
                      {isEven && (
                        <div className={`glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-all duration-300 group ${styles.border}`}>
                          <div className={`flex items-center gap-3 mb-3 ${isEven ? 'md:justify-end' : ''}`}>
                            <span className="material-symbols-outlined text-[#0891B2]" style={{ fontVariationSettings: "'FILL' 1" }}>
                              {styles.icon}
                            </span>
                            <span className={`font-mono text-[12px] uppercase ${item.milestone_type === 'career' ? 'text-emerald-400' : 'text-[#a2eeff]'}`}>
                              {item.milestone_type === 'career' ? 'PRESENT' : 'POST-GRAD'}
                            </span>
                          </div>
                          <h3 className="font-heading text-xl text-[#F1F5F9] font-bold group-hover:text-[#0891B2] transition-colors">
                            {item.title}
                          </h3>
                          <p className="font-mono text-[11px] text-[#0891B2] mt-1 mb-3">
                            {item.company_name || item.institution_name}
                          </p>
                          <p className={`text-[#bdc8ce] text-sm leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}`}>
                            {item.description}
                          </p>
                          {item.description && item.description.length > 120 && (
                            <button
                              onClick={() => toggleExpand(item.id || item.title)}
                              className={`mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0891B2] hover:text-[#6cd3f7] transition ${isEven ? 'md:ml-auto md:flex-row-reverse' : ''}`}
                            >
                              {isExpanded ? (
                                <>
                                  Collapse details
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </>
                              ) : (
                                <>
                                  Expand details
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Timeline Node Badge */}
                    <div className="absolute left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#0c141f] border-2 border-[#0891B2] flex items-center justify-center z-10 hidden md:flex">
                      <span className="w-2 h-2 rounded-full bg-[#0891B2] animate-pulse"></span>
                    </div>

                    {/* Right Side Content */}
                    <div className={`md:pl-16 order-1 md:order-2 ${!isEven ? '' : 'md:opacity-0 md:pointer-events-none md:select-none'}`}>
                      {!isEven ? (
                        <div className={`glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-all duration-300 group ${styles.border}`}>
                          <div className="flex items-center gap-3 mb-3">
                            <span className="material-symbols-outlined text-[#0891B2]" style={{ fontVariationSettings: "'FILL' 1" }}>
                              {styles.icon}
                            </span>
                            <span className={`font-mono text-[12px] uppercase ${item.milestone_type === 'career' ? 'text-emerald-400' : 'text-[#a2eeff]'}`}>
                              {item.milestone_type === 'career' ? 'EXPERIENCE' : 'UNDERGRAD'}
                            </span>
                          </div>
                          <h3 className="font-heading text-xl text-[#F1F5F9] font-bold group-hover:text-[#0891B2] transition-colors">
                            {item.title}
                          </h3>
                          <p className="font-mono text-[11px] text-[#0891B2] mt-1 mb-3">
                            {item.company_name || item.institution_name}
                          </p>
                          <p className={`text-[#bdc8ce] text-sm leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}`}>
                            {item.description}
                          </p>
                          {item.description && item.description.length > 120 && (
                            <button
                              onClick={() => toggleExpand(item.id || item.title)}
                              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0891B2] hover:text-[#6cd3f7] transition"
                            >
                              {isExpanded ? (
                                <>
                                  Collapse details
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </>
                              ) : (
                                <>
                                  Expand details
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="font-mono text-[12px] text-[#0891B2] bg-[#0891B2]/10 px-3 py-1 rounded-full border border-[#0891B2]/20">
                          {dateLabel}
                        </span>
                      )}
                    </div>

                    {/* Date label layout placement for desktop (Even right side, Odd left side) */}
                    <div className={`absolute left-1/2 -translate-x-1/2 hidden md:block ${isEven ? 'pl-[450px]' : '-pr-[450px] -translate-x-[260px]'}`}>
                      {!isEven ? (
                        <span className="font-mono text-[12px] text-[#bdc8ce] bg-[#232a36] px-3 py-1 rounded-full border border-[#3e484d]/30">
                          {dateLabel}
                        </span>
                      ) : null}
                    </div>

                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Stats Grid (Bento Style) */}
        <section className="max-w-[1200px] mx-auto px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-2 glass-panel p-8 rounded-2xl flex flex-col justify-between overflow-hidden relative group">
              <div className="relative z-10">
                <h4 className="font-mono text-[12px] text-[#0891B2] mb-2 uppercase tracking-widest">Total Impact</h4>
                <p className="font-heading text-4xl text-[#F1F5F9] font-bold">11+ Years</p>
                <p className="text-[#bdc8ce] mt-2 text-sm">Combined academic excellence and commercial software engineering.</p>
              </div>
              <div className="absolute right-0 bottom-0 opacity-10 group-hover:scale-110 transition-transform duration-700">
                <span className="material-symbols-outlined text-[120px]">timeline</span>
              </div>
            </div>
            <div className="glass-panel p-8 rounded-2xl text-center border-b-4 border-emerald-500">
              <p className="font-heading text-4xl text-emerald-500 mb-2 font-bold animate-pulse">14</p>
              <p className="font-mono text-xs uppercase tracking-widest text-[#bdc8ce]">Major Projects</p>
            </div>
            <div className="glass-panel p-8 rounded-2xl text-center border-b-4 border-[#a2eeff]">
              <p className="font-heading text-4xl text-[#a2eeff] mb-2 font-bold">2</p>
              <p className="font-mono text-xs uppercase tracking-widest text-[#bdc8ce]">Degrees</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
