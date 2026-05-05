import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { User, Upload, Plus, Trash2, Save, Github, Linkedin, Globe, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const departments = ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIDS', 'AIML', 'Other'];

export default function StudentProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState(user || {});
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setNested = (parent, k, v) => setForm(f => ({ ...f, [parent]: { ...(f[parent] || {}), [k]: v } }));

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await API.put('/students/profile', form);
      updateUser(data.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
    setSaving(false);
  };

  const uploadResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('resume', file);
    setUploading(true);
    try {
      const { data } = await API.post('/students/resume', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(data.data);
      toast.success('Resume uploaded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
    setUploading(false);
  };

  const addSkill = () => {
    if (skillInput.trim() && !(form.skills || []).includes(skillInput.trim())) {
      set('skills', [...(form.skills || []), skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (s) => set('skills', (form.skills || []).filter(x => x !== s));

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">My Profile</h1>
            <p className="text-white/40 mt-1">Keep your profile updated to get better job matches</p>
          </div>
          <button onClick={save} disabled={saving} className="btn-primary">
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Approval status */}
        {!user?.isApproved && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
            ⏳ Account pending admin approval
          </div>
        )}

        {/* Basic Info */}
        <div className="card p-6">
          <h2 className="section-title text-base mb-4 flex items-center gap-2"><User size={16} className="text-brand-400" />Basic Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Full Name</label><input className="input-field" value={form.name || ''} onChange={e => set('name', e.target.value)} /></div>
            <div><label className="label">Email</label><input className="input-field" value={form.email || ''} disabled /></div>
            <div><label className="label">Phone</label><input className="input-field" placeholder="+91 98765 43210" value={form.phone || ''} onChange={e => set('phone', e.target.value)} /></div>
            <div><label className="label">Roll Number</label><input className="input-field" value={form.rollNumber || ''} onChange={e => set('rollNumber', e.target.value)} /></div>
            <div><label className="label">Department</label>
              <select className="input-field" value={form.department || ''} onChange={e => set('department', e.target.value)}>
                <option value="">Select...</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div><label className="label">Year</label>
              <select className="input-field" value={form.year || ''} onChange={e => set('year', e.target.value)}>
                <option value="">Select...</option>
                {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div><label className="label">CGPA (out of 10)</label><input type="number" step="0.01" min="0" max="10" className="input-field" value={form.cgpa || ''} onChange={e => set('cgpa', e.target.value)} /></div>
          </div>
        </div>

        {/* Academic */}
        <div className="card p-6">
          <h2 className="section-title text-base mb-4">Academic Details</h2>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">10th Grade</p>
              <div className="space-y-2">
                <div><label className="label">Percentage</label><input type="number" className="input-field" placeholder="85.5" value={form.tenth?.percentage || ''} onChange={e => setNested('tenth', 'percentage', e.target.value)} /></div>
                <div><label className="label">Board</label><input className="input-field" placeholder="CBSE / State Board" value={form.tenth?.board || ''} onChange={e => setNested('tenth', 'board', e.target.value)} /></div>
              </div>
            </div>
            <div>
              <p className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">12th Grade</p>
              <div className="space-y-2">
                <div><label className="label">Percentage</label><input type="number" className="input-field" placeholder="88.0" value={form.twelfth?.percentage || ''} onChange={e => setNested('twelfth', 'percentage', e.target.value)} /></div>
                <div><label className="label">Board</label><input className="input-field" placeholder="CBSE / State Board" value={form.twelfth?.board || ''} onChange={e => setNested('twelfth', 'board', e.target.value)} /></div>
              </div>
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="card p-6">
          <h2 className="section-title text-base mb-4">Skills</h2>
          <div className="flex gap-2 mb-3">
            <input className="input-field" placeholder="Add a skill (e.g. React, Python)" value={skillInput}
              onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSkill()} />
            <button onClick={addSkill} className="btn-primary flex-shrink-0 px-4">
              <Plus size={16} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {(form.skills || []).map(s => (
              <span key={s} className="flex items-center gap-1.5 badge bg-brand-600/20 text-brand-300 border border-brand-500/20">
                {s}
                <button onClick={() => removeSkill(s)} className="hover:text-red-400 transition-colors"><Trash2 size={10} /></button>
              </span>
            ))}
          </div>
        </div>

        {/* Links */}
        <div className="card p-6">
          <h2 className="section-title text-base mb-4">Links</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Github size={18} className="text-white/40 flex-shrink-0" />
              <input className="input-field" placeholder="https://github.com/username" value={form.github || ''} onChange={e => set('github', e.target.value)} />
            </div>
            <div className="flex items-center gap-3">
              <Linkedin size={18} className="text-white/40 flex-shrink-0" />
              <input className="input-field" placeholder="https://linkedin.com/in/username" value={form.linkedin || ''} onChange={e => set('linkedin', e.target.value)} />
            </div>
            <div className="flex items-center gap-3">
              <Globe size={18} className="text-white/40 flex-shrink-0" />
              <input className="input-field" placeholder="https://portfolio.com" value={form.portfolio || ''} onChange={e => set('portfolio', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Resume */}
        <div className="card p-6">
          <h2 className="section-title text-base mb-4 flex items-center gap-2"><FileText size={16} className="text-brand-400" />Resume</h2>
          <div className="flex items-center gap-4">
            <label className="btn-secondary cursor-pointer">
              <Upload size={16} />
              {uploading ? 'Uploading...' : 'Upload PDF'}
              <input type="file" accept=".pdf" className="hidden" onChange={uploadResume} disabled={uploading} />
            </label>
            {form.resume && (
              <div className="flex items-center gap-2 text-accent-400 text-sm">
                <FileText size={14} />
                <a href={form.resume} target="_blank" rel="noreferrer" className="hover:underline">
                  {form.resumeOriginalName || 'View Resume'}
                </a>
              </div>
            )}
          </div>
          <p className="text-white/25 text-xs mt-2">PDF only, max 5MB</p>
        </div>
      </div>
    </Layout>
  );
}
