import React, { useState } from 'react';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { Building2, Save, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

const industries = ['IT','Finance','Consulting','Manufacturing','Healthcare','E-Commerce','Startup','PSU','Other'];

export default function RecruiterProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState(user || {});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await API.put('/recruiters/profile', form);
      updateUser(data.data);
      toast.success('Profile updated!');
    } catch (err) { toast.error('Update failed'); }
    setSaving(false);
  };

  const uploadLogo = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const fd = new FormData(); fd.append('logo', file);
    setUploading(true);
    try {
      const { data } = await API.post('/recruiters/logo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(data.data); toast.success('Logo uploaded!');
    } catch { toast.error('Upload failed'); }
    setUploading(false);
  };

  return (
    <Layout>
      <div className="space-y-6 max-w-2xl animate-fade-in">
        <div className="flex items-center justify-between">
          <div><h1 className="page-title">Company Profile</h1><p className="text-white/40 mt-1">Update your company information</p></div>
          <button onClick={save} disabled={saving} className="btn-primary"><Save size={16}/>{saving?'Saving...':'Save'}</button>
        </div>

        {/* Logo */}
        <div className="card p-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-purple-600/20 flex items-center justify-center text-purple-300 text-3xl font-bold border border-white/5">
              {form.logo ? <img src={form.logo} alt="logo" className="w-full h-full rounded-2xl object-cover"/> : (form.companyName?.[0]||'?')}
            </div>
            <div>
              <label className="btn-secondary cursor-pointer text-sm py-2">
                <Upload size={14}/>{uploading?'Uploading...':'Upload Logo'}
                <input type="file" accept="image/*" className="hidden" onChange={uploadLogo} disabled={uploading}/>
              </label>
              <p className="text-white/20 text-xs mt-2">PNG, JPG, WebP · max 2MB</p>
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="section-title text-base flex items-center gap-2"><Building2 size={16} className="text-purple-400"/>Company Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="label">Company Name</label><input className="input-field" value={form.companyName||''} onChange={set('companyName')}/></div>
            <div><label className="label">Industry</label>
              <select className="input-field" value={form.industry||''} onChange={set('industry')}>
                <option value="">Select...</option>
                {industries.map(i=><option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div><label className="label">Company Size</label><input className="input-field" placeholder="e.g. 500-1000" value={form.companySize||''} onChange={set('companySize')}/></div>
            <div className="col-span-2"><label className="label">Website</label><input className="input-field" placeholder="https://company.com" value={form.website||''} onChange={set('website')}/></div>
            <div><label className="label">Headquarters</label><input className="input-field" placeholder="Bangalore, India" value={form.headquarters||''} onChange={set('headquarters')}/></div>
            <div><label className="label">Founded Year</label><input type="number" className="input-field" placeholder="2010" value={form.foundedYear||''} onChange={set('foundedYear')}/></div>
            <div className="col-span-2"><label className="label">Company Description</label><textarea className="input-field min-h-[100px] resize-none" placeholder="Brief description..." value={form.companyDescription||''} onChange={set('companyDescription')}/></div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="section-title text-base">Contact Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Your Name</label><input className="input-field" value={form.name||''} onChange={set('name')}/></div>
            <div><label className="label">Designation</label><input className="input-field" value={form.designation||''} onChange={set('designation')}/></div>
            <div><label className="label">Phone</label><input className="input-field" value={form.phone||''} onChange={set('phone')}/></div>
            <div><label className="label">Email</label><input className="input-field" value={form.email||''} disabled/></div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
