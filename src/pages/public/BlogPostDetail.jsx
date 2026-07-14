import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Eye, Clock, Tag, ArrowRight } from 'lucide-react';
import api from '../../services/api';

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
          // Fetch related posts from same tags
          api.get('/blog-posts')
            .then(allRes => {
              const all = Array.isArray(allRes.data) ? allRes.data : (allRes.data?.data || []);
              const postTags = Array.isArray(res.data.tags) ? res.data.tags : [];
              const relatedPosts = all
                .filter(p => p.slug !== slug && p.is_published)
                .filter(p => {
                  const pTags = Array.isArray(p.tags) ? p.tags : [];
                  return pTags.some(t => postTags.includes(t));
                })
                .slice(0, 3);
              setRelated(relatedPosts);
            })
            .catch(() => {});
        } else {
          setPost(null);
        }
      })
      .catch(err => {
        console.log('Blog post detail fetch error:', err);
        setPost(null);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060B13] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="bg-[#060B13] min-h-screen text-[#F8FAFC] flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-3xl font-extrabold text-white mb-2">Article Not Found</h1>
        <p className="text-slate-400 text-sm max-w-md mb-8">
          The article you are looking for does not exist or has been unpublished.
        </p>
        <Link to="/blog" className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-[#060B13] font-bold rounded-xl text-sm transition">
          Back to Blog
        </Link>
      </div>
    );
  }

  const estimatedReadTime = Math.ceil((post.content || '').split(' ').length / 200);

  const renderContent = (content) => {
    if (!content) return null;
    // Simple markdown-to-HTML renderer for h2, h3, code blocks, paragraphs
    const lines = content.split('\n');
    return lines.map((line, i) => {
      if (line.startsWith('## ')) return <h2 key={i} className="text-2xl font-extrabold text-white mt-10 mb-4">{line.slice(3)}</h2>;
      if (line.startsWith('### ')) return <h3 key={i} className="text-xl font-extrabold text-white mt-8 mb-3">{line.slice(4)}</h3>;
      if (line.startsWith('# ')) return <h1 key={i} className="text-3xl font-extrabold text-white mt-10 mb-4">{line.slice(2)}</h1>;
      if (line.startsWith('`') && line.endsWith('`')) return <code key={i} className="block bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-cyan-400 font-mono text-sm my-4">{line.slice(1, -1)}</code>;
      if (line.trim() === '') return <div key={i} className="h-2" />;
      return <p key={i} className="text-slate-400 leading-relaxed text-md">{line}</p>;
    });
  };

  return (
    <div className="bg-[#060B13] min-h-screen text-[#F8FAFC] py-16 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Back Navigation */}
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-cyan-400 transition mb-12">
          <ArrowLeft className="w-4 h-4" /> Back to All Articles
        </Link>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(Array.isArray(post.tags) ? post.tags : []).map(tag => (
            <span key={tag} className="text-[10px] font-bold bg-[#132237] text-cyan-400 border border-[#1E3A5F]/40 px-3 py-1 rounded-full flex items-center gap-1">
              <Tag className="w-3 h-3" /> {tag}
            </span>
          ))}
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight mb-6 select-text">
          {post.title}
        </h1>

        {/* Meta Bar */}
        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500 font-semibold mb-12 pb-8 border-b border-slate-850">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(post.published_at || post.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {estimatedReadTime} min read
          </span>
          {post.views_count > 0 && (
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              {post.views_count?.toLocaleString()} views
            </span>
          )}
        </div>

        {/* Cover Image */}
        {post.cover_image_url && (
          <div className="aspect-video w-full rounded-2xl border border-slate-850 bg-slate-900 overflow-hidden mb-12">
            <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Article Content */}
        <article className="prose-custom flex flex-col gap-4 mb-16 select-text">
          {renderContent(post.content)}
        </article>

        {/* Tags Footer */}
        <div className="flex flex-wrap gap-2 pt-8 border-t border-slate-850 mb-16">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider self-center">Tagged:</span>
          {(Array.isArray(post.tags) ? post.tags : []).map(tag => (
            <Link key={tag} to={`/blog?tag=${tag}`} className="text-xs font-bold bg-slate-900 text-slate-350 border border-slate-800 px-3 py-1 rounded hover:text-cyan-400 hover:border-cyan-500/50 transition">
              {tag}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="p-8 rounded-3xl border border-[#1E3A5F]/30 bg-gradient-to-tr from-[#070F19] to-[#0A1420] text-center mb-16">
          <p className="text-lg font-extrabold text-white mb-2">Like this article? Let's work together.</p>
          <Link to="/start-project" className="inline-flex items-center gap-2 text-cyan-400 font-bold hover:text-cyan-300 transition mt-2">
            Start a Project <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Related Posts */}
        {related.length > 0 && (
          <div>
            <h3 className="text-xl font-extrabold text-white mb-6">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map(p => (
                <Link key={p.id} to={`/blog/${p.slug}`} className="p-5 rounded-2xl border border-slate-850 bg-[#0B1524]/40 hover:border-[#1E3A5F] transition flex flex-col gap-3">
                  <h4 className="font-extrabold text-slate-100 text-sm leading-snug">{p.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{p.excerpt}</p>
                  <span className="text-[10px] font-bold text-cyan-400">Read Article →</span>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
