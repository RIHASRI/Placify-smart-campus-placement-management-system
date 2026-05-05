import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import { CheckCircle, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminRecruiters() {
  const [recruiters, setRecruiters] = useState([]);
  const [pending, setPending] = useState([]);
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [all, pend] = await Promise.all([API.get('/admin/recruiters'), API.get('/admin/pending/recruiters')]);
    setRecruiters(all.data.data); setPending(pend.data.data); setLoading(false);
  };
  useEffect(()=>{ load(); },[]);

  const approve = async (id) => {
    try { await API.put(`/admin/approve/recruiter/${id}`); toast.success('Company approved!'); load(); }
    catch { toast.error('Failed'); }
  };

  const list = tab === 'pending' ? pending : recruiters;

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="page-title">Recruiters / Companies</h1>
          <p className="text-white/40 mt-1">{recruiters.length} total · {pending.length} pending approval</p>
        </div>

        <div className="flex gap-1 p-1 bg-white/5 rounded-xl w-fit">
          {['pending','all'].map(t=>(
            <button key={t} onClick={()=>setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab===t?'bg-brand-600 text-white':'text-white/40 hover:text-white'}`}>
              {t} {t==='pending'&&pending.length>0&&<span className="ml-1 bg-red-500 text-white text-xs px-1.5 rounded-full">{pending.length}</span>}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? [1,2,3].map(i=><div key={i} className="skeleton h-48 rounded-2xl"/>) :
           list.length === 0 ? <div className="col-span-3 text-center py-16 text-white/30">No companies here</div> :
           list.map(r => (
            <div key={r._id} className="card p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center text-purple-300 text-xl font-bold flex-shrink-0">
                  {r.logo ? <img src={r.logo} className="w-full h-full object-cover rounded-xl"/> : r.companyName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">{r.companyName}</h3>
                  <p className="text-white/40 text-xs">{r.industry}</p>
                </div>
                {r.isApproved ? <span className="badge bg-green-500/20 text-green-300 text-[10px]">✓ Approved</span> :
                  <span className="badge bg-amber-500/20 text-amber-300 text-[10px]">Pending</span>}
              </div>
              <div className="space-y-1.5 text-sm mb-4">
                <p className="text-white/40"><span className="text-white/20">Contact:</span> {r.name} · {r.designation||'—'}</p>
                <p className="text-white/40"><span className="text-white/20">Email:</span> {r.email}</p>
                {r.headquarters && <p className="text-white/40"><span className="text-white/20">HQ:</span> {r.headquarters}</p>}
              </div>
              <div className="flex gap-2">
                {r.website && <a href={r.website} target="_blank" rel="noreferrer" className="btn-secondary text-xs py-1.5 px-3"><Globe size={12}/>Website</a>}
                {!r.isApproved && (
                  <button onClick={()=>approve(r._id)} className="btn-success text-xs py-1.5 px-3 flex-1 justify-center">
                    <CheckCircle size={13}/>Approve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
