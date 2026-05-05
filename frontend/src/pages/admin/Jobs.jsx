import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import { CheckCircle, Calendar, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [pending, setPending] = useState([]);
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [all, pend] = await Promise.all([API.get('/admin/jobs'), API.get('/admin/pending/jobs')]);
    setJobs(all.data.data); setPending(pend.data.data); setLoading(false);
  };
  useEffect(()=>{ load(); },[]);

  const approve = async (id) => {
    try { await API.put(`/admin/approve/job/${id}`); toast.success('Job approved!'); load(); }
    catch { toast.error('Failed'); }
  };

  const list = tab === 'pending' ? pending : jobs;

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="page-title">Jobs</h1>
          <p className="text-white/40 mt-1">{jobs.length} total · {pending.length} pending approval</p>
        </div>

        <div className="flex gap-1 p-1 bg-white/5 rounded-xl w-fit">
          {['pending','all'].map(t=>(
            <button key={t} onClick={()=>setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab===t?'bg-brand-600 text-white':'text-white/40 hover:text-white'}`}>
              {t} {t==='pending'&&pending.length>0&&<span className="ml-1 bg-red-500 text-white text-xs px-1.5 rounded-full">{pending.length}</span>}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {loading ? [1,2,3].map(i=><div key={i} className="skeleton h-24 rounded-2xl"/>) :
           list.length === 0 ? <div className="text-center py-16 text-white/30">No jobs here</div> :
           list.map(job => (
            <div key={job._id} className="card p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center text-brand-300 font-bold flex-shrink-0">
                {job.recruiter?.companyName?.[0]||'?'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-white">{job.title}</h3>
                  <span className={`badge text-[10px] ${!job.isApproved?'bg-amber-500/20 text-amber-300':job.status==='active'?'bg-green-500/20 text-green-300':'bg-gray-500/20 text-gray-300'}`}>
                    {!job.isApproved?'Pending':job.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-white/40">
                  <span>{job.recruiter?.companyName}</span>
                  {job.ctc&&<span className="flex items-center gap-1"><DollarSign size={10}/>{job.ctc}</span>}
                  <span className="flex items-center gap-1"><Calendar size={10}/>Deadline: {format(new Date(job.deadline),'MMM d, yyyy')}</span>
                  <span>{job.totalApplications} applicants</span>
                  <span>Min CGPA: {job.eligibility?.minCGPA||0}</span>
                </div>
              </div>
              {!job.isApproved && (
                <button onClick={()=>approve(job._id)} className="btn-success text-xs py-2 px-4 flex-shrink-0">
                  <CheckCircle size={14}/>Approve
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
