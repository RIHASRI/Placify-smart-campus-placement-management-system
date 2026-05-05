import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap, Building2, Shield, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const roles = [
  { id: 'student', label: 'Student', icon: GraduationCap, color: 'brand' },
  { id: 'recruiter', label: 'Recruiter', icon: Building2, color: 'purple' },
  { id: 'admin', label: 'Admin', icon: Shield, color: 'amber' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '', role: 'student' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password, form.role);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(`/${data.role}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-600/8 rounded-full blur-[100px]" />

      <div className="relative w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 text-white/40 hover:text-white mb-8 transition-colors text-sm">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="card p-8 animate-scale-in">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center">
              <GraduationCap size={22} className="text-white" />
            </div>
            <span className="font-display text-2xl font-bold gradient-text">Placify</span>
          </div>

          <h1 className="text-2xl font-bold text-white mb-1">Welcome back</h1>
          <p className="text-white/40 mb-8 text-sm">Sign in to your account</p>

          {/* Role selector */}
          <div className="flex gap-2 p-1.5 bg-white/5 rounded-xl mb-6">
            {roles.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button"
                onClick={() => setForm(f => ({ ...f, role: id }))}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all
                  ${form.role === id ? 'bg-brand-600 text-white shadow-lg' : 'text-white/40 hover:text-white'}`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <input type="email" className="input-field" placeholder="you@example.com"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input-field pr-12"
                  placeholder="••••••••" value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 mt-2">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/5 text-center text-sm text-white/30">
            Don't have an account?{' '}
            <Link to="/register/student" className="text-brand-400 hover:text-brand-300 font-medium">Register as Student</Link>
            {' '}or{' '}
            <Link to="/register/recruiter" className="text-purple-400 hover:text-purple-300 font-medium">Recruiter</Link>
          </div>

          {/* Demo credentials */}
          <div className="mt-4 p-3 rounded-xl bg-white/3 border border-white/5 text-xs text-white/30 space-y-1">
            <p className="font-semibold text-white/40 mb-1">Demo Admin</p>
            <p>Email: admin@placify.com</p>
            <p>Password: admin123</p>
            <p className="text-white/20 mt-1">Run POST /api/auth/seed-admin first</p>
          </div>
        </div>
      </div>
    </div>
  );
}
