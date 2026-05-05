import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Eye, EyeOff } from 'lucide-react';
import API from '../../utils/api';
import toast from 'react-hot-toast';

const industries = ['IT', 'Finance', 'Consulting', 'Manufacturing', 'Healthcare', 'E-Commerce', 'Startup', 'PSU', 'Other'];

export default function RegisterRecruiterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', companyName: '', industry: '', website: '', designation: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post('/auth/register/recruiter', form);
      localStorage.setItem('placify_token', data.token);
      localStorage.setItem('placify_user', JSON.stringify(data.user));
      localStorage.setItem('placify_role', 'recruiter');
      toast.success('Company registered! Awaiting admin approval.');
      navigate('/recruiter');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-600/8 rounded-full blur-[100px]" />

      <div className="relative w-full max-w-lg">
        <Link to="/" className="flex items-center gap-2 text-white/40 hover:text-white mb-8 transition-colors text-sm">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="card p-8 animate-scale-in">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
              <Building2 size={22} className="text-white" />
            </div>
            <div>
              <span className="font-display text-xl font-bold text-white">Placify</span>
              <p className="text-xs text-white/30">Recruiter Registration</p>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-white mb-1">Register Your Company</h1>
          <p className="text-white/40 mb-8 text-sm">Post jobs and hire top campus talent</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Your Name</label>
                <input className="input-field" placeholder="Jane Smith" value={form.name} onChange={set('name')} required />
              </div>
              <div>
                <label className="label">Designation</label>
                <input className="input-field" placeholder="HR Manager" value={form.designation} onChange={set('designation')} />
              </div>
              <div className="col-span-2">
                <label className="label">Email Address</label>
                <input type="email" className="input-field" placeholder="hr@company.com" value={form.email} onChange={set('email')} required />
              </div>
              <div className="col-span-2">
                <label className="label">Company Name</label>
                <input className="input-field" placeholder="Acme Corporation" value={form.companyName} onChange={set('companyName')} required />
              </div>
              <div>
                <label className="label">Industry</label>
                <select className="input-field" value={form.industry} onChange={set('industry')} required>
                  <option value="">Select...</option>
                  {industries.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Website</label>
                <input className="input-field" placeholder="https://company.com" value={form.website} onChange={set('website')} />
              </div>
              <div className="col-span-2">
                <label className="label">Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} className="input-field pr-12" placeholder="••••••••"
                    value={form.password} onChange={set('password')} minLength={6} required />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl font-semibold text-white bg-purple-600 hover:bg-purple-500 transition-colors flex items-center justify-center gap-2 mt-2">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Register Company'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-white/30">
            Already have an account? <Link to="/login" className="text-purple-400 hover:text-purple-300 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
