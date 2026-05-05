import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';
import StatusBadge from '../../components/common/StatusBadge';
import { Briefcase, FileText, CheckCircle, Clock, AlertCircle, ArrowRight, TrendingUp, User } from 'lucide-react';
import { format } from 'date-fns';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [jobCount, setJobCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [appsRes, jobsRes] = await Promise.all([
          API.get('/students/applications'),
          API.get('/students/jobs'),
        ]);
        setApplications(appsRes.data.data);
        setJobCount(jobsRes.data.total);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const stats = {
    total: applications.length,
    shortlisted: applications.filter(a => ['shortlisted', 'interview'].includes(a.status)).length,
    selected: applications.filter(a => a.status === 'selected').length,
    pending: applications.filter(a => a.status === 'applied').length,
  };

  const statCards = [
    { label: 'Eligible Jobs', value: jobCount, icon: Briefcase, color: 'brand' },
    { label: 'Applications', value: stats.total, icon: FileText, color: 'blue' },
    { label: 'Shortlisted', value: stats.shortlisted, icon: TrendingUp, color: 'yellow' },
    { label: 'Selected', value: stats.selected, icon: CheckCircle, color: 'green' },
  ];

  const profileComplete = () => {
    const fields = [user?.phone, user?.skills?.length, user?.github, user?.resume];
    return Math.round((fields.filter(Boolean).length / fields.length) * 100);
  };

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="text-white/40 mt-1">Welcome back, <span className="text-white/70">{user?.name}</span> 👋</p>
          </div>
          <Link to="/student/jobs" className="btn-primary">
            Browse Jobs <ArrowRight size={16} />
          </Link>
        </div>

        {/* Approval banner */}
        {!user?.isApproved && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <AlertCircle size={20} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-amber-300 font-semibold text-sm">Account Pending Approval</p>
              <p className="text-amber-400/60 text-sm mt-0.5">Your account is awaiting admin verification. You'll be able to apply for jobs once approved.</p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-card">
              <div className={`w-10 h-10 rounded-xl bg-${color}-600/20 flex items-center justify-center flex-shrink-0`}>
                <Icon size={18} className={`text-${color}-400`} />
              </div>
              <div>
                <p className="text-2xl font-bold font-display text-white">{loading ? '...' : value}</p>
                <p className="text-white/40 text-xs mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Completion */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <User size={18} className="text-brand-400" />
              <h2 className="section-title text-base">Profile Completion</h2>
            </div>
            <div className="text-4xl font-display font-bold text-white mb-2">{profileComplete()}%</div>
            <div className="w-full bg-white/5 rounded-full h-2 mb-4">
              <div className="bg-brand-500 h-2 rounded-full transition-all duration-500" style={{ width: `${profileComplete()}%` }} />
            </div>
            <div className="space-y-2 text-sm">
              {[
                { label: 'Phone number', done: !!user?.phone },
                { label: 'Skills added', done: !!(user?.skills?.length > 0) },
                { label: 'GitHub link', done: !!user?.github },
                { label: 'Resume uploaded', done: !!user?.resume },
              ].map(({ label, done }) => (
                <div key={label} className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${done ? 'bg-accent-500/20' : 'bg-white/5'}`}>
                    {done && <CheckCircle size={10} className="text-accent-400" />}
                  </div>
                  <span className={done ? 'text-white/60' : 'text-white/30'}>{label}</span>
                </div>
              ))}
            </div>
            <Link to="/student/profile" className="btn-secondary w-full justify-center mt-4 text-sm py-2">
              Complete Profile
            </Link>
          </div>

          {/* Recent Applications */}
          <div className="card p-6 lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="section-title text-base">Recent Applications</h2>
              <Link to="/student/applications" className="text-brand-400 text-sm hover:text-brand-300">View all</Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="skeleton h-16 rounded-xl" />)}
              </div>
            ) : applications.length === 0 ? (
              <div className="text-center py-12 text-white/30">
                <Briefcase size={32} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">No applications yet.</p>
                <Link to="/student/jobs" className="text-brand-400 text-sm hover:underline mt-1 block">Browse jobs →</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {applications.slice(0, 5).map(app => (
                  <div key={app._id} className="flex items-center gap-4 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center flex-shrink-0 text-brand-400 font-bold text-sm">
                      {app.job?.recruiter?.companyName?.[0] || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white text-sm truncate">{app.job?.title}</p>
                      <p className="text-white/30 text-xs">{app.job?.recruiter?.companyName}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <StatusBadge status={app.status} />
                      <span className="text-white/20 text-xs">{format(new Date(app.createdAt), 'MMM d')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
