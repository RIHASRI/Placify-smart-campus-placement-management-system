import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import StatusBadge from '../../components/common/StatusBadge';
import { Briefcase, MapPin, DollarSign, Calendar, ArrowRight, Search, Filter, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function StudentJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const load = async () => {
    try {
      const { data } = await API.get('/students/jobs');
      setJobs(data.data);
    } catch (err) {
      toast.error('Failed to load jobs');
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const applyJob = async (jobId) => {
    setApplying(jobId);
    try {
      await API.post(`/students/jobs/${jobId}/apply`);
      toast.success('Application submitted!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    }
    setApplying(null);
  };

  const filtered = jobs.filter(job => {
    const matchSearch = !search || job.title?.toLowerCase().includes(search.toLowerCase()) || 
                        job.recruiter?.companyName?.toLowerCase().includes(search.toLowerCase());
    const matchType = !typeFilter || job.jobType === typeFilter;
    return matchSearch && matchType;
  });

  const typeColors = { 'Full-Time': 'bg-brand-500/20 text-brand-300', 'Internship': 'bg-purple-500/20 text-purple-300', 'PPO': 'bg-accent-500/20 text-accent-300', 'Contract': 'bg-orange-500/20 text-orange-300' };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="page-title">Eligible Jobs</h1>
          <p className="text-white/40 mt-1">Jobs matched to your profile automatically</p>
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input className="input-field pl-10 py-2.5" placeholder="Search jobs or companies..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="input-field w-auto py-2.5" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="">All Types</option>
            {['Full-Time', 'Internship', 'PPO', 'Contract'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="skeleton h-48 rounded-2xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-white/30">
            <Briefcase size={40} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium text-white/40">No eligible jobs found</p>
            <p className="text-sm mt-1">Complete your profile to unlock more opportunities</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map(job => (
              <div key={job._id} className="card p-6 hover:border-white/10 transition-all duration-300 hover:-translate-y-0.5 flex flex-col">
                {/* Header */}
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-600/20 flex items-center justify-center text-brand-300 font-bold text-lg flex-shrink-0">
                    {job.recruiter?.companyName?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white">{job.title}</h3>
                    <p className="text-white/40 text-sm">{job.recruiter?.companyName}</p>
                  </div>
                  <span className={`badge text-xs ${typeColors[job.jobType] || 'bg-white/10 text-white/50'}`}>{job.jobType}</span>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
                  {job.ctc && <div className="flex items-center gap-1.5 text-white/50"><DollarSign size={13} />{job.ctc}</div>}
                  {job.location && <div className="flex items-center gap-1.5 text-white/50"><MapPin size={13} />{job.location}</div>}
                  <div className="flex items-center gap-1.5 text-white/50">
                    <Calendar size={13} />
                    {format(new Date(job.deadline), 'MMM d, yyyy')}
                  </div>
                  <div className="flex items-center gap-1.5 text-white/50">
                    <Briefcase size={13} />
                    CGPA ≥ {job.eligibility?.minCGPA || 0}
                  </div>
                </div>

                {/* Skills */}
                {job.eligibility?.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {job.eligibility.skills.slice(0, 4).map(s => (
                      <span key={s} className="badge bg-white/5 text-white/40 text-[10px]">{s}</span>
                    ))}
                    {job.eligibility.skills.length > 4 && <span className="badge bg-white/5 text-white/40 text-[10px]">+{job.eligibility.skills.length - 4}</span>}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 mt-auto pt-4 border-t border-white/5">
                  <Link to={`/student/jobs/${job._id}`} className="btn-secondary flex-1 justify-center text-sm py-2">
                    View Details
                  </Link>
                  {job.applicationStatus ? (
                    <span className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-accent-500/10 text-accent-400 text-sm font-medium border border-accent-500/20">
                      <CheckCircle size={14} />
                      <StatusBadge status={job.applicationStatus} />
                    </span>
                  ) : (
                    <button onClick={() => applyJob(job._id)} disabled={applying === job._id}
                      className="btn-primary flex-1 justify-center text-sm py-2">
                      {applying === job._id ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Apply Now'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
