import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import { Plus, Trash2, Edit3, X, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const blank = {
  companyName:'', industry:'', overview:'', ctcRange:'',
  process:[], topics:[], interviewQuestions:[], resources:[], tips:[], isPublished:true
};

export default function AdminPreparation() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [tipInput, setTipInput] = useState('');

  const load = async () => {
    const { data } = await API.get('/preparation');
    setGuides(data.data); setLoading(false);
  };
  useEffect(()=>{ load(); },[]);

  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const save = async () => {
    if (!form.companyName.trim()) return toast.error('Company name required');
    setSaving(true);
    try {
      if (editing) {
        await API.put(`/admin/preparation/${editing}`, form);
        toast.success('Guide updated!');
      } else {
        await API.post('/admin/preparation', form);
        toast.success('Guide created!');
      }
      setShowForm(false); setEditing(null); setForm(blank); load();
    } catch { toast.error('Failed'); }
    setSaving(false);
  };

  const del = async (id) => {
    if (!confirm('Delete this guide?')) return;
    try { await API.delete(`/admin/preparation/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  const edit = (g) => {
    setForm({ ...blank, ...g });
    setEditing(g._id);
    setShowForm(true);
  };

  const addTip = () => { if(tipInput.trim()){ set('tips',[...form.tips,tipInput.trim()]); setTipInput(''); } };

  const addProcess = () => set('process',[...form.process,{round:form.process.length+1,name:'',description:'',duration:''}]);
  const setProcess = (i,k,v) => { const p=[...form.process]; p[i]={...p[i],[k]:v}; set('process',p); };
  const removeProcess = (i) => set('process',form.process.filter((_,j)=>j!==i));

  const addQuestion = () => set('interviewQuestions',[...form.interviewQuestions,{category:'',question:'',answer:''}]);
  const setQ = (i,k,v) => { const q=[...form.interviewQuestions]; q[i]={...q[i],[k]:v}; set('interviewQuestions',q); };
  const removeQ = (i) => set('interviewQuestions',form.interviewQuestions.filter((_,j)=>j!==i));

  const addResource = () => set('resources',[...form.resources,{title:'',url:'',type:'article'}]);
  const setRes = (i,k,v) => { const r=[...form.resources]; r[i]={...r[i],[k]:v}; set('resources',r); };
  const removeRes = (i) => set('resources',form.resources.filter((_,j)=>j!==i));

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div><h1 className="page-title">Preparation Guides</h1><p className="text-white/40 mt-1">{guides.length} guides published</p></div>
          <button onClick={()=>{setShowForm(true);setEditing(null);setForm(blank);}} className="btn-primary"><Plus size={16}/>Add Guide</button>
        </div>

        {/* Guide list */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? [1,2,3].map(i=><div key={i} className="skeleton h-36 rounded-2xl"/>) :
           guides.map(g => (
            <div key={g._id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-white">{g.companyName}</h3>
                  <p className="text-white/40 text-xs">{g.industry} {g.ctcRange&&`· ${g.ctcRange}`}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={()=>edit(g)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-colors"><Edit3 size={13}/></button>
                  <button onClick={()=>del(g._id)} className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"><Trash2 size={13}/></button>
                </div>
              </div>
              <p className="text-white/40 text-sm line-clamp-2">{g.overview||'No overview'}</p>
              <div className="flex gap-2 mt-3">
                <span className="badge bg-white/5 text-white/30 text-[10px]">{g.process?.length||0} rounds</span>
                <span className="badge bg-white/5 text-white/30 text-[10px]">{g.interviewQuestions?.length||0} questions</span>
              </div>
            </div>
          ))}
          {!loading && guides.length===0 && <div className="col-span-3 text-center py-16 text-white/30 text-sm">No guides yet. Click "Add Guide" to create one.</div>}
        </div>

        {/* Form modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/70 overflow-y-auto">
            <div className="w-full max-w-2xl bg-surface-900 border border-white/10 rounded-2xl p-6 my-8 space-y-5 animate-scale-in">
              <div className="flex items-center justify-between">
                <h2 className="section-title">{editing?'Edit':'Create'} Preparation Guide</h2>
                <button onClick={()=>{setShowForm(false);setEditing(null);}} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white"><X size={16}/></button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="label">Company Name *</label><input className="input-field" placeholder="Google" value={form.companyName} onChange={e=>set('companyName',e.target.value)}/></div>
                <div><label className="label">Industry</label><input className="input-field" placeholder="IT" value={form.industry||''} onChange={e=>set('industry',e.target.value)}/></div>
                <div><label className="label">CTC Range</label><input className="input-field" placeholder="25-40 LPA" value={form.ctcRange||''} onChange={e=>set('ctcRange',e.target.value)}/></div>
                <div className="col-span-2"><label className="label">Overview</label><textarea className="input-field min-h-[80px] resize-none" placeholder="Company overview..." value={form.overview||''} onChange={e=>set('overview',e.target.value)}/></div>
              </div>

              {/* Process rounds */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label mb-0">Interview Rounds</label>
                  <button onClick={addProcess} className="text-brand-400 text-xs flex items-center gap-1 hover:text-brand-300"><Plus size={12}/>Add Round</button>
                </div>
                <div className="space-y-2">
                  {form.process.map((p,i)=>(
                    <div key={i} className="flex gap-2 items-center">
                      <input className="input-field py-2 text-sm w-24" placeholder="Name" value={p.name} onChange={e=>setProcess(i,'name',e.target.value)}/>
                      <input className="input-field py-2 text-sm flex-1" placeholder="Description" value={p.description} onChange={e=>setProcess(i,'description',e.target.value)}/>
                      <button onClick={()=>removeProcess(i)} className="text-red-400 hover:text-red-300"><X size={14}/></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interview Questions */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label mb-0">Interview Questions</label>
                  <button onClick={addQuestion} className="text-brand-400 text-xs flex items-center gap-1 hover:text-brand-300"><Plus size={12}/>Add Q&A</button>
                </div>
                <div className="space-y-2">
                  {form.interviewQuestions.map((q,i)=>(
                    <div key={i} className="space-y-1.5 p-3 rounded-xl bg-white/3 border border-white/5">
                      <div className="flex gap-2">
                        <input className="input-field py-1.5 text-sm w-28" placeholder="Category" value={q.category} onChange={e=>setQ(i,'category',e.target.value)}/>
                        <input className="input-field py-1.5 text-sm flex-1" placeholder="Question" value={q.question} onChange={e=>setQ(i,'question',e.target.value)}/>
                        <button onClick={()=>removeQ(i)} className="text-red-400"><X size={14}/></button>
                      </div>
                      <input className="input-field py-1.5 text-sm" placeholder="Answer hint..." value={q.answer} onChange={e=>setQ(i,'answer',e.target.value)}/>
                    </div>
                  ))}
                </div>
              </div>

              {/* Resources */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label mb-0">Resources</label>
                  <button onClick={addResource} className="text-brand-400 text-xs flex items-center gap-1"><Plus size={12}/>Add Resource</button>
                </div>
                <div className="space-y-2">
                  {form.resources.map((r,i)=>(
                    <div key={i} className="flex gap-2 items-center">
                      <input className="input-field py-1.5 text-sm" placeholder="Title" value={r.title} onChange={e=>setRes(i,'title',e.target.value)}/>
                      <input className="input-field py-1.5 text-sm" placeholder="URL" value={r.url} onChange={e=>setRes(i,'url',e.target.value)}/>
                      <select className="input-field py-1.5 text-sm w-24" value={r.type} onChange={e=>setRes(i,'type',e.target.value)}>
                        {['article','video','book','practice'].map(t=><option key={t} value={t}>{t}</option>)}
                      </select>
                      <button onClick={()=>removeRes(i)} className="text-red-400"><X size={14}/></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips */}
              <div>
                <label className="label">Tips</label>
                <div className="flex gap-2 mb-2">
                  <input className="input-field text-sm" placeholder="Add a tip..." value={tipInput} onChange={e=>setTipInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTip()}/>
                  <button onClick={addTip} className="btn-secondary px-3"><Plus size={15}/></button>
                </div>
                <div className="space-y-1">
                  {form.tips.map((t,i)=>(
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-white/3 text-sm text-white/60">
                      <span>· {t}</span>
                      <button onClick={()=>set('tips',form.tips.filter((_,j)=>j!==i))} className="text-red-400 hover:text-red-300"><X size={12}/></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2 border-t border-white/5">
                <button onClick={()=>{setShowForm(false);setEditing(null);}} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button onClick={save} disabled={saving} className="btn-primary flex-1 justify-center">
                  <Save size={16}/>{saving?'Saving...':'Save Guide'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
