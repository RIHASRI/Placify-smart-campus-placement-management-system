import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import StatusBadge from '../../components/common/StatusBadge';
import { MapPin, DollarSign, Calendar, Building2, Globe, CheckCircle, ArrowLeft, Users } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [appStatus, setAppStatus] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [jobRes, eligRes] = await Promise.all([
          API.get(`/jobs/${id}`),
          API.get('/students/jobs'),
        ]);
        setJob(jobRes.data.data);
        const match = eligRes.data.data.find(j => j._id === id);
        if (match) setAppStatus(match.applicationStatus);
      } catch { toast.error('Job not found'); navigate('/student/jobs'); }
      setLoading(false);
    };
    load();
  }, [id]);

  const apply = async () => {
    setApplying(true);
    try {
      await API.post(`/students/jobs/${id}/apply`);
      toast.success('Applied successfully!');
      setAppStatus('applied');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setApplying(false);
  };

  if (loading) return <Layout><div className="space-y-4">{[1,2,3].map(i=><div key={i} className="skeleton h-32 rounded-2xl"/>)}</div></Layout>;
  if (!job) return null;

  const typeColors = { 'Full-Time':'bg-brand-500/20 text-brand-300','Internship':'bg-purple-500/20 text-purple-300','PPO':'bg-accent-500/20 text-accent-300' };

  return (
    <Layout>
      <div className="max-w-3xl space-y-6 animate-fade-in">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/40 hover:text-white text-sm transition-colors">
          <ArrowLeft size={16}/> Back to Jobs
        </button>

        {/* Header card */}
        <div className="card p-8">
          <div className="flex items-start gap-5 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-brand-600/20 flex items-center justify-center text-brand-300 font-bold text-2xl flex-shrink-0">
              {job.recruiter?.companyName?.[0] || '?'}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white mb-1">{job.title}</h1>
              <p className="text-white/50">{job.recruiter?.companyName} · {job.recruiter?.industry}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className={`badge ${typeColors[job.jobType]||'bg-white/10 text-white/50'}`}>{job.jobType}</span>
                {job.location && <span className="badge bg-white/5 text-white/40 flex items-center gap-1"><MapPin size={11}/>{job.location}</span>}
                {job.ctc && <span className="badge bg-white/5 text-white/40 flex items-center gap-1"><DollarSign size={11}/>{job.ctc}</span>}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 rounded-xl bg-white/3 border border-white/5 mb-6">
            <div><p className="text-white/30 text-xs mb-1">Deadline</p><p className="text-white text-sm font-medium">{format(new Date(job.deadline),'MMM d, yyyy')}</p></div>
            <div><p className="text-white/30 text-xs mb-1">Min CGPA</p><p className="text-white text-sm font-medium">{job.eligibility?.minCGPA || 'No min'}</p></div>
            <div><p className="text-white/30 text-xs mb-1">Openings</p><p className="text-white text-sm font-medium">{job.totalApplications} applied</p></div>
            {job.recruiter?.website && <div><p className="text-white/30 text-xs mb-1">Website</p><a href={job.recruiter.website} target="_blank" rel="noreferrer" className="text-brand-400 text-sm hover:underline flex items-center gap-1"><Globe size={12}/>Visit</a></div>}
          </div>

          {appStatus ? (
            <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-accent-500/10 border border-accent-500/20">
              <CheckCircle size={18} className="text-accent-400"/>
              <span className="text-accent-400 font-medium">Applied · <StatusBadge status={appStatus}/></span>
            </div>
          ) : (
            <button onClick={apply} disabled={applying} className="btn-primary w-full justify-center py-3.5 text-base">
              {applying ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : 'Apply Now'}
            </button>
          )}
        </div>

        {/* Description */}
        <div className="card p-6">
          <h2 className="section-title text-base mb-4">Job Description</h2>
          <p className="text-white/60 leading-relaxed whitespace-pre-line">{job.description}</p>
        </div>

        {/* Eligibility */}
        <div className="card p-6">
          <h2 className="section-title text-base mb-4">Eligibility Criteria</h2>
          <div className="space-y-3">
            {job.eligibility?.minCGPA > 0 && <div className="flex items-center justify-between py-2 border-b border-white/5"><span className="text-white/40 text-sm">Minimum CGPA</span><span className="text-white font-medium">{job.eligibility.minCGPA} / 10</span></div>}
            {job.eligibility?.departments?.length > 0 && <div className="flex items-center justify-between py-2 border-b border-white/5"><span className="text-white/40 text-sm">Departments</span><span className="text-white font-medium">{job.eligibility.departments.join(', ')}</span></div>}
            {job.eligibility?.years?.length > 0 && <div className="flex items-center justify-between py-2 border-b border-white/5"><span className="text-white/40 text-sm">Year</span><span className="text-white font-medium">Year {job.eligibility.years.join(', ')}</span></div>}
            {job.eligibility?.tenthPercentage > 0 && <div className="flex items-center justify-between py-2 border-b border-white/5"><span className="text-white/40 text-sm">10th Percentage</span><span className="text-white font-medium">≥ {job.eligibility.tenthPercentage}%</span></div>}
            {job.eligibility?.twelfthPercentage > 0 && <div className="flex items-center justify-between py-2 border-b border-white/5"><span className="text-white/40 text-sm">12th Percentage</span><span className="text-white font-medium">≥ {job.eligibility.twelfthPercentage}%</span></div>}
            {job.eligibility?.skills?.length > 0 && <div className="py-2"><p className="text-white/40 text-sm mb-2">Required Skills</p><div className="flex flex-wrap gap-2">{job.eligibility.skills.map(s=><span key={s} className="badge bg-brand-600/20 text-brand-300 border border-brand-500/20">{s}</span>)}</div></div>}
          </div>
        </div>

        {/* Stages */}
        {job.stages?.length > 0 && (
          <div className="card p-6">
            <h2 className="section-title text-base mb-4">Interview Process</h2>
            <div className="flex flex-wrap gap-2">
              {job.stages.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="badge bg-white/5 text-white/60 border border-white/10">
                    <span className="w-4 h-4 rounded-full bg-brand-600 text-white text-[10px] flex items-center justify-center font-bold">{i+1}</span>
                    {s}
                  </span>
                  {i < job.stages.length-1 && <span className="text-white/20">→</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
