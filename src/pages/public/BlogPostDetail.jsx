import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Eye, Clock, Tag, ArrowRight, Sparkles } from 'lucide-react';
import api from '../../services/api';
import { useSEO } from '../../hooks/useSEO';

const DEFAULT_COVER_IMAGE = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80';

const FALLBACK_ARTICLE = {
  id: 'b-fullstack',
  title: 'How I Built a Modern Full-Stack Portfolio Website with React, NestJS & PostgreSQL',
  slug: 'build-full-stack-portfolio-react-nestjs-postgresql',
  excerpt: 'Learn how I built a modern full-stack portfolio website using React, NestJS, PostgreSQL, and Tailwind CSS with a built-in CMS, project management, client portal, blog system, and scalable backend architecture.',
  tags: ['React', 'NestJS', 'PostgreSQL', 'Portfolio', 'Full Stack Development', 'Tailwind CSS', 'Web Development', 'REST API', 'Authentication'],
  cover_image_url: DEFAULT_COVER_IMAGE,
  views_count: 1250,
  published_at: new Date().toISOString(),
  body_html: `
    <h2>Introduction</h2>
    <p>A portfolio website should be much more than a collection of static projects. It should demonstrate technical expertise, showcase real-world problem-solving abilities, and provide businesses with a seamless, professional way to connect with a software engineer.</p>
    <p>To achieve this goal, I built my personal portfolio using a modern full-stack architecture powered by React, NestJS, TypeScript, PostgreSQL, Tailwind CSS, and cloud-based services.</p>

    <h2>Project Goals</h2>
    <p>The primary objectives of this project were:</p>
    <ul>
      <li>Create a highly aesthetic, responsive developer portfolio.</li>
      <li>Build a modular, scalable NestJS backend architecture.</li>
      <li>Develop a custom Portfolio CMS for live content management.</li>
      <li>Allow clients to submit project requests and monitor milestones in real-time.</li>
      <li>Manage projects, services, invoices, and reviews through a unified admin dashboard.</li>
      <li>Publish technical blog articles with full SEO optimization.</li>
      <li>Ensure maximum search engine visibility (Google Search Console, Schema.org, OpenGraph).</li>
    </ul>

    <h2>Technology Stack</h2>
    <ul>
      <li><strong>Frontend:</strong> React 18, Vite, Tailwind CSS, Lucide Icons</li>
      <li><strong>Backend:</strong> NestJS, Node.js, TypeScript, TypeORM</li>
      <li><strong>Database:</strong> PostgreSQL (Supabase / Managed Postgres)</li>
      <li><strong>Authentication:</strong> JWT Access & Refresh Token Strategy with Role-Based Access Control</li>
      <li><strong>Deployment & Infrastructure:</strong> Vercel (Frontend), Railway (Backend API), Docker</li>
    </ul>

    <h2>Major Features</h2>
    <ul>
      <li><strong>Responsive Developer Portfolio:</strong> Modern dark-mode UI with dynamic glassmorphism and micro-animations.</li>
      <li><strong>Admin CMS:</strong> Full control over projects, services, blog articles, client invoices, and review approvals.</li>
      <li><strong>Client Request & Management System:</strong> Interactive project estimator and secure client portal dashboard.</li>
      <li><strong>Technical Blog Platform:</strong> SEO-optimized publishing pipeline with automated tags and cover image support.</li>
      <li><strong>Client Reviews & Testimonials:</strong> Approved client feedback linked to real case studies.</li>
    </ul>

    <h2>Architecture & Technical Challenges</h2>
    <p>During development, I designed a modular backend architecture separating authentication, portfolio items, blog posts, service catalog, invoices, and client portals into isolated NestJS modules. This clean separation of concerns allows for painless feature expansion and rapid maintenance.</p>

    <h2>Performance & SEO Optimization</h2>
    <ul>
      <li><strong>Structured Data:</strong> Person, WebSite, Article, and FAQ JSON-LD schemas for Google rich snippets.</li>
      <li><strong>Dynamic Head Management:</strong> Per-article metadata, Open Graph preview tags, and Twitter Cards.</li>
      <li><strong>Fast Page Loads:</strong> Optimized database query indexing, lazy-loaded components, and image CDN integration.</li>
    </ul>

    <h2>Conclusion</h2>
    <p>Building this platform allowed me to combine modern frontend design with robust backend engineering principles. It serves as both a live demonstration of full-stack capabilities and a operational workspace for managing enterprise client engagements.</p>
  `
};

export const BlogPostDetail = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/blog-posts/slug/${slug}`)
      .then(res => {
        if (res.data) {
          setPost(res.data);
          api.get('/blog-posts')
            .then(allRes => {
              const all = Array.isArray(allRes.data) ? allRes.data : (allRes.data?.data || []);
              const postTags = Array.isArray(res.data.tags) ? res.data.tags : [];
              const relatedPosts = all
                .filter(p => p.slug !== slug && p.is_published !== false)
                .filter(p => {
                  const pTags = Array.isArray(p.tags) ? p.tags : [];
                  return pTags.some(t => postTags.includes(t));
                })
                .slice(0, 3);
              setRelated(relatedPosts);
            })
            .catch(() => {});
        } else {
          setPost(slug === FALLBACK_ARTICLE.slug ? FALLBACK_ARTICLE : null);
        }
      })
      .catch(err => {
        console.log('Blog post detail API notice:', err);
        if (slug === FALLBACK_ARTICLE.slug) {
          setPost(FALLBACK_ARTICLE);
        } else {
          setPost(null);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const article = post || (slug === FALLBACK_ARTICLE.slug ? FALLBACK_ARTICLE : null);

  const articleTitle = article ? `${article.title} | Khizar Ahmad Blog` : 'Article | Khizar Ahmad';
  const articleDesc = article ? (article.excerpt || article.title) : 'Technical software engineering article by Khizar Ahmad.';
  const articleImg = article?.cover_image_url || DEFAULT_COVER_IMAGE;
  const canonicalUrl = `https://www.khizarahmad.com/blog/${slug}`;

  // Article JSON-LD Schema for Google Search Console & AdSense indexing
  const articleSchema = article ? {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    'headline': article.title,
    'description': articleDesc,
    'image': [articleImg],
    'datePublished': article.published_at || article.created_at || new Date().toISOString(),
    'dateModified': article.updated_at || article.published_at || new Date().toISOString(),
    'author': {
      '@type': 'Person',
      'name': 'Khizar Ahmad',
      'url': 'https://www.khizarahmad.com'
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'Khizar Ahmad – Software Engineer',
      'logo': {
        '@type': 'ImageObject',
        'url': 'https://www.khizarahmad.com/favicon.svg'
      }
    },
    'mainEntityOfPage': {
      '@type': 'WebPage',
      '@id': canonicalUrl
    }
  } : null;

  useSEO({
    title: articleTitle,
    description: articleDesc,
    canonical: canonicalUrl,
    image: articleImg,
    type: 'article',
    schema: articleSchema
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060B13] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#22D3EE] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="bg-[#060B13] min-h-screen text-[#F8FAFC] flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-3xl font-extrabold text-white mb-2">Article Not Found</h1>
        <p className="text-slate-400 text-sm max-w-md mb-8">
          The article you are looking for does not exist or has been moved.
        </p>
        <Link to="/blog" className="px-6 py-3 bg-[#22D3EE] hover:bg-[#0891B2] text-[#060D18] font-bold rounded-xl text-sm transition">
          Back to Articles
        </Link>
      </div>
    );
  }

  const rawHtml = article.body_html || article.content || article.body || '';
  const textLength = rawHtml.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length;
  const estimatedReadTime = Math.max(1, Math.ceil(textLength / 200));
  const coverImage = article.cover_image_url || article.cover_image || article.image_url || article.thumbnail_url || article.featured_image || DEFAULT_COVER_IMAGE;
  const articleTags = Array.isArray(article.tags) ? article.tags : (article.tags ? [article.tags] : []);

  return (
    <div className="bg-[#060B13] min-h-screen text-[#F8FAFC] py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">

        {/* Back Navigation */}
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-[#22D3EE] transition mb-10">
          <ArrowLeft className="w-4 h-4" /> Back to Articles
        </Link>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {articleTags.map(tag => (
            <span key={tag} className="text-[10px] font-bold bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/20 px-3 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wider">
              <Tag className="w-3 h-3" /> {tag}
            </span>
          ))}
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight mb-6 select-text">
          {article.title}
        </h1>

        {/* Meta Bar */}
        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-400 font-semibold mb-10 pb-6 border-b border-slate-800/80">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#22D3EE]" />
            {new Date(article.published_at || article.created_at || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#22D3EE]" />
            {estimatedReadTime} min read
          </span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" />
            By Khizar Ahmad
          </span>
          {article.views_count > 0 && (
            <span className="flex items-center gap-1.5 ml-auto text-slate-500">
              <Eye className="w-3.5 h-3.5" />
              {article.views_count.toLocaleString()} views
            </span>
          )}
        </div>

        {/* Featured Cover Image */}
        <div className="aspect-[16/9] w-full rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden mb-12 shadow-2xl">
          <img
            src={coverImage}
            alt={article.title}
            className="w-full h-full object-cover"
            onError={e => { e.target.onerror = null; e.target.src = DEFAULT_COVER_IMAGE; }}
          />
        </div>

        {/* Excerpt Summary Box */}
        {article.excerpt && (
          <div className="p-6 rounded-2xl border-l-4 border-[#22D3EE] bg-[#0B1524]/60 border-slate-800 text-slate-300 text-base leading-relaxed mb-10 italic">
            "{article.excerpt}"
          </div>
        )}

        {/* Article Body Content */}
        <article className="prose prose-invert max-w-none mb-16 text-slate-300 text-base sm:text-lg leading-relaxed select-text space-y-6 [&>h2]:text-2xl [&>h2]:sm:text-3xl [&>h2]:font-extrabold [&>h2]:text-white [&>h2]:mt-10 [&>h2]:mb-4 [&>h2]:border-b [&>h2]:border-slate-800 [&>h2]:pb-2 [&>h3]:text-xl [&>h3]:font-bold [&>h3]:text-[#22D3EE] [&>h3]:mt-8 [&>h3]:mb-3 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2 [&>p]:leading-relaxed [&>strong]:text-white [&>code]:bg-slate-900 [&>code]:text-[#22D3EE] [&>code]:px-2 [&>code]:py-1 [&>code]:rounded-md [&>code]:font-mono">
          <div dangerouslySetInnerHTML={{ __html: rawHtml }} />
        </article>

        {/* Tags Footer */}
        <div className="flex flex-wrap items-center gap-2 pt-8 border-t border-slate-800 mb-12">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Article Tags:</span>
          {articleTags.map(tag => (
            <Link key={tag} to={`/blog?tag=${tag}`} className="text-xs font-bold bg-slate-900 text-slate-300 border border-slate-800 px-3 py-1.5 rounded-lg hover:text-[#22D3EE] hover:border-[#22D3EE]/50 transition">
              #{tag}
            </Link>
          ))}
        </div>

        {/* CTA Card */}
        <div className="p-8 sm:p-10 rounded-3xl border border-[#1E3A5F]/50 bg-gradient-to-tr from-[#070F19] via-[#0A1626] to-[#0E1F35] text-center mb-16 shadow-xl">
          <h3 className="text-2xl font-extrabold text-white mb-3">Need a Full-Stack Web Application or SaaS?</h3>
          <p className="text-slate-400 text-sm max-w-xl mx-auto mb-6 leading-relaxed">
            I help businesses, startups, and agencies turn complex ideas into high-performance web products.
          </p>
          <Link
            to="/start-project"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#22D3EE] hover:bg-[#0891B2] text-[#060D18] font-bold text-sm rounded-xl transition duration-300 hover:scale-[1.02] shadow-[0_0_20px_rgba(34,211,238,0.3)]"
          >
            <span>Start a Project</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <div>
            <h3 className="text-2xl font-extrabold text-white mb-6">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map(p => (
                <Link
                  key={p.id || p.slug}
                  to={`/blog/${p.slug}`}
                  className="p-5 rounded-2xl border border-slate-800 bg-[#0B1524]/60 hover:border-[#22D3EE]/50 transition flex flex-col gap-3 group"
                >
                  <h4 className="font-extrabold text-slate-200 group-hover:text-[#22D3EE] transition text-sm leading-snug">{p.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{p.excerpt}</p>
                  <span className="text-[11px] font-bold text-[#22D3EE] flex items-center gap-1 mt-auto">
                    Read Article <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
