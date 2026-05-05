import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';
import { Briefcase, Users, CheckCircle, Clock, Plus, AlertCircle } from 'lucide-react';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get('/recruiters/jobs'), API.get('/recruiters/applications')])
      .then(([j, a]) => { setJobs(j.data.data); setApplications(a.data.data); })
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: 'Active Jobs', value: jobs.filter(j=>j.status==='active').length, icon: Briefcase, color: 'brand' },
    { label: 'Total Applications', value: applications.length, icon: Users, color: 'purple' },
    { label: 'Shortlisted', value: applications.filter(a=>['shortlisted','interview'].includes(a.status)).length, icon: Clock, color: 'yellow' },
    { label: 'Selected', value: applications.filter(a=>a.status==='selected').length, icon: CheckCircle, color: 'green' },
  ];

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="page-title">Recruiter Dashboard</h1>
            <p className="text-white/40 mt-1">{user?.companyName}</p>
          </div>
          <Link to="/recruiter/jobs/post" className="btn-primary"><Plus size={16}/>Post a Job</Link>
        </div>

        {!user?.isApproved && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <AlertCircle size={20} className="text-amber-400 flex-shrink-0"/>
            <div><p className="text-amber-300 font-semibold text-sm">Pending Admin Approval</p><p className="text-amber-400/60 text-sm mt-0.5">Your company is being verified. You can post jobs, but they'll go live once approved.</p></div>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-card">
              <div className={`w-10 h-10 rounded-xl bg-${color}-600/20 flex items-center justify-center`}><Icon size={18} className={`text-${color}-400`}/></div>
              <div><p className="text-2xl font-bold font-display text-white">{loading ? '...' : value}</p><p className="text-white/40 text-xs mt-0.5">{label}</p></div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Jobs */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="section-title text-base">My Jobs</h2>
              <Link to="/recruiter/jobs" className="text-brand-400 text-sm hover:text-brand-300">View all</Link>
            </div>
            {jobs.slice(0,5).map(job => (
              <div key={job._id} className="flex items-center gap-3 py-3 border-b border-white/5 last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white text-sm truncate">{job.title}</p>
                  <p className="text-white/30 text-xs">{job.jobType} · {job.totalApplications} applicants</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge text-[10px] ${job.status==='active'?'bg-green-500/20 text-green-300':job.isApproved?'bg-yellow-500/20 text-yellow-300':'bg-white/10 text-white/40'}`}>
                    {!job.isApproved ? 'Pending' : job.status}
                  </span>
                  <Link to={`/recruiter/jobs/${job._id}/applicants`} className="text-brand-400 text-xs hover:underline">View</Link>
                </div>
              </div>
            ))}
            {jobs.length === 0 && <p className="text-center text-white/30 py-8 text-sm">No jobs posted yet.<br/><Link to="/recruiter/jobs/post" className="text-brand-400 hover:underline mt-1 block">Post your first job →</Link></p>}
          </div>

          {/* Recent Applications */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="section-title text-base">Recent Applications</h2>
            </div>
            {applications.slice(0,5).map(app => (
              <div key={app._id} className="flex items-center gap-3 py-3 border-b border-white/5 last:border-0">
                <div className="w-8 h-8 rounded-lg bg-brand-600/20 flex items-center justify-center text-brand-400 text-xs font-bold">{app.student?.name?.[0]||'?'}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white text-sm truncate">{app.student?.name}</p>
                  <p className="text-white/30 text-xs truncate">{app.job?.title}</p>
                </div>
                <span className={`badge text-[10px] ${
                  app.status==='selected'?'bg-green-500/20 text-green-300':
                  app.status==='rejected'?'bg-red-500/20 text-red-300':
                  app.status==='interview'?'bg-purple-500/20 text-purple-300':
                  'bg-blue-500/20 text-blue-300'}`}>{app.status}</span>
              </div>
            ))}
            {applications.length === 0 && <p className="text-center text-white/30 py-8 text-sm">No applications yet</p>}
          </div>
        </div>
      </div>
    </Layout>
  );
}
