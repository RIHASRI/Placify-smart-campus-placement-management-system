import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { BookOpen, ArrowRight, GraduationCap } from 'lucide-react';

export default function PreparationGuides() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/preparation').then(({ data }) => setGuides(data.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-surface-950">
      <nav className="flex items-center gap-3 px-8 py-5 border-b border-white/5">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center"><GraduationCap size={20} className="text-white"/></div>
          <span className="font-display text-xl font-bold gradient-text">Placify</span>
        </Link>
        <span className="text-white/20 mx-2">›</span>
        <span className="text-white/40 text-sm">Preparation Guides</span>
      </nav>

      <div className="max-w-5xl mx-auto px-8 py-12">
        <div className="mb-10">
          <h1 className="font-display text-4xl font-bold text-white mb-3">Company Prep Guides</h1>
          <p className="text-white/40 text-lg">Everything you need to crack your dream company's interview</p>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3,4,5,6].map(i=><div key={i} className="skeleton h-48 rounded-2xl"/>)}
          </div>
        ) : guides.length === 0 ? (
          <div className="text-center py-20 text-white/30">
            <BookOpen size={40} className="mx-auto mb-4 opacity-30"/>
            <p>No preparation guides available yet.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {guides.map(g => (
              <Link key={g._id} to={`/preparation/${g._id}`}
                className="card p-6 hover:border-white/10 transition-all duration-300 hover:-translate-y-0.5 group">
                <div className="w-12 h-12 rounded-xl bg-brand-600/20 flex items-center justify-center text-brand-300 text-xl font-bold mb-4">
                  {g.companyName[0]}
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-1">{g.companyName}</h3>
                <p className="text-white/30 text-sm mb-3">{g.industry} {g.ctcRange&&`· ${g.ctcRange}`}</p>
                <p className="text-white/40 text-sm line-clamp-2 mb-4">{g.overview||'Click to read the prep guide'}</p>
                <div className="flex items-center gap-2 mt-auto">
                  <span className="text-white/25 text-xs">{g.process?.length||0} rounds</span>
                  <span className="text-white/10">·</span>
                  <span className="text-white/25 text-xs">{g.resources?.length||0} resources</span>
                  <ArrowRight size={14} className="ml-auto text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity"/>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
