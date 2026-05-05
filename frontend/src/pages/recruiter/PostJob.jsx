import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const departments = ['CSE','ECE','EEE','ME','CE','IT','AIDS','AIML','Other'];

export default function PostJob() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [stageInput, setStageInput] = useState('');
  const [form, setForm] = useState({
    title:'', description:'', jobType:'Full-Time', location:'', ctc:'', stipend:'',
    deadline:'', joiningDate:'',
    stages:[],
    eligibility:{ minCGPA:0, departments:[], years:[], skills:[], tenthPercentage:0, twelfthPercentage:0 }
  });

  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const setElig = (k,v) => setForm(f=>({...f,eligibility:{...f.eligibility,[k]:v}}));

  const toggleDept = (d) => {
    const cur = form.eligibility.departments;
    setElig('departments', cur.includes(d) ? cur.filter(x=>x!==d) : [...cur,d]);
  };
  const toggleYear = (y) => {
    const cur = form.eligibility.years;
    setElig('years', cur.includes(y) ? cur.filter(x=>x!==y) : [...cur,y]);
  };

  const addSkill = () => { if(skillInput.trim()){setElig('skills',[...form.eligibility.skills,skillInput.trim()]);setSkillInput('');} };
  const addStage = () => { if(stageInput.trim()){set('stages',[...form.stages,stageInput.trim()]);setStageInput('');} };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/recruiters/jobs', form);
      toast.success('Job posted! Awaiting admin approval.');
      navigate('/recruiter/jobs');
    } catch(err) { toast.error(err.response?.data?.message||'Failed'); }
    setLoading(false);
  };

  return (
    <Layout>
      <div className="max-w-3xl animate-fade-in">
        <button onClick={()=>navigate(-1)} className="flex items-center gap-2 text-white/40 hover:text-white text-sm mb-6 transition-colors">
          <ArrowLeft size={16}/>Back
        </button>
        <h1 className="page-title mb-2">Post a New Job</h1>
        <p className="text-white/40 mb-8">Fill in job details — eligible students will be auto-matched</p>

        <form onSubmit={submit} className="space-y-6">
          {/* Basic */}
          <div className="card p-6 space-y-4">
            <h2 className="section-title text-base">Job Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><label className="label">Job Title *</label><input className="input-field" required placeholder="e.g. Software Engineer" value={form.title} onChange={e=>set('title',e.target.value)}/></div>
              <div><label className="label">Job Type *</label>
                <select className="input-field" value={form.jobType} onChange={e=>set('jobType',e.target.value)}>
                  {['Full-Time','Internship','PPO','Contract'].map(t=><option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div><label className="label">Location</label><input className="input-field" placeholder="Bangalore / Remote" value={form.location} onChange={e=>set('location',e.target.value)}/></div>
              <div><label className="label">CTC / Salary</label><input className="input-field" placeholder="12 LPA" value={form.ctc} onChange={e=>set('ctc',e.target.value)}/></div>
              <div><label className="label">Stipend (if internship)</label><input className="input-field" placeholder="50,000/month" value={form.stipend} onChange={e=>set('stipend',e.target.value)}/></div>
              <div><label className="label">Application Deadline *</label><input type="date" className="input-field" required value={form.deadline} onChange={e=>set('deadline',e.target.value)}/></div>
              <div><label className="label">Joining Date</label><input type="date" className="input-field" value={form.joiningDate} onChange={e=>set('joiningDate',e.target.value)}/></div>
              <div className="col-span-2"><label className="label">Job Description *</label><textarea className="input-field min-h-[120px] resize-none" required placeholder="Describe roles, responsibilities, perks..." value={form.description} onChange={e=>set('description',e.target.value)}/></div>
            </div>
          </div>

          {/* Eligibility */}
          <div className="card p-6 space-y-5">
            <h2 className="section-title text-base">Eligibility Criteria</h2>
            <div className="grid grid-cols-3 gap-4">
              <div><label className="label">Min CGPA</label><input type="number" step="0.1" min="0" max="10" className="input-field" value={form.eligibility.minCGPA} onChange={e=>setElig('minCGPA',e.target.value)}/></div>
              <div><label className="label">Min 10th %</label><input type="number" className="input-field" value={form.eligibility.tenthPercentage} onChange={e=>setElig('tenthPercentage',e.target.value)}/></div>
              <div><label className="label">Min 12th %</label><input type="number" className="input-field" value={form.eligibility.twelfthPercentage} onChange={e=>setElig('twelfthPercentage',e.target.value)}/></div>
            </div>

            <div>
              <label className="label">Eligible Departments (empty = all)</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {departments.map(d=>(
                  <button type="button" key={d} onClick={()=>toggleDept(d)}
                    className={`badge cursor-pointer transition-all ${form.eligibility.departments.includes(d)?'bg-brand-600/30 text-brand-300 border border-brand-500/40':'bg-white/5 text-white/40 border border-white/10 hover:border-white/20'}`}>{d}</button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Eligible Years (empty = all)</label>
              <div className="flex gap-2 mt-1">
                {[1,2,3,4].map(y=>(
                  <button type="button" key={y} onClick={()=>toggleYear(y)}
                    className={`badge cursor-pointer transition-all ${form.eligibility.years.includes(y)?'bg-brand-600/30 text-brand-300 border border-brand-500/40':'bg-white/5 text-white/40 border border-white/10'}`}>Year {y}</button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Required Skills</label>
              <div className="flex gap-2 mb-2">
                <input className="input-field" placeholder="e.g. React" value={skillInput} onChange={e=>setSkillInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&(e.preventDefault(),addSkill())}/>
                <button type="button" onClick={addSkill} className="btn-secondary px-4"><Plus size={16}/></button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.eligibility.skills.map(s=>(
                  <span key={s} className="badge bg-brand-600/20 text-brand-300 border border-brand-500/20 flex items-center gap-1">
                    {s}<button type="button" onClick={()=>setElig('skills',form.eligibility.skills.filter(x=>x!==s))}><Trash2 size={10}/></button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Interview Stages */}
          <div className="card p-6">
            <h2 className="section-title text-base mb-4">Interview Stages</h2>
            <div className="flex gap-2 mb-3">
              <input className="input-field" placeholder="e.g. Online Test, Technical Interview" value={stageInput} onChange={e=>setStageInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&(e.preventDefault(),addStage())}/>
              <button type="button" onClick={addStage} className="btn-secondary px-4"><Plus size={16}/></button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.stages.map((s,i)=>(
                <span key={i} className="badge bg-white/5 text-white/60 border border-white/10 flex items-center gap-1">
                  <span className="w-4 h-4 rounded-full bg-brand-600 text-white text-[10px] flex items-center justify-center font-bold">{i+1}</span>
                  {s}<button type="button" onClick={()=>set('stages',form.stages.filter((_,j)=>j!==i))}><Trash2 size={10}/></button>
                </span>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-4 text-base">
            {loading?<div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>:'Post Job'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
