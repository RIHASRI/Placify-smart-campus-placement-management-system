import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../utils/api';
import { GraduationCap, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

export default function GuideDetail() {
  const { id } = useParams();
  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openQ, setOpenQ] = useState(null);

  useEffect(() => {
    API.get(`/preparation/${id}`).then(({ data }) => setGuide(data.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen bg-surface-950 flex items-center justify-center"><div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"/></div>;
  if (!guide) return <div className="min-h-screen bg-surface-950 flex items-center justify-center text-white/40">Guide not found</div>;

  const typeIcon = { video:'🎥', article:'📄', book:'📚', practice:'💻' };

  return (
    <div className="min-h-screen bg-surface-950">
      <nav className="flex items-center gap-3 px-8 py-5 border-b border-white/5">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center"><GraduationCap size={20} className="text-white"/></div>
          <span className="font-display text-xl font-bold gradient-text">Placify</span>
        </Link>
        <span className="text-white/20 mx-2">›</span>
        <Link to="/preparation" className="text-white/40 text-sm hover:text-white">Guides</Link>
        <span className="text-white/20 mx-2">›</span>
        <span className="text-white/60 text-sm">{guide.companyName}</span>
      </nav>

      <div className="max-w-3xl mx-auto px-8 py-12 space-y-8">
        {/* Header */}
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-2xl bg-brand-600/20 flex items-center justify-center text-brand-300 text-3xl font-bold">
            {guide.companyName[0]}
          </div>
          <div>
            <h1 className="font-display text-4xl font-bold text-white">{guide.companyName}</h1>
            <p className="text-white/40 mt-1">{guide.industry}{guide.ctcRange&&` · ${guide.ctcRange}`}</p>
          </div>
        </div>

        {guide.overview && (
          <div className="card p-6">
            <h2 className="section-title text-base mb-3">Overview</h2>
            <p className="text-white/60 leading-relaxed">{guide.overview}</p>
          </div>
        )}

        {/* Interview Process */}
        {guide.process?.length > 0 && (
          <div className="card p-6">
            <h2 className="section-title text-base mb-5">Interview Process</h2>
            <div className="space-y-4">
              {guide.process.map((p, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">{i+1}</div>
                  <div>
                    <h3 className="font-semibold text-white">{p.name}</h3>
                    {p.description && <p className="text-white/50 text-sm mt-0.5">{p.description}</p>}
                    {p.duration && <p className="text-white/30 text-xs mt-1">⏱ {p.duration}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interview Q&A */}
        {guide.interviewQuestions?.length > 0 && (
          <div className="card p-6">
            <h2 className="section-title text-base mb-5">Interview Questions</h2>
            <div className="space-y-2">
              {guide.interviewQuestions.map((q, i) => (
                <div key={i} className="border border-white/5 rounded-xl overflow-hidden">
                  <button className="w-full flex items-center justify-between p-4 text-left hover:bg-white/3 transition-colors"
                    onClick={() => setOpenQ(openQ===i?null:i)}>
                    <div>
                      {q.category && <span className="badge bg-brand-500/20 text-brand-300 text-[10px] mb-1">{q.category}</span>}
                      <p className="text-white text-sm">{q.question}</p>
                    </div>
                    {openQ===i ? <ChevronUp size={16} className="text-white/30 flex-shrink-0"/> : <ChevronDown size={16} className="text-white/30 flex-shrink-0"/>}
                  </button>
                  {openQ===i && q.answer && (
                    <div className="px-4 pb-4 text-white/50 text-sm border-t border-white/5 pt-3 bg-white/2">
                      {q.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resources */}
        {guide.resources?.length > 0 && (
          <div className="card p-6">
            <h2 className="section-title text-base mb-5">Resources</h2>
            <div className="space-y-2">
              {guide.resources.map((r, i) => (
                <a key={i} href={r.url} target="_blank" rel="noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors group">
                  <span className="text-lg">{typeIcon[r.type]||'🔗'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">{r.title}</p>
                    <p className="text-white/30 text-xs capitalize">{r.type}</p>
                  </div>
                  <ExternalLink size={14} className="text-white/20 group-hover:text-brand-400 transition-colors"/>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        {guide.tips?.length > 0 && (
          <div className="card p-6">
            <h2 className="section-title text-base mb-5">💡 Pro Tips</h2>
            <ul className="space-y-2">
              {guide.tips.map((t, i) => (
                <li key={i} className="flex items-start gap-3 text-white/60 text-sm">
                  <span className="text-accent-400 font-bold mt-0.5">→</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
