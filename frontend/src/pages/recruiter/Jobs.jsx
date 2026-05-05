import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import { Plus, Users, Calendar, DollarSign, Eye } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function RecruiterJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/recruiters/jobs').then(({ data }) => setJobs(data.data)).finally(() => setLoading(false));
  }, []);

  const toggleStatus = async (job) => {
    const newStatus = job.status === 'active' ? 'paused' : 'active';
    try {
      await API.put(`/recruiters/jobs/${job._id}`, { status: newStatus });
      setJobs(prev => prev.map(j => j._id === job._id ? { ...j, status: newStatus } : j));
      toast.success(`Job ${newStatus}`);
    } catch { toast.error('Failed'); }
  };

  const statusBadge = (job) => {
    if (!job.isApproved) return <span className="badge bg-amber-500/20 text-amber-300 border border-amber-500/20">Pending Approval</span>;
    if (job.status === 'active') return <span className="badge bg-green-500/20 text-green-300 border border-green-500/20">● Active</span>;
    if (job.status === 'paused') return <span className="badge bg-yellow-500/20 text-yellow-300 border border-yellow-500/20">Paused</span>;
    return <span className="badge bg-red-500/20 text-red-300 border border-red-500/20">Closed</span>;
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div><h1 className="page-title">My Jobs</h1><p className="text-white/40 mt-1">{jobs.length} job{jobs.length!==1?'s':''} posted</p></div>
          <Link to="/recruiter/jobs/post" className="btn-primary"><Plus size={16}/>Post Job</Link>
        </div>

        {loading ? (
          <div className="space-y-4">{[1,2,3].map(i=><div key={i} className="skeleton h-32 rounded-2xl"/>)}</div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 card">
            <div className="w-16 h-16 rounded-2xl bg-brand-600/20 flex items-center justify-center mx-auto mb-4"><Plus size={24} className="text-brand-400"/></div>
            <p className="text-white/40 mb-4">No jobs posted yet</p>
            <Link to="/recruiter/jobs/post" className="btn-primary inline-flex">Post Your First Job</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div key={job._id} className="card p-6 hover:border-white/10 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-white text-lg">{job.title}</h3>
                      {statusBadge(job)}
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-white/40">
                      <span className="flex items-center gap-1.5"><Users size={13}/>{job.totalApplications} applicants</span>
                      {job.ctc && <span className="flex items-center gap-1.5"><DollarSign size={13}/>{job.ctc}</span>}
                      <span className="flex items-center gap-1.5"><Calendar size={13}/>Deadline: {format(new Date(job.deadline),'MMM d, yyyy')}</span>
                    </div>
                    {job.eligibility?.minCGPA > 0 && <p className="text-white/30 text-xs mt-2">Min CGPA: {job.eligibility.minCGPA} · Depts: {job.eligibility.departments?.join(', ')||'All'}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => toggleStatus(job)} className={`btn-secondary text-xs py-1.5 px-3 ${job.status==='active'?'text-yellow-400':'text-green-400'}`}>
                      {job.status==='active'?'Pause':'Activate'}
                    </button>
                    <Link to={`/recruiter/jobs/${job._id}/applicants`} className="btn-primary text-xs py-1.5 px-3">
                      <Eye size={13}/>Applicants
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
