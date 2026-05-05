import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import StatusBadge from '../../components/common/StatusBadge';
import { ArrowLeft, FileText, Github, Linkedin, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

const statuses = ['applied','shortlisted','interview','selected','rejected'];

export default function JobApplicants() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState({ applications: [], job: null });
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [noteMap, setNoteMap] = useState({});
  const [dateMap, setDateMap] = useState({});

  useEffect(() => {
    API.get(`/recruiters/jobs/${id}/applicants`)
      .then(res => setData({ applications: res.data.data, job: res.data.job }))
      .catch(() => { toast.error('Not found'); navigate('/recruiter/jobs'); })
      .finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (appId, status) => {
    setUpdating(appId);
    try {
      await API.put(`/recruiters/applications/${appId}/status`, {
        status, note: noteMap[appId] || '', interviewDate: dateMap[appId] || undefined,
      });
      setData(prev => ({ ...prev, applications: prev.applications.map(a => a._id===appId?{...a,status}:a) }));
      toast.success(`Status updated: ${status}`);
    } catch { toast.error('Failed'); }
    setUpdating(null);
  };

  const bgColor = { applied:'bg-blue-500/10',shortlisted:'bg-yellow-500/10',interview:'bg-purple-500/10',selected:'bg-green-500/10',rejected:'bg-red-500/10' };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <button onClick={()=>navigate(-1)} className="flex items-center gap-2 text-white/40 hover:text-white text-sm transition-colors">
          <ArrowLeft size={16}/>Back to Jobs
        </button>

        {data.job && (
          <div>
            <h1 className="page-title">{data.job.title}</h1>
            <p className="text-white/40 mt-1">{data.applications.length} application{data.applications.length!==1?'s':''}</p>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">{[1,2,3].map(i=><div key={i} className="skeleton h-20 rounded-2xl"/>)}</div>
        ) : data.applications.length === 0 ? (
          <div className="text-center py-20 card"><p className="text-white/30">No applications yet</p></div>
        ) : (
          <div className="space-y-3">
            {data.applications.map(app => (
              <div key={app._id} className={`card overflow-hidden transition-colors border ${expanded===app._id?'border-white/10':'border-white/5'}`}>
                <div className="flex items-center gap-4 p-5 cursor-pointer hover:bg-white/3 transition-colors"
                     onClick={()=>setExpanded(expanded===app._id?null:app._id)}>
                  <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center text-brand-400 font-bold flex-shrink-0">
                    {app.student?.name?.[0]||'?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white">{app.student?.name}</p>
                    <p className="text-white/40 text-sm">{app.student?.department} · Year {app.student?.year} · CGPA {app.student?.cgpa}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={app.status}/>
                    <ChevronDown size={16} className={`text-white/30 transition-transform ${expanded===app._id?'rotate-180':''}`}/>
                  </div>
                </div>

                {expanded===app._id && (
                  <div className="border-t border-white/5 p-5 bg-white/2 animate-fade-in space-y-5">
                    {/* Student info */}
                    <div className="grid md:grid-cols-3 gap-4 text-sm">
                      <div><p className="text-white/30 text-xs mb-1">Email</p><p className="text-white">{app.student?.email}</p></div>
                      <div><p className="text-white/30 text-xs mb-1">Phone</p><p className="text-white">{app.student?.phone||'—'}</p></div>
                      <div><p className="text-white/30 text-xs mb-1">Roll No</p><p className="text-white">{app.student?.rollNumber||'—'}</p></div>
                    </div>

                    {/* Skills */}
                    {app.student?.skills?.length > 0 && (
                      <div><p className="text-white/30 text-xs mb-2">Skills</p>
                        <div className="flex flex-wrap gap-1.5">
                          {app.student.skills.map(s=><span key={s} className="badge bg-white/5 text-white/50 text-[10px]">{s}</span>)}
                        </div>
                      </div>
                    )}

                    {/* Links */}
                    <div className="flex gap-3">
                      {app.student?.github && <a href={app.student.github} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-white/50 hover:text-white text-sm"><Github size={14}/>GitHub</a>}
                      {app.student?.linkedin && <a href={app.student.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-white/50 hover:text-white text-sm"><Linkedin size={14}/>LinkedIn</a>}
                      {app.resumeSnapshot && <a href={app.resumeSnapshot} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-brand-400 hover:text-brand-300 text-sm"><FileText size={14}/>Resume</a>}
                    </div>

                    {/* Status update */}
                    <div className="p-4 rounded-xl bg-white/3 border border-white/5 space-y-3">
                      <p className="text-white/50 text-sm font-semibold">Update Status</p>
                      <div className="flex flex-wrap gap-2">
                        {statuses.map(s => (
                          <button key={s} onClick={()=>updateStatus(app._id,s)} disabled={updating===app._id||app.status===s}
                            className={`badge cursor-pointer transition-all capitalize text-xs py-1.5 px-3 ${app.status===s?bgColor[s]+' opacity-50 cursor-default':'bg-white/5 text-white/50 border border-white/10 hover:border-white/20'}`}>
                            {updating===app._id?'...':s}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="label text-xs">Interview Date</label>
                          <input type="datetime-local" className="input-field text-sm py-2"
                            value={dateMap[app._id]||''} onChange={e=>setDateMap(m=>({...m,[app._id]:e.target.value}))}/>
                        </div>
                        <div>
                          <label className="label text-xs">Note to Student</label>
                          <input className="input-field text-sm py-2" placeholder="Optional note..."
                            value={noteMap[app._id]||''} onChange={e=>setNoteMap(m=>({...m,[app._id]:e.target.value}))}/>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
