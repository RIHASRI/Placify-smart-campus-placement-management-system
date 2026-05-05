import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import { Search, CheckCircle, XCircle, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all');

  const load = async () => {
    const [all, pend] = await Promise.all([
      API.get('/admin/students'), API.get('/admin/pending/students')
    ]);
    setStudents(all.data.data); setPending(pend.data.data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const approve = async (id) => {
    try {
      await API.put(`/admin/approve/student/${id}`);
      toast.success('Student approved!'); load();
    } catch { toast.error('Failed'); }
  };

  const reject = async (id) => {
    if (!confirm('Reject this student?')) return;
    try {
      await API.put(`/admin/reject/student/${id}`);
      toast.success('Student rejected'); load();
    } catch { toast.error('Failed'); }
  };

  const list = tab === 'pending' ? pending : students.filter(s =>
    !search || s.name?.toLowerCase().includes(search.toLowerCase()) || s.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Students</h1>
            <p className="text-white/40 mt-1">{students.length} total · {pending.length} pending</p>
          </div>
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="flex gap-1 p-1 bg-white/5 rounded-xl">
            {['all','pending'].map(t => (
              <button key={t} onClick={()=>setTab(t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab===t?'bg-brand-600 text-white':'text-white/40 hover:text-white'}`}>
                {t} {t==='pending'&&pending.length>0&&<span className="ml-1 bg-red-500 text-white text-xs px-1.5 rounded-full">{pending.length}</span>}
              </button>
            ))}
          </div>
          {tab==='all' && (
            <div className="relative flex-1 min-w-48">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"/>
              <input className="input-field pl-9 py-2.5 text-sm" placeholder="Search students..."
                value={search} onChange={e=>setSearch(e.target.value)}/>
            </div>
          )}
        </div>

        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-white/5">
              <tr>
                {['Name','Roll No','Dept','Year','CGPA','Status','Resume','Actions'].map(h=>(
                  <th key={h} className="table-header text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-8 text-white/30 text-sm">Loading...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-8 text-white/30 text-sm">No students found</td></tr>
              ) : list.map(s => (
                <tr key={s._id} className="hover:bg-white/2 transition-colors">
                  <td className="table-cell">
                    <div>
                      <p className="font-medium text-white">{s.name}</p>
                      <p className="text-white/30 text-xs">{s.email}</p>
                    </div>
                  </td>
                  <td className="table-cell text-white/50">{s.rollNumber||'—'}</td>
                  <td className="table-cell"><span className="badge bg-brand-500/15 text-brand-300 text-[10px]">{s.department||'—'}</span></td>
                  <td className="table-cell text-white/50">Yr {s.year||'—'}</td>
                  <td className="table-cell">
                    <span className={`font-mono font-bold ${s.cgpa>=8?'text-green-400':s.cgpa>=6?'text-yellow-400':'text-red-400'}`}>{s.cgpa||'—'}</span>
                  </td>
                  <td className="table-cell">
                    {s.isApproved ? (
                      <span className="badge bg-green-500/20 text-green-300 text-[10px]">✓ Approved</span>
                    ) : (
                      <span className="badge bg-amber-500/20 text-amber-300 text-[10px]">Pending</span>
                    )}
                    {s.placementStatus==='placed' && <span className="badge bg-brand-500/20 text-brand-300 text-[10px] ml-1">Placed</span>}
                  </td>
                  <td className="table-cell">
                    {s.resume ? <a href={s.resume} target="_blank" rel="noreferrer" className="text-brand-400 hover:text-brand-300"><FileText size={16}/></a> : <span className="text-white/20">—</span>}
                  </td>
                  <td className="table-cell">
                    {!s.isApproved && (
                      <div className="flex gap-2">
                        <button onClick={()=>approve(s._id)} className="p-1.5 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors"><CheckCircle size={14}/></button>
                        <button onClick={()=>reject(s._id)} className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"><XCircle size={14}/></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
