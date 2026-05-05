import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';
import StatusBadge from '../../components/common/StatusBadge';
import { FileText, Calendar, DollarSign, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    API.get('/students/applications')
      .then(({ data }) => setApplications(data.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const withdraw = async (id) => {
    if (!confirm('Withdraw this application?')) return;
    try {
      await API.put(`/students/applications/${id}/withdraw`);
      setApplications(prev => prev.map(a => a._id === id ? { ...a, status: 'withdrawn' } : a));
      toast.success('Application withdrawn');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const stageColors = {
    applied: 'bg-blue-500', shortlisted: 'bg-yellow-500', interview: 'bg-purple-500',
    selected: 'bg-green-500', rejected: 'bg-red-500', withdrawn: 'bg-gray-500',
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="page-title">My Applications</h1>
          <p className="text-white/40 mt-1">Track your placement journey — {applications.length} application{applications.length !== 1 ? 's' : ''}</p>
        </div>

        {/* Status filter tabs */}
        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)}
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-20 text-white/30">
            <FileText size={40} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium text-white/40">No applications yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map(app => {
              const isExp = expanded === app._id;
              return (
                <div key={app._id} className="card overflow-hidden transition-all duration-300">
                  <div className="flex items-center gap-4 p-5 cursor-pointer hover:bg-white/3 transition-colors"
                       onClick={() => setExpanded(isExp ? null : app._id)}>
                    {/* Status indicator */}
                    <div className={`w-1 self-stretch rounded-full ${stageColors[app.status] || 'bg-gray-500'}`} />
                    
                    {/* Company avatar */}
                    <div className="w-11 h-11 rounded-xl bg-brand-600/20 flex items-center justify-center text-brand-300 font-bold flex-shrink-0">
                      {app.job?.recruiter?.companyName?.[0] || '?'}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white">{app.job?.title}</p>
                      <p className="text-white/40 text-sm">{app.job?.recruiter?.companyName} · {app.job?.jobType}</p>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="text-right hidden sm:block">
                        <p className="text-white/30 text-xs">{format(new Date(app.createdAt), 'MMM d, yyyy')}</p>
                        {app.job?.ctc && <p className="text-white/50 text-xs">{app.job.ctc}</p>}
                      </div>
                      <StatusBadge status={app.status} />
                      {isExp ? <ChevronUp size={16} className="text-white/30" /> : <ChevronDown size={16} className="text-white/30" />}
                    </div>
                  </div>

                  {/* Expanded view */}
                  {isExp && (
                    <div className="border-t border-white/5 p-5 bg-white/2 animate-fade-in">
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Stage timeline */}
                        <div>
                          <h4 className="text-sm font-semibold text-white/60 mb-3">Application Timeline</h4>
                          <div className="space-y-3">
                            {app.stageHistory?.map((stage, i) => (
                              <div key={i} className="flex items-start gap-3">
                                <div className="w-2 h-2 rounded-full bg-brand-400 mt-2 flex-shrink-0" />
                                <div>
                                  <p className="text-white/70 text-sm font-medium">{stage.stage}</p>
                                  <p className="text-white/30 text-xs">{format(new Date(stage.updatedAt), 'MMM d, yyyy HH:mm')}</p>
                                  {stage.note && <p className="text-white/40 text-xs mt-1 italic">{stage.note}</p>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Details */}
                        <div>
                          <h4 className="text-sm font-semibold text-white/60 mb-3">Details</h4>
                          <div className="space-y-2 text-sm">
                            {app.interviewDate && (
                              <div className="flex items-center gap-2 text-purple-300">
                                <Calendar size={14} />
                                Interview: {format(new Date(app.interviewDate), 'MMM d, yyyy')}
                              </div>
                            )}
                            {app.interviewLink && (
                              <a href={app.interviewLink} target="_blank" rel="noreferrer" className="text-brand-400 hover:underline block">
                                Join Interview →
                              </a>
                            )}
                            {app.recruiterNote && (
                              <div className="p-3 rounded-xl bg-white/5 text-white/50 text-xs">
                                <span className="font-medium text-white/40">Recruiter Note:</span> {app.recruiterNote}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {!['selected', 'rejected', 'withdrawn'].includes(app.status) && (
                        <div className="mt-4 pt-4 border-t border-white/5">
                          <button onClick={() => withdraw(app._id)} className="btn-danger text-sm py-2">
                            Withdraw Application
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
