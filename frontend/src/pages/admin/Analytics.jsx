import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#4c6ef5','#20c997','#f59f00','#fa5252','#cc5de8','#74c0fc','#63e6be','#ffa94d'];
const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const customTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-900 border border-white/10 rounded-xl p-3 shadow-xl">
      <p className="text-white/60 text-xs mb-1">{label}</p>
      {payload.map((p,i) => <p key={i} className="text-white font-semibold text-sm">{p.name}: {p.value}</p>)}
    </div>
  );
};

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/analytics').then(res => setData(res.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout><div className="grid grid-cols-2 gap-4">{[1,2,3,4].map(i=><div key={i} className="skeleton h-64 rounded-2xl"/>)}</div></Layout>;
  if (!data) return <Layout><p className="text-white/40">No data</p></Layout>;

  const { overview: ov, deptStats, companyHires, monthlyTrend, statusBreakdown } = data;

  const deptChartData = deptStats.map(d => ({ dept: d._id, total: d.total, placed: d.placed }));
  const pieData = statusBreakdown.map(s => ({ name: s._id, value: s.count }));
  const trendData = monthlyTrend.map(m => ({ month: MONTH_NAMES[m._id.month-1], applications: m.count }));
  const companyData = companyHires.map(c => ({ company: c.companyName?.slice(0,12)||'?', hires: c.count }));

  const StatCard = ({ label, value, sub, color='brand' }) => (
    <div className="stat-card">
      <div className={`w-2 self-stretch rounded-full bg-${color}-500 flex-shrink-0`}/>
      <div><p className="text-3xl font-bold font-display text-white">{value}</p><p className="text-white/40 text-xs mt-0.5">{label}</p>{sub&&<p className="text-white/25 text-xs mt-0.5">{sub}</p>}</div>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        <div><h1 className="page-title">Analytics</h1><p className="text-white/40 mt-1">Placement statistics & insights</p></div>

        {/* Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard label="Total Students" value={ov.totalStudents} color="brand"/>
          <StatCard label="Companies" value={ov.totalRecruiters} color="purple"/>
          <StatCard label="Active Jobs" value={ov.totalJobs} color="blue"/>
          <StatCard label="Total Applications" value={ov.totalApplications} color="yellow"/>
          <StatCard label="Students Placed" value={ov.placedStudents} color="green"/>
          <StatCard label="Placement Rate" value={`${ov.placementPercentage}%`} sub={`${ov.placedStudents} of ${ov.totalStudents}`} color="accent"/>
        </div>

        {/* Charts row 1 */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Department wise */}
          <div className="card p-6">
            <h2 className="section-title text-base mb-6">Department-wise Placement</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={deptChartData} margin={{ top:0,right:0,left:-10,bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
                <XAxis dataKey="dept" tick={{ fill:'rgba(255,255,255,0.4)', fontSize:11 }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fill:'rgba(255,255,255,0.4)', fontSize:11 }} axisLine={false} tickLine={false}/>
                <Tooltip content={customTooltip}/>
                <Legend wrapperStyle={{ color:'rgba(255,255,255,0.4)', fontSize:12 }}/>
                <Bar dataKey="total" name="Total" fill="rgba(76,110,245,0.5)" radius={[4,4,0,0]}/>
                <Bar dataKey="placed" name="Placed" fill="#4c6ef5" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Application Status */}
          <div className="card p-6">
            <h2 className="section-title text-base mb-6">Application Status Breakdown</h2>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                  dataKey="value" nameKey="name" paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
                <Tooltip content={customTooltip}/>
                <Legend wrapperStyle={{ color:'rgba(255,255,255,0.5)', fontSize:12 }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts row 2 */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Monthly trend */}
          <div className="card p-6">
            <h2 className="section-title text-base mb-6">Application Trend (Last 6 months)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trendData} margin={{ top:0,right:0,left:-10,bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
                <XAxis dataKey="month" tick={{ fill:'rgba(255,255,255,0.4)', fontSize:11 }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fill:'rgba(255,255,255,0.4)', fontSize:11 }} axisLine={false} tickLine={false}/>
                <Tooltip content={customTooltip}/>
                <Line type="monotone" dataKey="applications" stroke="#4c6ef5" strokeWidth={2} dot={{ fill:'#4c6ef5', r:4 }} activeDot={{ r:6 }}/>
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Company hires */}
          <div className="card p-6">
            <h2 className="section-title text-base mb-6">Top Hiring Companies</h2>
            {companyData.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-white/20 text-sm">No offers made yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={companyData} layout="vertical" margin={{ top:0,right:0,left:10,bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false}/>
                  <XAxis type="number" tick={{ fill:'rgba(255,255,255,0.4)', fontSize:11 }} axisLine={false} tickLine={false}/>
                  <YAxis type="category" dataKey="company" tick={{ fill:'rgba(255,255,255,0.4)', fontSize:11 }} axisLine={false} tickLine={false} width={80}/>
                  <Tooltip content={customTooltip}/>
                  <Bar dataKey="hires" name="Hires" fill="#20c997" radius={[0,4,4,0]}/>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
