import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import { Users, Building2, Briefcase, CheckCircle, Clock, TrendingUp, ArrowRight } from 'lucide-react';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [pending, setPending] = useState({ students: 0, recruiters: 0, jobs: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/admin/analytics'),
      API.get('/admin/pending/students'),
      API.get('/admin/pending/recruiters'),
      API.get('/admin/pending/jobs'),
    ]).then(([a, ps, pr, pj]) => {
      setAnalytics(a.data.data);
      setPending({ students: ps.data.data.length, recruiters: pr.data.data.length, jobs: pj.data.data.length });
    }).finally(() => setLoading(false));
  }, []);

  const ov = analytics?.overview;
  const stats = [
    { label: 'Total Students', value: ov?.totalStudents, icon: Users, color: 'brand' },
    { label: 'Companies', value: ov?.totalRecruiters, icon: Building2, color: 'purple' },
    { label: 'Active Jobs', value: ov?.totalJobs, icon: Briefcase, color: 'blue' },
    { label: 'Placed', value: ov?.placedStudents, icon: CheckCircle, color: 'green' },
  ];

  const pendingItems = [
    { label: 'Students awaiting approval', count: pending.students, path: '/admin/students', color: 'brand' },
    { label: 'Companies awaiting approval', count: pending.recruiters, path: '/admin/recruiters', color: 'purple' },
    { label: 'Jobs awaiting approval', count: pending.jobs, path: '/admin/jobs', color: 'amber' },
  ];

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="text-white/40 mt-1">Manage the entire placement process</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-card">
              <div className={`w-10 h-10 rounded-xl bg-${color}-600/20 flex items-center justify-center`}><Icon size={18} className={`text-${color}-400`}/></div>
              <div><p className="text-2xl font-bold font-display text-white">{loading?'...':value||0}</p><p className="text-white/40 text-xs mt-0.5">{label}</p></div>
            </div>
          ))}
        </div>

        {/* Placement % */}
        {ov && (
          <div className="card p-6 flex items-center gap-6">
            <div className="relative w-24 h-24 flex-shrink-0">
              <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3"/>
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#4c6ef5" strokeWidth="3" strokeDasharray={`${ov.placementPercentage} ${100-ov.placementPercentage}`} strokeLinecap="round"/>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-display font-bold text-white text-lg">{ov.placementPercentage}%</span>
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Overall Placement Rate</h3>
              <p className="text-white/40 text-sm mt-1">{ov.placedStudents} out of {ov.totalStudents} students placed · {ov.selectedApplications} offers made</p>
              <Link to="/admin/analytics" className="text-brand-400 text-sm hover:text-brand-300 mt-2 inline-flex items-center gap-1">
                View detailed analytics <ArrowRight size={13}/>
              </Link>
            </div>
          </div>
        )}

        {/* Pending Actions */}
        <div className="card p-6">
          <h2 className="section-title text-base mb-5 flex items-center gap-2"><Clock size={16} className="text-amber-400"/>Pending Approvals</h2>
          <div className="space-y-3">
            {pendingItems.map(({ label, count, path, color }) => (
              <Link key={label} to={path} className="flex items-center justify-between p-4 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                <span className="text-white/60 text-sm">{label}</span>
                <div className="flex items-center gap-3">
                  {count > 0 ? (
                    <span className={`badge bg-${color}-500/20 text-${color}-300 border border-${color}-500/20 font-bold`}>{count} pending</span>
                  ) : (
                    <span className="badge bg-green-500/20 text-green-300 text-xs">All clear ✓</span>
                  )}
                  <ArrowRight size={14} className="text-white/30"/>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: 'View All Students', path: '/admin/students', icon: Users },
            { label: 'View All Companies', path: '/admin/recruiters', icon: Building2 },
            { label: 'View All Jobs', path: '/admin/jobs', icon: Briefcase },
            { label: 'Analytics', path: '/admin/analytics', icon: TrendingUp },
            { label: 'Prep Guides', path: '/admin/preparation', icon: ArrowRight },
          ].map(({ label, path, icon: Icon }) => (
            <Link key={label} to={path} className="card p-4 flex items-center gap-3 hover:border-white/10 transition-colors group">
              <Icon size={18} className="text-brand-400"/>
              <span className="text-white/60 group-hover:text-white text-sm transition-colors">{label}</span>
              <ArrowRight size={14} className="ml-auto text-white/20 group-hover:text-white/50 transition-colors"/>
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
