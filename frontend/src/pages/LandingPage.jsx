import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Building2, Shield, ArrowRight, CheckCircle, Zap, BarChart3, BookOpen, Users } from 'lucide-react';

export default function LandingPage() {
  const { user, role } = useAuth();
  const navigate = useNavigate();

  if (user) {
    navigate(`/${role}`);
    return null;
  }

  const features = [
    { icon: Zap, title: 'Smart Eligibility Filtering', desc: 'Auto-match students to jobs based on CGPA, department, skills & more.' },
    { icon: BarChart3, title: 'Placement Analytics', desc: 'Real-time dashboards with dept-wise stats, company hires, and trends.' },
    { icon: BookOpen, title: 'Preparation Guides', desc: 'Company-specific interview prep with questions, topics & resources.' },
    { icon: Users, title: 'Application Tracking', desc: 'Track every stage from Applied → Shortlisted → Interview → Selected.' },
  ];

  return (
    <div className="min-h-screen bg-surface-950 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-brand-600/10 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-900/50">
            <GraduationCap size={20} className="text-white" />
          </div>
          <span className="font-display text-2xl font-bold gradient-text">Placify</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary text-sm py-2">Sign In</Link>
          <Link to="/register/student" className="btn-primary text-sm py-2">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 text-center py-24 px-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-600/15 border border-brand-500/20 text-brand-300 text-sm font-medium mb-8 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
          Campus Placement Management System
        </div>
        <h1 className="font-display text-6xl md:text-7xl font-bold text-white mb-6 leading-tight animate-slide-up">
          Where Talent Meets<br />
          <span className="gradient-text">Opportunity</span>
        </h1>
        <p className="text-xl text-white/50 max-w-2xl mx-auto mb-12 animate-slide-up leading-relaxed">
          Placify streamlines campus recruitment — from job postings to offer letters — with smart eligibility matching and real-time tracking for students, recruiters, and admins.
        </p>
        
        {/* Role cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-12 animate-slide-up">
          {[
            { icon: GraduationCap, role: 'Student', desc: 'Browse jobs, track applications', color: 'brand', path: '/register/student' },
            { icon: Building2, role: 'Recruiter', desc: 'Post jobs, hire top talent', color: 'purple', path: '/register/recruiter' },
            { icon: Shield, role: 'Admin', desc: 'Manage the entire process', color: 'amber', path: '/login' },
          ].map(({ icon: Icon, role, desc, color, path }) => (
            <Link key={role} to={path} className="card p-6 hover:border-white/10 transition-all duration-300 group hover:-translate-y-1 glow-brand">
              <div className={`w-12 h-12 rounded-xl bg-${color}-600/20 flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform`}>
                <Icon size={22} className={`text-${color}-400`} />
              </div>
              <h3 className="font-display text-lg font-bold text-white mb-1">{role}</h3>
              <p className="text-white/40 text-sm">{desc}</p>
              <div className={`mt-4 flex items-center justify-center gap-1 text-${color}-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity`}>
                Get started <ArrowRight size={14} />
              </div>
            </Link>
          ))}
        </div>

        <Link to="/register/student" className="btn-primary inline-flex text-base px-8 py-4 shadow-xl shadow-brand-900/40">
          Start Your Placement Journey <ArrowRight size={18} />
        </Link>
      </section>

      {/* Features */}
      <section className="relative z-10 py-20 px-8 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-4xl font-bold text-center text-white mb-4">Everything You Need</h2>
          <p className="text-white/40 text-center mb-14 text-lg">Built for modern campus placement drives</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-6 hover:border-brand-500/20 transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center mb-4 group-hover:bg-brand-600/30 transition-colors">
                  <Icon size={18} className="text-brand-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">{title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-8 px-8 border-t border-white/5 text-center text-white/30 text-sm">
        © 2024 Placify — Campus Placement Management System
      </footer>
    </div>
  );
}
