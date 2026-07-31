import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Star
} from 'lucide-react';
import api from '../../services/api';
import { useReveal } from '../../hooks/useReveal';
import { mergeProfile, DEFAULT_PROFILE, getReviewComment, unwrapList } from '../../utils/apiHelpers';
import { ServiceCard } from '../../components/ServiceCard';
import { useServices, FALLBACK_SERVICES } from '../../hooks/useServices';

const DEFAULT_PROFILE_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD9Mn0TRrxznYBFhwBcLuRS3zuxHqtlhaYJi4SKWs3Ni755t3_exrIULhmc3VuUXnMCjggvVUXNNeDVb19GUjJVCBzll9SZIvMvEYEhokazIy5wI56NPHiCWO11vvZBvYX4t-96jFptHRMNYC8hojEOy3F3BKkEhYq2cDCRzUZoxpIck8E_41w_n05fni-WeDDCLbniWKoIvpiJBt3u5hAkqZ7-aiKSSDgCJXFTD54NvqPC2wXD_XnFzwd82Q2jq7QTAfvhIl6To9ai';

const PROCESS_PHASES = [
  'Discovery', 'Strategy', 'Architecture', 'Design',
  'Development', 'QA Testing', 'Deployment', 'Support'
];

// CATEGORY_ICONS moved to src/hooks/useServices.js (SERVICE_ICON_MAP)
// Kept here only as empty placeholder to avoid breaking any remaining references
const CATEGORY_ICONS = {};

const getAvailabilityLabel = (status) => {
  if (status === 'available') return 'Available for Projects';
  if (status === 'busy') return 'Limited Availability';
  return 'Currently Unavailable';
};

export const Home = () => {
  const [profile, setProfile] = useState({ ...DEFAULT_PROFILE, social_links: { ...DEFAULT_PROFILE.social_links } });

  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);

  // Typewriter effect state
  const [typingText, setTypingText] = useState('Full-Stack Software Engineer');
  const words = ['Full-Stack Software Engineer', 'MERN & LAMP Stack Expert', 'React & Laravel Architect', 'SaaS Platform Engineer'];


  useEffect(() => {
    // 1. Fetch Profile
    api.get('/profile')
      .then(res => {
        if (res.data) setProfile(mergeProfile(res.data));
      })
      .catch(err => console.log('Profile API fallbacks:', err));

    // 2. Fetch Top Skills (featured or top 8)
    api.get('/skills')
      .then(res => {
        if (Array.isArray(res.data)) {
          const sorted = [...res.data]
            .filter(s => s.is_active)
            .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
            .slice(0, 8);
          setSkills(sorted);
        }
      })
      .catch(err => console.log('Skills Snapshot fallbacks:', err));

    // 3. Fetch Featured Projects
    api.get('/portfolio-projects')
      .then(res => {
        const list = unwrapList(res);
        const featured = list
          .filter(p => p.is_published && p.is_featured)
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
          .slice(0, 3);
        setProjects(featured);
      })
      .catch(err => console.log('Projects Snapshot fallbacks:', err))
      .finally(() => setProjectsLoaded(true));

    // 4. Fetch Service Categories
    api.get('/service-categories')
      .then(res => {
        if (Array.isArray(res.data)) {
          const active = res.data
            .filter(c => c.is_active)
            .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
          setCategories(active);
        }
      })
      .catch(err => console.log('Service Categories Snapshot fallbacks:', err));

    // 4b. Services fetched via useServices hook below — removed from here

    // 5. Fetch Client Reviews
    api.get('/project-reviews/public')
      .then(res => {
        const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        const approved = list.filter(r => r.status === 'approved');
        setReviews(approved);
      })
      .catch(err => console.log('Reviews Snapshot fallbacks:', err));

    // 6. Fetch Recent Blogs
    api.get('/blog-posts')
      .then(res => {
        const posts = Array.isArray(res.data) ? res.data : res.data?.data || [];
        const activePosts = posts.filter(b => b.is_published).slice(0, 2);
        setBlogs(activePosts);
      })
      .catch(err => console.log('Blog Snapshot fallbacks:', err));
  }, []);

  // Typewriter effect logic
  useEffect(() => {
    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let timeoutId;

    const type = () => {
      const currentWord = words[wordIdx];
      if (isDeleting) {
        setTypingText(currentWord.substring(0, charIdx - 1));
        charIdx--;
      } else {
        setTypingText(currentWord.substring(0, charIdx + 1));
        charIdx++;
      }

      let speed = isDeleting ? 50 : 150;

      if (!isDeleting && charIdx === currentWord.length) {
        isDeleting = true;
        speed = 2000;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        wordIdx = (wordIdx + 1) % words.length;
        speed = 500;
      }

      timeoutId = setTimeout(type, speed);
    };

    timeoutId = setTimeout(type, 100);
    return () => clearTimeout(timeoutId);
  }, []);

  // Review Carousel controls
  const nextReview = () => {
    if (reviews.length === 0) return;
    setCurrentReviewIndex(prev => (prev + 1) % reviews.length);
  };
  const prevReview = () => {
    if (reviews.length === 0) return;
    setCurrentReviewIndex(prev => (prev - 1 + reviews.length) % reviews.length);
  };

  // Fallbacks
  const fallbackSkills = [
    { name: 'React', category: 'Frontend' },
    { name: 'TypeScript', category: 'Frontend' },
    { name: 'Tailwind', category: 'Design' },
    { name: 'Next.js', category: 'Frontend' },
    { name: 'NestJS', category: 'Backend' },
    { name: 'Node.js', category: 'Backend' },
    { name: 'REST & GraphQL', category: 'Backend' },
    { name: 'PostgreSQL', category: 'Database' }
  ];

  const fallbackProjects = [
    {
      id: 'p1',
      title: 'QuantLib Analytics',
      short_description: 'Enterprise-grade real-time market visualization for institutional liquidity providers.',
      category: 'Analytics',
      tech_stack: ['Analytics', 'Web3'],
      likes_count: 124,
      thumbnail_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBhFaNANG8qHFhvXeEAu3_pmBkCbiotUosiqDpQdRSj8VD0BqMv9xqD2mlDS2vNQ_4BP7y8hbBy-mC_NXCZ3Nmy5mAh86A5kbx9D2VKTGNA2JPuRFWhTOhrht6BDVFDKMq4zw5qzLcNi-YwcnVL8KhzTuGtoTwMFrPBAWLxYKwWxWCDs7sI0xjnNs0ougfnESD7qTB5l9a_2C45UC_UoSo1-_pRx1plqUh4Xm8-ikryWK72iHMzNO-0FdSFgowC3HyIE17AJqfX6dgZ'
    },
    {
      id: 'p2',
      title: 'Vertex Engine',
      short_description: 'Distributed microservices orchestrator built for high-throughput logistics systems.',
      category: 'Cloud',
      tech_stack: ['Cloud', 'Infrastructure'],
      likes_count: 89,
      thumbnail_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDYNd8L1AbI4eIAtJalCTQH0bEsKSap-Fjmt-98E4Gts8Qc5LeSh8vVoNpM4DEWHjoeitmlZtVcWYJhC03gQ6-CezwHi3oALdeh-xs1Pscks2zU41G4ZLYTTp8KcnrZ-CrDaVL6PDu99BObkeQnslBVhn6tpELxFo7N_rIonw6NmbCfdXpffcM5Zk3Xb-EXgdAPDLkwLPfNQQGps7ZitYi05_LS7kqOVlHHIlrr666YTxggWydkmVgmKWTttjskwUUhAOGzNun8096u'
    },
    {
      id: 'p3',
      title: 'NeonSync App',
      short_description: 'Mobile-first biometric payment gateway with end-to-end encrypted transaction routing.',
      category: 'Fintech',
      tech_stack: ['Fintech', 'Security'],
      likes_count: 215,
      thumbnail_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuABHWTzezVojVT6j7xGtSNrF1FgozLY_9SCe1A2eeVIg0KD8ZLMK0mcGC6EL0tQe_7Z_t2ivEqttKqHtcqJc1xoYrPnQM7BPxDStTWZ4VIaRGJULyQSyHNr7Xd9nlEePWf6LvGze8PgJyC0_ZbC8Z-qO0a1nZ4JU-dh9PJg4vUK6jASRpljUGnr3yPLHuUnJSJCX7aPxTu1AAgobmUDQTDXkfzGpH4Ps7_XW0ow2A3T2s0DbvtLoeIAVxKdeUp_oUKjpDHfwUSevY1-'
    }
  ];

  const fallbackReviews = [
    {
      reviewer_name: 'Marcus Thorne',
      project_category: 'CTO, SaaS Development',
      review_text: "Khizar's ability to translate our abstract requirements into a high-performance system was exceptional. The codebase is clean, the deployment was flawless, and the performance exceeds all expectations."
    },
    {
      reviewer_name: 'Sarah Chen',
      project_category: 'Founder, Fintech-X',
      review_text: "Exceptional attention to detail in the API architecture. Best freelancer we've worked with in years."
    },
    {
      reviewer_name: 'David Miller',
      project_category: 'VP Product, Cloud Scale',
      review_text: "Delivered a complex multi-tenant system ahead of schedule. Highly recommend for SaaS projects."
    }
  ];

  const fallbackBlogs = [
    {
      id: 'b1',
      title: 'The Case for Rust in Critical APIs',
      excerpt: 'Why we migrated our core logic from TypeScript to Rust for 400% performance gains in high-throughput environments.',
      category: 'Infrastructure',
      slug: 'case-for-rust-in-critical-apis'
    },
    {
      id: 'b2',
      title: 'Building Multi-Tenant SaaS on NestJS',
      excerpt: 'A deep dive into dynamic database connection pooling and schema isolation for scalable multitenancy.',
      category: 'Engineering',
      slug: 'building-multi-tenant-saas-nestjs'
    }
  ];

  const displayedSkills = skills.length > 0 ? skills : fallbackSkills;
  const displayedProjects = projectsLoaded ? projects : fallbackProjects;
  const displayedReviews = reviews.length > 0 ? reviews : fallbackReviews;
  const displayedBlogs = blogs.length > 0 ? blogs : fallbackBlogs;
  const featuredProject = displayedProjects[0];
  const secondaryProjects = displayedProjects.slice(1, 3);

  const [aboutRef, aboutVisible] = useReveal();
  const [stackRef, stackVisible] = useReveal();
  const [portfolioRef, portfolioVisible] = useReveal();
  const [servicesRef, servicesVisible] = useReveal();
  const [processRef, processVisible] = useReveal();
  const [howItWorksRef, howItWorksVisible] = useReveal();
  const [whyMeRef, whyMeVisible] = useReveal();
  const [faqRef, faqVisible] = useReveal();
  const [openFaq, setOpenFaq] = React.useState(null);

  const renderStars = (level = 4) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${star <= (level || 4) ? 'text-[#22D3EE] fill-[#22D3EE]' : 'text-[#1E3A5F]'}`}
        />
      ))}
    </div>
  );

  const staggerDelays = ['reveal-delay-1', 'reveal-delay-2', 'reveal-delay-3', 'reveal-delay-4'];

  // Services loaded via useServices hook (manages API + fallback automatically)
  const { services: apiServices } = useServices({ limit: 6 });
  const displayedServices = apiServices;

  const PROCESS_SUBTEXTS = {
    'Discovery': 'Scope & Spec',
    'Strategy': 'Roadmap Plan',
    'Architecture': 'System Design',
    'Design': 'Figma & UI/UX',
    'Development': 'Vite & NestJS',
    'QA Testing': 'E2E Validation',
    'Deployment': 'AWS & Vercel',
    'Support': 'SLA & Scale'
  };

  return (
    <div className="bg-[#060D18] text-[#dce3f3] select-none">
      {/* ────────────────────────────────────────── HERO SECTION ────────────────────────────────────────── */}
      <header className="relative dot-matrix overflow-hidden pt-4 sm:pt-8 lg:pt-10 pb-12 sm:pb-16 lg:pb-20 border-b border-[#1E3A5F]/20">
        {/* Ambient Glows */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#0891B2]/5 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-indigo-950/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center relative z-10">
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <div
              className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-[#10B9810c] border border-[#10B98125] rounded-full mb-5 hero-fade-up"
              style={{ animationDelay: '0.05s' }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-mono text-[11px] text-emerald-400 uppercase tracking-widest">
                {getAvailabilityLabel(profile.availability_status)}
              </span>
            </div>

            <h1
              className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-[76px] font-extrabold tracking-tighter mb-3 leading-[0.95] text-transparent bg-clip-text bg-gradient-to-r from-[#f1f5f9] via-white to-[#94a3b8] hero-fade-up"
              style={{ animationDelay: '0.12s' }}
            >
              {(profile.name || 'Khizar').split(' ')[0]}
            </h1>

            <div className="h-10 mb-4 hero-fade-up flex items-center" style={{ animationDelay: '0.2s' }}>
              <p className="font-heading text-2xl sm:text-3xl md:text-4xl text-[#22D3EE] font-bold typing-cursor inline">
                {typingText}
              </p>
            </div>

            <p
              className="text-[#94A3B8] text-base sm:text-lg max-w-xl mb-8 leading-relaxed hero-fade-up"
              style={{ animationDelay: '0.28s' }}
            >
              {profile.tagline || profile.bio}
            </p>

            <div
              className="flex flex-col sm:flex-row gap-4 mb-6 w-full sm:w-auto hero-fade-up"
              style={{ animationDelay: '0.36s' }}
            >
              <Link
                to="/start-project"
                className="px-8 py-4 bg-[#22D3EE] text-[#060D18] rounded-xl font-bold text-base sm:text-lg hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_0_30px_rgba(34,211,238,0.35)] transition-all duration-300 text-center"
              >
                {profile.cta_primary_label || 'Hire Me Now'}
              </Link>
              <Link
                to="/projects"
                className="px-8 py-4 border border-[#1E3A5F] hover:bg-[#0c141f] hover:border-[#22D3EE]/40 text-[#dce3f3] rounded-xl font-bold text-base sm:text-lg transition-all duration-300 flex items-center justify-center gap-2 group text-center"
              >
                <span>{profile.cta_secondary_label || 'View My Work'}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-350" />
              </Link>
            </div>

            <a
              href="/Khizar_Ahmad_Resume.pdf?v=3"
              download="Khizar_Ahmad_Resume.pdf"
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto mx-auto sm:mx-0 justify-center inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-xs font-mono font-bold tracking-wider uppercase text-[#22D3EE] bg-[#0F2236]/90 border border-[#22D3EE]/35 hover:border-[#22D3EE] hover:bg-[#22D3EE]/15 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 shadow-lg shadow-cyan-950/50 mb-8 hero-fade-up group"
              style={{ animationDelay: '0.42s' }}
            >
              <Download className="w-4 h-4 text-[#22D3EE] group-hover:translate-y-0.5 transition-transform" />
              <span>Download Resume</span>
            </a>

            {/* Social Icons Row */}
            <div
              className="flex items-center justify-center sm:justify-start gap-6 pt-5 border-t border-[#1E3A5F]/20 w-full sm:w-fit hero-fade-up"
              style={{ animationDelay: '0.48s' }}
            >
              <a className="text-[#94A3B8] hover:text-[#22D3EE] transition-colors flex items-center gap-2 text-xs font-mono tracking-wider uppercase" href={profile.social_links.github || 'https://github.com/itskhizar'} target="_blank" rel="noreferrer">
                <span className="material-symbols-outlined text-[18px]">terminal</span>
                <span>GitHub</span>
              </a>
              <a className="text-[#94A3B8] hover:text-[#22D3EE] transition-colors flex items-center gap-2 text-xs font-mono tracking-wider uppercase" href={profile.social_links.linkedin || 'https://www.linkedin.com/in/khizar-ahmad-0b2935248/'} target="_blank" rel="noreferrer">
                <span className="material-symbols-outlined text-[18px]">share</span>
                <span>LinkedIn</span>
              </a>
              <a className="text-[#94A3B8] hover:text-[#22D3EE] transition-colors flex items-center gap-2 text-xs font-mono tracking-wider uppercase" href={profile.social_links.whatsapp || 'https://wa.me/923328912706'} target="_blank" rel="noreferrer">
                <span className="material-symbols-outlined text-[18px]">chat</span>
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex justify-center items-center py-6 lg:py-0 hero-fade-up" style={{ animationDelay: '0.55s' }}>

            {/* Ambient background glow */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div style={{ width: '320px', height: '320px', background: 'radial-gradient(ellipse, rgba(34,211,238,0.12) 0%, transparent 70%)', borderRadius: '50%' }} />
            </div>

            {/* Main portrait container — responsive size scaling for mobile */}
            <div className="relative hero-portrait-zone w-[220px] h-[220px] sm:w-[260px] sm:h-[260px] md:w-[280px] md:h-[280px] flex items-center justify-center">

              {/* ── Circular Portrait Frame ── */}
              <div
                className="hero-portrait-frame w-full h-full cursor-pointer relative z-10"
                style={{
                  borderRadius: '50%',
                }}
              >
                {/* Outer glowing border ring */}
                <div
                  className="absolute inset-[-4px] rounded-full pointer-events-none z-20"
                  style={{
                    background: 'linear-gradient(135deg, rgba(34,211,238,0.85) 0%, rgba(8,145,178,0.25) 50%, rgba(34,211,238,0.7) 100%)',
                    padding: '2px',
                    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    WebkitMaskComposite: 'xor',
                    maskComposite: 'exclude',
                  }}
                />

                {/* Image clipping wrapper */}
                <div
                  className="w-full h-full overflow-hidden relative rounded-full"
                >
                  {/* Greyscale layer — visible by default */}
                  <img
                    alt="Khizar — Software Engineer"
                    className="hero-img-bw absolute inset-0 w-full h-full object-contain"
                    style={{ imageRendering: '-webkit-optimize-contrast' }}
                    src="/portfolio_image-cropped.png"
                    draggable={false}
                  />
                  {/* Color layer — revealed on hover */}
                  <img
                    alt=""
                    className="hero-img-color absolute inset-0 w-full h-full object-contain"
                    style={{ imageRendering: '-webkit-optimize-contrast' }}
                    src="/portfolio_image-cropped.png"
                    draggable={false}
                    aria-hidden="true"
                  />
                  {/* Subtle top shine shimmer */}
                  <div className="absolute top-0 left-0 right-0 h-16 pointer-events-none z-10 rounded-t-full"
                    style={{ background: 'linear-gradient(to bottom, rgba(34,211,238,0.08) 0%, transparent 100%)' }} />
                  {/* Bottom fade overlay for clean blending */}
                  <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none z-10 rounded-b-full"
                    style={{ background: 'linear-gradient(to top, rgba(6,13,24,0.6) 0%, transparent 100%)' }} />
                </div>

                {/* Subtle inner ring */}
                <div className="absolute inset-[6px] rounded-full border border-[#22D3EE]/25 pointer-events-none z-10" />
              </div>

              {/* ── AVAILABLE badge (bottom center) ── */}
              <div className="absolute bottom-[-22px] left-1/2 -translate-x-1/2 z-30">
                <div className="glass-panel px-4 py-1.5 rounded-full flex items-center gap-2 text-[10px] font-mono shadow-xl shadow-black/50">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span className="text-emerald-400 font-bold tracking-widest">AVAILABLE</span>
                </div>
              </div>

              {/* ── 6 Tech Tags (Desktop: floating around portrait ring) ── */}

              {/* 1. React · top-left */}
              <div className="hidden md:flex absolute z-20 hero-tag hero-tag-react" style={{ top: '-12px', left: '-25px', '--tag-delay': '0s', animationDelay: '0.3s' }}>
                <div className="glass-panel flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-mono shadow-lg shadow-black/40 hover:border-[#22D3EE]/60 hover:scale-110 transition-all duration-300 cursor-default select-none">
                  <span className="w-2 h-2 rounded-full bg-[#61DAFB] animate-pulse flex-shrink-0" />
                  <span className="text-slate-200 font-bold">React</span>
                </div>
              </div>

              {/* 2. Laravel · top-right */}
              <div className="hidden md:flex absolute z-20 hero-tag hero-tag-laravel" style={{ top: '-12px', right: '-25px', '--tag-delay': '0.6s', animationDelay: '0.4s' }}>
                <div className="glass-panel flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-mono shadow-lg shadow-black/40 hover:border-[#22D3EE]/60 hover:scale-110 transition-all duration-300 cursor-default select-none">
                  <span className="w-2 h-2 rounded-full bg-[#FF2D20] animate-pulse flex-shrink-0" />
                  <span className="text-slate-200 font-bold">Laravel</span>
                </div>
              </div>

              {/* 3. Node.js · middle-left */}
              <div className="hidden md:flex absolute z-20 hero-tag hero-tag-node" style={{ top: '40%', left: '-55px', '--tag-delay': '1.2s', animationDelay: '0.6s' }}>
                <div className="glass-panel flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-mono shadow-lg shadow-black/40 hover:border-[#22D3EE]/60 hover:scale-110 transition-all duration-300 cursor-default select-none">
                  <span className="w-2 h-2 rounded-full bg-[#68A063] flex-shrink-0" />
                  <span className="text-slate-200 font-bold">Node.js</span>
                </div>
              </div>

              {/* 4. NestJS · middle-right */}
              <div className="hidden md:flex absolute z-20 hero-tag hero-tag-nest" style={{ top: '40%', right: '-55px', '--tag-delay': '1.8s', animationDelay: '0.8s' }}>
                <div className="glass-panel flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-mono shadow-lg shadow-black/40 hover:border-[#22D3EE]/60 hover:scale-110 transition-all duration-300 cursor-default select-none">
                  <span className="w-2 h-2 rounded-full bg-[#E0234E] animate-pulse flex-shrink-0" />
                  <span className="text-slate-200 font-bold">NestJS</span>
                </div>
              </div>

              {/* 5. MySQL · bottom-left */}
              <div className="hidden md:flex absolute z-20 hero-tag hero-tag-mysql" style={{ bottom: '-12px', left: '-25px', '--tag-delay': '2.4s', animationDelay: '1.0s' }}>
                <div className="glass-panel flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-mono shadow-lg shadow-black/40 hover:border-[#22D3EE]/60 hover:scale-110 transition-all duration-300 cursor-default select-none">
                  <span className="w-2 h-2 rounded-full bg-[#00758F] flex-shrink-0" />
                  <span className="text-slate-200 font-bold">MySQL</span>
                </div>
              </div>

              {/* 6. PostgreSQL · bottom-right */}
              <div className="hidden md:flex absolute z-20 hero-tag hero-tag-pg" style={{ bottom: '-12px', right: '-25px', '--tag-delay': '3.0s', animationDelay: '1.2s' }}>
                <div className="glass-panel flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-mono shadow-lg shadow-black/40 hover:border-[#22D3EE]/60 hover:scale-110 transition-all duration-300 cursor-default select-none">
                  <span className="w-2 h-2 rounded-full bg-[#336791] flex-shrink-0" />
                  <span className="text-slate-200 font-bold">PostgreSQL</span>
                </div>
              </div>

            </div>

            {/* ── 6 Tech Tags (Mobile: responsive flex wrap below portrait) ── */}
            <div className="flex md:hidden flex-wrap justify-center gap-2 mt-8 px-2 max-w-sm mx-auto">
              {[
                { name: 'React', color: '#61DAFB' },
                { name: 'Laravel', color: '#FF2D20' },
                { name: 'NestJS', color: '#E0234E' },
                { name: 'Node.js', color: '#68A063' },
                { name: 'PostgreSQL', color: '#336791' },
                { name: 'MySQL', color: '#00758F' },
              ].map((tag) => (
                <div key={tag.name} className="glass-panel flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono shadow-md border border-[#1E3A5F]/60">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: tag.color }} />
                  <span className="text-slate-200 font-semibold">{tag.name}</span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </header>

      {/* ────────────────────────────────────────── PROFESSIONAL HIGHLIGHTS ────────────────────────────────────────── */}
      <section className="py-8 bg-[#040912] border-y border-[#1E3A5F]/40 relative z-20">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6">
          {[
            { icon: 'school', title: 'BS CS Graduate', sub: 'Hazara University' },
            { icon: 'code_blocks', title: 'Software Engineer', sub: 'Full-Stack Architecture' },
            { icon: 'rocket_launch', title: '6+ Live Apps', sub: 'Production Systems' },
            { icon: 'public', title: 'Global Clients', sub: 'UK & International' },
            { icon: 'terminal', title: 'MERN & LAMP Stacks', sub: 'React • Laravel • Node • PHP' }
          ].map((item, idx) => (
            <div key={idx} className="glass-panel p-4 rounded-xl border border-[#1E3A5F]/50 flex flex-col items-center text-center hover:border-[#22D3EE]/50 hover:bg-[#0F2236]/60 transition-all duration-300">
              <span className="material-symbols-outlined text-[#22D3EE] text-2xl mb-1.5">{item.icon}</span>
              <span className="font-heading font-bold text-xs sm:text-sm text-[#F1F5F9]">{item.title}</span>
              <span className="font-mono text-[10px] text-[#64748B] uppercase tracking-wider mt-0.5">{item.sub}</span>
            </div>
          ))}
        </div>
      </section>


      {/* ────────────────────────────────────────── WHAT I CAN BUILD (CAPABILITY SECTION) ────────────────────────────────────────── */}
      <section className="py-20 lg:py-24 bg-[#060D18] relative">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8">
          <div className="text-center mb-14">
            <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">// Core Capabilities</span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#F1F5F9] mb-4 tracking-tight">What I Deliver</h2>
            <p className="text-[#94A3B8] max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
              Enterprise-grade digital solutions engineered for reliability, security, and long-term business performance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[
              { icon: 'web', title: 'Full Stack Web Apps', desc: 'Bespoke web platforms with responsive UI, real-time data, and robust backends.' },
              { icon: 'cloud_queue', title: 'SaaS Platforms', desc: 'Multi-tenant subscription architecture with role permissions, analytics, & billing.' },
              { icon: 'dashboard_customize', title: 'Admin CRM Dashboards', desc: 'Tailored management portals for project tracking, invoices, & client workflows.' },
              { icon: 'badge', title: 'Recruitment & HR Systems', desc: 'Candidate onboarding, compliance verification, and recruiter management portals.' },
              { icon: 'local_hospital', title: 'Healthcare Management', desc: 'Patient services, appointment scheduling, medical records, & hospital CMS.' },
              { icon: 'api', title: 'REST APIs & Backend', desc: 'Scalable NestJS & PHP APIs with JWT authentication, TypeORM, & database optimization.' },
              { icon: 'shopping_cart', title: 'E-Commerce Solutions', desc: 'WooCommerce & custom storefronts with payment gateways & inventory tracking.' },
              { icon: 'star', title: 'Portfolio & CMS Websites', desc: 'High-converting personal branding sites with dynamic publishing & SEO optimization.' }
            ].map((cap, i) => (
              <div key={i} className="glass-panel p-6 rounded-2xl border border-[#1E3A5F]/60 hover:border-[#22D3EE]/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#0891B2]/10 border border-[#0891B2]/20 flex items-center justify-center text-[#22D3EE] mb-4 group-hover:bg-[#22D3EE] group-hover:text-[#060D18] transition-all">
                    <span className="material-symbols-outlined text-xl">{cap.icon}</span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-[#F1F5F9] mb-2 group-hover:text-[#22D3EE] transition-colors">{cap.title}</h3>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">{cap.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ────────────────────────────────────────── ABOUT SNAPSHOT ────────────────────────────────────────── */}
      <section className="py-24 lg:py-28 bg-[#060D18] relative" id="about" ref={aboutRef}>
        <div className={`max-w-[1280px] mx-auto px-6 sm:px-8 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center reveal ${aboutVisible ? 'visible' : ''}`}>
          <div className="lg:col-span-7">
            <span className="font-mono text-[#22D3EE] font-bold tracking-widest text-[11.5px] uppercase mb-4 block">// Profile Overview</span>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-[#F1F5F9] mb-6 leading-tight">
              Bridging the gap between design vision and technical implementation.
            </h2>
            <p className="text-[#94A3B8] text-base sm:text-lg leading-relaxed mb-10">
              {profile.bio}
            </p>
            <div className="grid grid-cols-2 gap-4 mb-8">
              {[
                { value: '6+', label: 'Production Apps' },
                { value: '4+', label: 'Years Experience' },
                { value: '10+', label: 'Satisfied Clients' },
                { value: '15k+', label: 'Code Commits' }
              ].map((stat) => (
                <div key={stat.label} className="glass-panel p-5 sm:p-6 rounded-2xl hover:border-[#22D3EE]/40 hover:shadow-[0_4px_20px_rgba(8,145,178,0.05)] transition-all duration-300">
                  <p className="font-heading text-2xl sm:text-3xl font-black text-[#22D3EE] leading-none mb-1.5">{stat.value}</p>
                  <p className="font-mono text-[10.5px] text-[#64748B] uppercase tracking-wide font-medium">{stat.label}</p>
                </div>
              ))}
            </div>

            <Link
              to="/about"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0F2236] border border-[#22D3EE]/40 hover:border-[#22D3EE] text-[#22D3EE] font-bold text-xs sm:text-sm rounded-xl tracking-wider uppercase transition-all duration-300 group"
            >
              <span>Read Full Profile</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="lg:col-span-5 code-editor reveal-delay-2">
            <div className="code-editor-header">
              <span className="code-dot bg-[#FF5F57]" />
              <span className="code-dot bg-[#FEBC2E]" />
              <span className="code-dot bg-[#28C840]" />
              <span className="ml-3.5 font-mono text-[11px] text-[#64748B] font-semibold">profile.config.ts</span>
            </div>
            <pre className="p-6 font-mono text-[11px] sm:text-xs leading-relaxed overflow-x-auto text-[#94A3B8] scrollbar-none">
              <code>
                <span className="syntax-keyword">const</span> <span className="syntax-key">engineer</span> = <span className="syntax-bracket">{'{'}</span>{"\n"}
                {"  "}<span className="syntax-key">name</span>: <span className="syntax-string">"{profile.name}"</span>,{"\n"}
                {"  "}<span className="syntax-key">role</span>: <span className="syntax-string">"{profile.professional_title}"</span>,{"\n"}
                {"  "}<span className="syntax-key">location</span>: <span className="syntax-string">"{profile.location || 'Remote'}"</span>,{"\n"}
                {"  "}<span className="syntax-key">stack</span>: <span className="syntax-bracket">[</span><span className="syntax-string">"React"</span>, <span className="syntax-string">"TypeScript"</span>, <span className="syntax-string">"NestJS"</span>, <span className="syntax-string">"Postgres"</span><span className="syntax-bracket">]</span>,{"\n"}
                {"  "}<span className="syntax-key">focus</span>: <span className="syntax-string">"scalable software products"</span>,{"\n"}
                {"  "}<span className="syntax-key">status</span>: <span className="syntax-string">"{profile.availability_status}"</span>{"\n"}
                <span className="syntax-bracket">{'}'}</span>;
              </code>
            </pre>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────── TECHNICAL STACK ────────────────────────────────────────── */}
      <section className="py-24 lg:py-28 bg-[#040912]" id="stack" ref={stackRef}>
        <div className={`max-w-[1280px] mx-auto px-6 sm:px-8 reveal ${stackVisible ? 'visible' : ''}`}>
          <div className="text-center mb-16">
            <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">// Technical Stack</span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#F1F5F9] mb-4 tracking-tight">Technologies I Master</h2>
            <p className="text-[#94A3B8] max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">Vetted toolset optimized for performance, scalability, and maintainability.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
            {displayedSkills.map((skill, index) => (
              <div
                key={index}
                className={`glass-panel p-6 sm:p-8 rounded-2xl flex flex-col items-center justify-center gap-4 group hover:scale-[1.03] hover:border-[#22D3EE] hover:shadow-[0_8px_30px_rgba(34,211,238,0.1)] transition-all duration-300 reveal ${staggerDelays[index % 4]} ${stackVisible ? 'visible' : ''}`}
              >
                <div className="w-12 h-12 rounded-xl bg-[#0891B2]/5 border border-[#0891B2]/15 flex items-center justify-center group-hover:bg-[#22D3EE]/10 group-hover:border-[#22D3EE] transition-all duration-350 text-[#22D3EE]">
                  <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform duration-300">
                    {skill.name === 'React' || skill.name === 'React.js' ? 'token' :
                      skill.name === 'TypeScript' ? 'code' :
                        skill.name === 'Tailwind' ? 'palette' :
                          skill.name === 'Next.js' ? 'dynamic_feed' :
                            skill.name === 'NestJS' ? 'hub' :
                              skill.name === 'Node.js' ? 'terminal' :
                                skill.name === 'PostgreSQL' ? 'database' : 'api'}
                  </span>
                </div>
                <span className="font-mono text-[11.5px] font-semibold uppercase tracking-wider text-center text-slate-350">{skill.name}</span>
                {renderStars(skill.proficiency_level || 4)}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────── FEATURED PROJECTS ────────────────────────────────────────── */}
      <section className="py-16 lg:py-20 bg-[#060D18]" id="portfolio" ref={portfolioRef}>
        <div className={`max-w-[1280px] mx-auto px-6 sm:px-8 reveal ${portfolioVisible ? 'visible' : ''}`}>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
            <div>
              <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">// Case Studies</span>
              <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F1F5F9] tracking-tight">Selected Works</h2>
            </div>
            <Link className="font-mono text-xs text-[#94A3B8] hover:text-[#22D3EE] flex items-center gap-2 uppercase tracking-wider border-b border-[#1E3A5F]/40 pb-2 transition-all duration-300" to="/projects">
              <span>View All Projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {featuredProject && (
            <div className="group bg-[#0B1423] rounded-3xl overflow-hidden border border-[#1E3A5F]/60 hover:border-[#22D3EE]/40 hover:shadow-[0_12px_40px_rgba(8,145,178,0.08)] transition-all duration-500 mb-8 grid grid-cols-1 md:grid-cols-12">
              <div className="relative aspect-[16/10] md:aspect-auto overflow-hidden md:col-span-6 min-h-[250px]">
                <img
                  alt={featuredProject.title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-700"
                  src={featuredProject.thumbnail_url || fallbackProjects[0].thumbnail_url}
                />
                <div className="absolute top-4 left-4 px-3 py-1 bg-[#060D18]/80 backdrop-blur-md border border-[#22D3EE]/30 rounded-lg text-[10px] font-mono font-semibold uppercase tracking-wider text-[#22D3EE]">
                  Featured Project
                </div>
              </div>

              <div className="p-8 sm:p-10 md:p-12 md:col-span-6 flex flex-col justify-center items-start">
                <div className="flex gap-2 mb-4 flex-wrap">
                  {featuredProject.tech_stack?.slice(0, 3).map((tech, index) => (
                    <span key={index} className="text-[10px] font-mono text-[#22D3EE] px-2.5 py-1 bg-[#22D3EE]/5 border border-[#22D3EE]/20 rounded-md uppercase font-semibold">
                      {tech}
                    </span>
                  ))}
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#F1F5F9] mb-4 group-hover:text-[#22D3EE] transition-colors duration-300">{featuredProject.title}</h3>
                <p className="text-[#94A3B8] text-sm sm:text-base leading-relaxed mb-8">{featuredProject.short_description}</p>
                <Link
                  to={`/projects/${featuredProject.id}`}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#22D3EE] text-[#060D18] rounded-xl font-bold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                >
                  <span>View Project Details</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {secondaryProjects.map((project) => (
              <div key={project.id} className="group bg-[#0B1423] rounded-3xl overflow-hidden border border-[#1E3A5F]/60 hover:border-[#22D3EE]/40 hover:shadow-[0_8px_30px_rgba(8,145,178,0.06)] transition-all duration-500 flex flex-col">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    alt={project.title}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-700"
                    src={project.thumbnail_url || fallbackProjects[0].thumbnail_url}
                  />
                  <div className="absolute top-4 left-4 px-2.5 py-0.5 bg-[#060D18]/80 backdrop-blur-sm border border-[#1E3A5F]/60 rounded-md text-[9px] font-mono tracking-wider uppercase text-slate-350">
                    Case Study
                  </div>
                </div>
                <div className="p-6 sm:p-8 flex-grow flex flex-col items-start justify-start">
                  <div className="flex gap-2 mb-4 flex-wrap">
                    {project.tech_stack?.slice(0, 2).map((tech, index) => (
                      <span key={index} className="text-[10px] font-mono text-[#22D3EE] px-2 py-0.5 bg-[#22D3EE]/5 border border-[#22D3EE]/20 rounded-md uppercase font-semibold">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <h3 className="font-heading text-xl font-extrabold text-[#F1F5F9] mb-3 group-hover:text-[#22D3EE] transition-colors duration-300">{project.title}</h3>
                  <p className="text-[#94A3B8] text-sm leading-relaxed mb-6 flex-grow">{project.short_description}</p>
                  <Link to={`/projects/${project.id}`} className="text-sm font-bold text-[#22D3EE] hover:gap-3.5 inline-flex items-center gap-2 transition-all duration-350">
                    <span>Explore Case Study</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────── TECHNICAL SERVICES ────────────────────────────────────────── */}
      <section className="py-16 lg:py-20 bg-[#040912]" id="services" ref={servicesRef}>
        <div className={`max-w-[1280px] mx-auto px-6 sm:px-8 reveal ${servicesVisible ? 'visible' : ''}`}>
          <div className="text-center mb-16">
            <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">// Services Menu</span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#F1F5F9] mb-4 tracking-tight">Solutions for your Digital Needs</h2>
            <p className="text-[#94A3B8] max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">Tailored technical packages designed for digital growth, reliability, and precision.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {displayedServices.map((service, index) => (
              <ServiceCard
                key={service.id}
                service={service}
                index={index}
                reveal
                className={servicesVisible ? 'visible' : ''}
              />
            ))}
          </div>
        </div>
      </section>


      {/* ────────────────────────────────────────── HOW IT WORKS ────────────────────────────────────────── */}
      <section className="py-16 lg:py-20 bg-[#060D18] overflow-hidden" id="process" ref={howItWorksRef}>
        <div className={`max-w-[1280px] mx-auto px-6 sm:px-8 reveal ${howItWorksVisible ? 'visible' : ''}`}>
          <div className="text-center mb-16">
            <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">// Transparent Process</span>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F1F5F9] tracking-tight mb-4">How We'll Work Together</h2>
            <p className="text-[#94A3B8] max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
              A transparent, step-by-step development process that keeps you informed from the first conversation to the final deployment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', icon: '💬', title: 'Discovery & Consultation', desc: 'We discuss your business goals, project requirements, target audience, features, budget, and timeline. No commitment required for this call.', tag: 'Free Call' },
              { step: '02', icon: '📋', title: 'Planning & Proposal', desc: 'I analyze your requirements and deliver a detailed scope document with timeline, milestones, cost estimation, and technology stack recommendations.', tag: '48h Turnaround' },
              { step: '03', icon: '🎨', title: 'UI/UX Design', desc: 'Before development starts, you receive modern UI designs and workflow mockups for your review and approval. Your feedback shapes the product.', tag: 'Approval First' },
              { step: '04', icon: '💻', title: 'Development', desc: 'I build your application using React, Next.js, NestJS, Node.js, PostgreSQL, Docker, and cloud infrastructure — all following clean code principles.', tag: 'Modern Stack' },
              { step: '05', icon: '⭐', title: 'Client Portal Access', desc: 'You receive secure access to your personal client dashboard where you can view progress, approve features, chat directly, share documents, and track deadlines in real time.', tag: 'Your Dashboard', highlight: true },
              { step: '06', icon: '🧪', title: 'Testing & QA', desc: 'Every feature undergoes rigorous testing before delivery — performance benchmarks, security scans, responsive design validation, and end-to-end bug fixes.', tag: 'Zero Bugs Policy' },
              { step: '07', icon: '🚀', title: 'Deployment', desc: 'I deploy to Vercel, AWS, DigitalOcean, Railway, or your preferred host with full SSL configuration, domain setup, email, and automated backups.', tag: 'Production Ready' },
              { step: '08', icon: '🛠', title: 'Ongoing Support', desc: 'After launch, I provide continuous bug fixes, feature updates, security patches, and performance optimizations. You are never left alone post-delivery.', tag: 'Always Here' },
            ].map((item) => (
              <div
                key={item.step}
                className={`relative bg-[#0B1423] rounded-2xl p-7 border transition-all duration-300 group hover:scale-[1.02] hover:shadow-[0_8px_30px_rgba(34,211,238,0.08)] flex flex-col gap-4 ${item.highlight
                  ? 'border-[#22D3EE]/50 shadow-[0_0_30px_rgba(34,211,238,0.08)]'
                  : 'border-[#1E3A5F]/60 hover:border-[#22D3EE]/40'
                  }`}
              >
                {item.highlight && (
                  <div className="absolute -top-3 left-6 px-3 py-1 bg-[#22D3EE] text-[#060D18] rounded-full text-[10px] font-mono font-black uppercase tracking-wider">Unique Feature</div>
                )}
                <div className="flex items-start justify-between">
                  <span className="text-3xl">{item.icon}</span>
                  <span className={`font-mono text-[10px] px-2 py-1 rounded-md uppercase tracking-wider font-bold ${item.highlight ? 'bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/30' : 'bg-[#1E3A5F]/40 text-[#64748B] border border-[#1E3A5F]/60'
                    }`}>{item.tag}</span>
                </div>
                <div>
                  <p className="font-mono text-[10px] text-[#22D3EE] font-bold mb-1.5">STEP {item.step}</p>
                  <h3 className={`font-heading text-[17px] font-bold mb-2 transition-colors duration-300 ${item.highlight ? 'text-[#22D3EE]' : 'text-[#F1F5F9] group-hover:text-[#22D3EE]'
                    }`}>{item.title}</h3>
                  <p className="text-[#94A3B8] text-[13px] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────── WHY CHOOSE ME ────────────────────────────────────────── */}
      <section className="py-24 lg:py-28 bg-[#040912]" ref={whyMeRef}>
        <div className={`max-w-[1280px] mx-auto px-6 sm:px-8 reveal ${whyMeVisible ? 'visible' : ''}`}>
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">// Value Proposition</span>
              <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F1F5F9] tracking-tight mb-6 leading-tight">
                Why Clients Choose<br /><span className="text-[#22D3EE]">Me</span>
              </h2>
              <p className="text-[#94A3B8] text-base leading-relaxed mb-8">
                Beyond just writing code — I deliver complete, transparent, production-ready digital products with full client visibility throughout every stage.
              </p>
              <div className="flex flex-col gap-4">
                {[
                  { icon: '🎯', title: 'Transparent Process', desc: 'You track every milestone in real time through your personal client dashboard.' },
                  { icon: '⚡', title: 'Fast Delivery', desc: 'Efficient sprints and clear scope management means no surprises and on-time launches.' },
                  { icon: '🔒', title: 'Security First', desc: 'All applications are built with authentication, data protection, and security best practices from day one.' },
                  { icon: '📱', title: 'Pixel-Perfect Responsive', desc: 'Every pixel is optimized for mobile, tablet, and desktop — tested across all major browsers.' },
                ].map((item) => (
                  <div key={item.title} className="flex gap-4 p-4 rounded-xl hover:bg-[#0B1423] transition-all duration-300 group cursor-default">
                    <span className="text-2xl mt-0.5 flex-shrink-0">{item.icon}</span>
                    <div>
                      <p className="font-bold text-[#F1F5F9] mb-1 group-hover:text-[#22D3EE] transition-colors">{item.title}</p>
                      <p className="text-[#64748B] text-sm leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                'Modern UI/UX', 'Clean Architecture', 'SEO Optimized', 'Secure Auth',
                'Responsive Design', 'API Integration', 'DB Optimization', 'Scalable',
                'Docker Ready', 'CI/CD Pipeline', 'Full Documentation', '24/7 Support'
              ].map((item, i) => (
                <div
                  key={item}
                  className={`p-4 rounded-xl border flex items-center gap-3 group hover:border-[#22D3EE]/50 hover:bg-[#0B1423] transition-all duration-300 ${i % 3 === 0 ? 'border-[#22D3EE]/20 bg-[#22D3EE]/5' : 'border-[#1E3A5F]/40 bg-[#0B1423]/50'
                    }`}
                >
                  <span className="text-[#22D3EE] font-bold text-lg flex-shrink-0">✓</span>
                  <span className="font-mono text-[11px] text-[#94A3B8] uppercase tracking-wide group-hover:text-[#F1F5F9] transition-colors font-semibold">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────── CLIENT DASHBOARD PREVIEW ────────────────────────────────────────── */}
      <section className="py-24 lg:py-28 bg-[#060D18] relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[#22D3EE]/3 rounded-full blur-[150px] pointer-events-none" />
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 relative z-10">
          <div className="text-center mb-12">
            <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">// Your Personal Workspace</span>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F1F5F9] tracking-tight mb-4">
              What Happens After You Hire Me?
            </h2>
            <p className="text-[#94A3B8] max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
              After hiring me, you receive secure access to a personal client dashboard — making our collaboration transparent, organized, and stress-free from day one.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {[
              { icon: '📊', title: 'Track Progress in Real Time', desc: 'See exactly which features are completed, in progress, and upcoming — updated live as development advances.' },
              { icon: '💬', title: 'Direct Communication', desc: 'Chat directly, share files, and provide feedback through the portal. No more lost WhatsApp messages or email threads.' },
              { icon: '✅', title: 'Approve Milestones', desc: 'Review each completed phase, request changes, and approve features before we move to the next stage.' },
              { icon: '📄', title: 'Documents & Invoices', desc: 'Download project files, contracts, invoices, and deliverables at any time from your secure dashboard.' },
              { icon: '🎯', title: 'Deadline Visibility', desc: 'Never wonder about timelines. Every task has a due date and you can see exactly where we are at any moment.' },
              { icon: '🛡', title: 'Post-Launch Support', desc: 'After delivery, continue using the portal for maintenance requests, bug reports, and feature enhancements.' },
            ].map((item) => (
              <div key={item.title} className="bg-[#0B1423] rounded-2xl p-7 border border-[#1E3A5F]/60 hover:border-[#22D3EE]/40 hover:shadow-[0_8px_30px_rgba(34,211,238,0.06)] transition-all duration-300 group">
                <span className="text-3xl mb-4 block">{item.icon}</span>
                <h3 className="font-heading text-[17px] font-bold text-[#F1F5F9] mb-2 group-hover:text-[#22D3EE] transition-colors">{item.title}</h3>
                <p className="text-[#64748B] text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-[#0B1423] rounded-2xl border border-[#22D3EE]/20 p-8 sm:p-10">
            <p className="font-mono text-[#22D3EE] text-[11px] uppercase tracking-widest font-bold mb-4">// The Full Journey</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-3">
              {[
                'Submit Inquiry', 'Consultation', 'Proposal', 'Dashboard Access',
                'Live Progress', 'Review & Feedback', 'Final Testing', 'Launch', 'Maintenance'
              ].map((step, i) => (
                <div key={step} className="flex flex-col items-center gap-2 text-center group">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-300 group-hover:scale-110 ${i === 3 ? 'bg-[#22D3EE] text-[#060D18] border-[#22D3EE]' : 'bg-[#060D18] border-[#1E3A5F]/60 text-[#64748B] group-hover:border-[#22D3EE] group-hover:text-[#22D3EE]'
                    }`}>{i + 1}</div>
                  <span className="font-mono text-[9px] text-[#64748B] uppercase tracking-wider group-hover:text-[#22D3EE]/80 transition-colors leading-tight">{step}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
            <Link
              to="/start-project"
              className="px-8 py-4 bg-[#22D3EE] text-[#060D18] rounded-xl font-bold text-base hover:scale-[1.03] active:scale-[0.97] hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-all duration-300 text-center"
            >
              Start Your Project
            </Link>
            <Link
              to="/client"
              className="px-8 py-4 border border-[#1E3A5F]/60 hover:border-[#22D3EE]/40 bg-[#0B1423] text-[#dce3f3] hover:text-white rounded-xl font-bold text-base hover:scale-[1.03] active:scale-[0.97] transition-all duration-300 text-center"
            >
              View Client Portal
            </Link>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────── FAQ ────────────────────────────────────────── */}
      <section className="py-24 lg:py-28 bg-[#040912]" ref={faqRef}>
        <div className={`max-w-[860px] mx-auto px-6 sm:px-8 reveal ${faqVisible ? 'visible' : ''}`}>
          <div className="text-center mb-14">
            <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">// Common Questions</span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#F1F5F9] tracking-tight">Frequently Asked Questions</h2>
          </div>
          <div className="flex flex-col gap-3">
            {[
              { q: 'How long does a project take?', a: 'Timeline depends on scope and complexity. A simple website takes 1–2 weeks, a full SaaS platform typically 4–12 weeks. Every project starts with a detailed proposal including a clear timeline.' },
              { q: 'How do payments work?', a: 'I work with milestone-based payments. Typically 30% upfront to begin, 40% at mid-point delivery, and 30% on final launch. For larger projects, we can discuss a custom schedule.' },
              { q: 'Can I track my project progress?', a: 'Absolutely. You receive access to a personal client dashboard where you can view real-time progress, completed tasks, upcoming milestones, and communicate directly.' },
              { q: 'Will I receive the source code?', a: 'Yes, full source code ownership is transferred to you upon project completion and final payment. You own 100% of the code.' },
              { q: 'Do you provide maintenance after launch?', a: 'Yes. I offer ongoing maintenance packages covering bug fixes, security patches, performance optimization, and feature additions. We discuss this during the proposal phase.' },
              { q: 'Can you redesign an existing website?', a: 'Absolutely. I handle both redesigns and migrations. I will audit your existing site, identify improvement areas, and deliver a modern, high-performance replacement.' },
              { q: 'Do you sign NDAs?', a: 'Yes. I am happy to sign an NDA before any project discussion. Your ideas and business information remain completely confidential.' },
              { q: 'Can we communicate via Zoom?', a: 'Yes. I am available for Zoom calls, Google Meet, or any video platform you prefer. We typically do a kickoff call, milestone reviews, and a final demo call.' },
            ].map((item, i) => (
              <div key={i} className="bg-[#0B1423] rounded-xl border border-[#1E3A5F]/60 overflow-hidden hover:border-[#22D3EE]/30 transition-all duration-300">
                <button
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left group"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className={`font-heading font-bold text-[15px] transition-colors duration-300 ${openFaq === i ? 'text-[#22D3EE]' : 'text-[#F1F5F9] group-hover:text-[#22D3EE]'}`}>{item.q}</span>
                  <span className={`text-[#22D3EE] font-bold text-xl flex-shrink-0 transition-transform duration-300 ${openFaq === i ? 'rotate-45' : ''}`}>+</span>
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5">
                    <p className="text-[#94A3B8] text-sm leading-relaxed border-t border-[#1E3A5F]/30 pt-4">{item.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────── CLIENT REVIEWS ────────────────────────────────────────── */}
      {displayedReviews.length > 0 && (
        <section className="py-20 bg-[#040912]" id="reviews">
          <div className="max-w-[1280px] mx-auto px-6 sm:px-8">

            {/* Heading */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <span className="font-mono text-[#22D3EE] text-[11px] uppercase tracking-[0.25em] font-bold block mb-2">// Client Feedback</span>
                <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#F1F5F9] tracking-tight">Client Sentiment</h2>
              </div>
              <Link
                to="/reviews"
                className="flex items-center gap-1.5 font-mono text-xs text-[#22D3EE] hover:text-white border border-[#22D3EE]/30 hover:border-[#22D3EE] px-4 py-2 rounded-xl transition-all duration-200 self-start sm:self-auto"
              >
                View All Reviews <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid lg:grid-cols-12 gap-5 items-start">

              {/* Featured Review — large card */}
              <div className="lg:col-span-7 bg-[#0B1423] p-8 rounded-2xl border border-[#1E3A5F]/60 relative overflow-hidden shadow-lg">
                <div className="absolute top-0 right-0 p-6 text-[#22D3EE] opacity-[0.04] select-none pointer-events-none">
                  <span className="material-symbols-outlined text-[120px] font-light leading-none">format_quote</span>
                </div>
                <div className="relative z-10 flex flex-col h-full">
                  {/* Stars */}
                  <div className="flex gap-1 text-[#22D3EE] mb-5">
                    {[1,2,3,4,5].map(s => (
                      <span key={s} className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    ))}
                  </div>
                  {/* Quote — concise, max 2 lines */}
                  <p className="font-heading text-lg sm:text-xl leading-relaxed text-[#E2E8F0] italic mb-6 line-clamp-3">
                    "{getReviewComment(displayedReviews[currentReviewIndex])}"
                  </p>
                  {/* Reviewer + controls */}
                  <div className="flex items-center justify-between gap-4 pt-5 border-t border-[#1E3A5F]/20 mt-auto">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#22D3EE]/10 border border-[#22D3EE]/30 flex items-center justify-center text-[#22D3EE] font-bold">
                        {displayedReviews[currentReviewIndex].reviewer_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-[#F1F5F9]">{displayedReviews[currentReviewIndex].reviewer_name}</p>
                        <p className="font-mono text-[10px] text-[#64748B] uppercase tracking-wider">{displayedReviews[currentReviewIndex].project_category}</p>
                      </div>
                    </div>
                    {/* Carousel Controls */}
                    <div className="flex gap-2">
                      <button onClick={prevReview} className="w-9 h-9 rounded-xl border border-[#1E3A5F]/60 hover:border-[#22D3EE] bg-[#060D18] flex items-center justify-center transition-all duration-300 group">
                        <ChevronLeft className="w-4 h-4 text-[#64748B] group-hover:text-[#22D3EE]" />
                      </button>
                      <button onClick={nextReview} className="w-9 h-9 rounded-xl border border-[#1E3A5F]/60 hover:border-[#22D3EE] bg-[#060D18] flex items-center justify-center transition-all duration-300 group">
                        <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[#22D3EE]" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar mini-cards — clickable to set as featured */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                {displayedReviews
                  .filter((_, idx) => idx !== currentReviewIndex)
                  .slice(0, 3)
                  .map((rev, idx) => {
                    const realIdx = displayedReviews.findIndex(r => r === rev);
                    const quote = getReviewComment(rev);
                    const shortQuote = quote.length > 110 ? quote.slice(0, 110).trimEnd() + '…' : quote;
                    return (
                      <button
                        key={idx}
                        onClick={() => setCurrentReviewIndex(realIdx)}
                        className="text-left bg-[#0B1423] p-5 rounded-2xl border border-[#1E3A5F]/60 hover:border-[#22D3EE]/50 hover:bg-[#0F2236] transition-all duration-300 group"
                      >
                        {/* Stars */}
                        <div className="flex gap-0.5 text-[#22D3EE] mb-2">
                          {[1,2,3,4,5].map(s => (
                            <span key={s} className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                          ))}
                        </div>
                        <p className="text-[#94A3B8] text-[12.5px] leading-relaxed italic mb-3 group-hover:text-[#CBD5E1] transition-colors">"{shortQuote}"</p>
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-[#22D3EE]/8 border border-[#22D3EE]/20 flex items-center justify-center text-[#22D3EE] text-xs font-bold flex-shrink-0">
                            {rev.reviewer_name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-[11px] text-[#E2E8F0] group-hover:text-white transition-colors">{rev.reviewer_name}</p>
                            <p className="font-mono text-[9px] text-[#475569] uppercase tracking-wider">{rev.project_category}</p>
                          </div>
                          <span className="material-symbols-outlined text-[13px] text-[#475569] group-hover:text-[#22D3EE] ml-auto transition-colors">chevron_right</span>
                        </div>
                      </button>
                    );
                  })}

                {/* Dot indicator */}
                <div className="flex justify-center gap-2 pt-1">
                  {displayedReviews.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentReviewIndex(idx)}
                      className={`rounded-full transition-all duration-300 ${
                        idx === currentReviewIndex
                          ? 'w-6 h-1.5 bg-[#22D3EE]'
                          : 'w-1.5 h-1.5 bg-[#1E3A5F] hover:bg-[#22D3EE]/50'
                      }`}
                    />
                  ))}
                </div>
              </div>

            </div>
          </div>
        </section>
      )}


      {/* ────────────────────────────────────────── LATEST INSIGHTS ────────────────────────────────────────── */}
      {displayedBlogs.length > 0 && (
        <section className="py-24 bg-[#060D18]">
          <div className="max-w-[1280px] mx-auto px-6 sm:px-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-16 gap-6">
              <div>
                <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">// Technical Articles</span>
                <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F1F5F9] tracking-tight">Latest Insights</h2>
              </div>
              <Link className="font-mono text-xs text-[#22D3EE] uppercase tracking-wider border-b border-[#22D3EE]/40 pb-1.5 hover:border-[#22D3EE] transition-all" to="/blog">Read All Articles</Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {displayedBlogs.map((post) => (
                <div key={post.id} className="group bg-[#0B1423] rounded-3xl border border-[#1E3A5F]/60 overflow-hidden hover:border-[#22D3EE]/40 hover:shadow-[0_8px_30px_rgba(8,145,178,0.06)] transition-all duration-300 flex flex-col">
                  <div className="aspect-[21/9] bg-[#0c141f] overflow-hidden relative">
                    {post.cover_image_url ? (
                      <img
                        src={post.cover_image_url}
                        alt={post.title}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-700"
                      />
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-tr from-[#0891B2]/20 to-transparent"></div>
                        <div className="absolute inset-0 flex items-center justify-center font-mono text-4xl opacity-[0.03] font-bold select-none uppercase tracking-widest">
                          {(post.tags && post.tags[0]) || post.category || 'INSIGHTS'}
                        </div>
                      </>
                    )}
                  </div>
                  <div className="p-8 sm:p-10 flex-grow flex flex-col items-start justify-start">
                    <div className="flex gap-2 mb-3 flex-wrap">
                      {(post.tags || [post.category]).filter(Boolean).slice(0, 2).map((tag, i) => (
                        <span key={i} className="font-mono text-[11px] text-[#22D3EE] uppercase tracking-wider font-semibold bg-[#22D3EE]/5 border border-[#22D3EE]/20 px-2 py-0.5 rounded-md">{tag}</span>
                      ))}
                    </div>
                    <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-[#F1F5F9] mb-4 group-hover:text-[#22D3EE] transition-colors duration-300">{post.title}</h3>
                    <p className="text-[#94A3B8] text-sm leading-relaxed mb-6 flex-grow">{post.excerpt}</p>
                    <div className="flex items-center justify-between w-full mt-auto pt-4 border-t border-[#1E3A5F]/30">
                      <Link to={`/blog/${post.slug}`} className="flex items-center gap-2 font-bold text-sm text-[#22D3EE] group-hover:gap-3.5 transition-all font-mono uppercase text-xs">
                        <span>Read Article</span>
                        <span className="material-symbols-outlined text-base">arrow_forward</span>
                      </Link>
                      {post.views_count > 0 && (
                        <span className="font-mono text-[10px] text-[#64748B] uppercase tracking-wider">{post.views_count.toLocaleString()} views</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ────────────────────────────────────────── CTA BANNER ────────────────────────────────────────── */}
      <section className="py-24 px-6 sm:px-8 bg-[#060D18] relative overflow-hidden">
        <div className="max-w-[1280px] mx-auto">
          {/* Cybernetic themed Card */}
          <div className="relative rounded-[2.5rem] cyber-card-glow p-12 sm:p-16 md:p-20 overflow-hidden group">
            {/* Ambient inner glows */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#22D3EE]/5 rounded-full blur-[110px] pointer-events-none group-hover:bg-[#22D3EE]/10 transition-all duration-1000" />

            <div className="relative z-10 flex flex-col items-center text-center">
              <span className="font-mono text-xs text-[#22D3EE] uppercase tracking-[0.3em] mb-6 font-bold">// INTAKE: CURRENTLY OPEN</span>
              <h2 className="font-heading text-3xl sm:text-5xl md:text-6xl font-extrabold text-white mb-6 tracking-tighter max-w-3xl leading-[1.05]">
                Ready to Build Something Exceptional?
              </h2>
              <p className="text-slate-300 text-base sm:text-lg max-w-xl mb-10 leading-relaxed font-normal">
                Let's turn your idea into a production-grade product with modern design and scalable architecture.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <Link
                  to="/start-project"
                  className="px-8 py-4 bg-[#22D3EE] text-[#060D18] rounded-xl font-bold text-base sm:text-lg hover:scale-[1.03] active:scale-[0.97] hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-all duration-300"
                >
                  Start a Project
                </Link>
                <Link
                  to="/contact"
                  className="px-8 py-4 border border-slate-700/60 bg-[#060d1a] hover:bg-[#0B1423] text-slate-200 hover:text-white rounded-xl font-bold text-base sm:text-lg hover:scale-[1.03] active:scale-[0.97] transition-all duration-300"
                >
                  Let's Chat
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

