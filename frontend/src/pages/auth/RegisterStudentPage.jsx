import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, GraduationCap, Eye, EyeOff } from 'lucide-react';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const departments = ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIDS', 'AIML', 'Other'];

export default function RegisterStudentPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '', year: '', cgpa: '', rollNumber: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post('/auth/register/student', form);
      localStorage.setItem('placify_token', data.token);
      localStorage.setItem('placify_user', JSON.stringify(data.user));
      localStorage.setItem('placify_role', 'student');
      toast.success('Registered! Awaiting admin approval.');
      navigate('/student');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-600/8 rounded-full blur-[100px]" />

      <div className="relative w-full max-w-lg">
        <Link to="/" className="flex items-center gap-2 text-white/40 hover:text-white mb-8 transition-colors text-sm">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="card p-8 animate-scale-in">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center">
              <GraduationCap size={22} className="text-white" />
            </div>
            <div>
              <span className="font-display text-xl font-bold gradient-text">Placify</span>
              <p className="text-xs text-white/30">Student Registration</p>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-white mb-1">Create Student Account</h1>
          <p className="text-white/40 mb-8 text-sm">Join the placement portal</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Full Name</label>
                <input className="input-field" placeholder="John Doe" value={form.name} onChange={set('name')} required />
              </div>
              <div className="col-span-2">
                <label className="label">Email Address</label>
                <input type="email" className="input-field" placeholder="your@college.edu" value={form.email} onChange={set('email')} required />
              </div>
              <div className="col-span-2">
                <label className="label">Roll Number</label>
                <input className="input-field" placeholder="20CS001" value={form.rollNumber} onChange={set('rollNumber')} />
              </div>
              <div>
                <label className="label">Department</label>
                <select className="input-field" value={form.department} onChange={set('department')} required>
                  <option value="">Select...</option>
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Year</label>
                <select className="input-field" value={form.year} onChange={set('year')} required>
                  <option value="">Select...</option>
                  {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="label">CGPA</label>
                <input type="number" step="0.01" min="0" max="10" className="input-field" placeholder="8.5" value={form.cgpa} onChange={set('cgpa')} required />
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

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 mt-2">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-white/30">
            Already have an account? <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">Sign in</Link>
          </p>
          <p className="mt-2 text-center text-sm text-white/30">
            Recruiting? <Link to="/register/recruiter" className="text-purple-400 hover:text-purple-300 font-medium">Register as Recruiter</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
