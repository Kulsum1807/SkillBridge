import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import useCompanyStore from '../store/companyStore';

const statusColor = {
    applied: 'bg-blue-100 text-blue-700',
    shortlisted: 'bg-yellow-100 text-yellow-700',
    rejected: 'bg-red-100 text-red-700',
    hired: 'bg-green-100 text-green-700',
};

const Applicants = () => {
    const { jobId } = useParams();
    const { applicants, isLoading, getApplicants, updateStatus } = useCompanyStore();
    const [updating, setUpdating] = useState(null);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        getApplicants(jobId);
    }, [jobId]);

    const handleStatusChange = async (applicantId, status) => {
        setUpdating(applicantId);
        const result = await updateStatus(jobId, applicantId, status);
        if (result.success) {
            setMessage({ text: 'Status updated!', success: true });
            getApplicants(jobId);
        }
        setUpdating(null);
        setTimeout(() => setMessage(null), 3000);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-5xl mx-auto">

                <div className="mb-6">
                    <Link to="/recruiter-dashboard" className="text-sm text-indigo-600 hover:underline">
                        ← Back to Dashboard
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-800 mt-2">
                        Applicants for: <span className="text-indigo-600">{applicants?.job?.title}</span>
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">
                        {applicants?.applications?.length || 0} total applications
                    </p>
                </div>

                {message && (
                    <div className="mb-4 px-4 py-3 rounded-lg text-sm bg-green-50 text-green-700 border border-green-200">
                        {message.text}
                    </div>
                )}

                {/* AI Rank Button */}
                <div className="mb-4">
                    <Link
                        to={`/rank-applicants/${jobId}`}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition"
                    >
                        🤖 AI Rank Applicants
                    </Link>
                </div>

                {applicants?.applications?.length === 0 && (
                    <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100">
                        <p className="text-4xl mb-4">📭</p>
                        <p className="text-gray-500">No applications yet for this job</p>
                    </div>
                )}

                <div className="space-y-4">
                    {applicants?.applications?.map((app) => (
                        <div key={app._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <div className="flex justify-between items-start">

                                <div className="flex gap-4">
                                    {/* Avatar */}
                                    <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-lg font-bold text-indigo-600 shrink-0">
                                        {app.applicant?.profilePic ? (
                                            <img src={app.applicant.profilePic} alt="" className="w-12 h-12 rounded-full object-cover" />
                                        ) : (
                                            app.applicant?.name?.charAt(0)
                                        )}
                                    </div>

                                    <div>
                                        <h3 className="font-semibold text-gray-800">{app.applicant?.name}</h3>
                                        <p className="text-sm text-gray-400">{app.applicant?.email}</p>
                                        <div className="flex gap-2 mt-2 flex-wrap">
                                            {app.applicant?.skills?.slice(0, 4).map(skill => (
                                                <span key={skill} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {app.applicant?.experience || 0} years exp •
                                            Applied {new Date(app.appliedAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                {/* Status + Actions */}
                                <div className="flex flex-col items-end gap-2">
                                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColor[app.status]}`}>
                                        {app.status}
                                    </span>

                                    <select
                                        value={app.status}
                                        onChange={(e) => handleStatusChange(app.applicant._id, e.target.value)}
                                        disabled={updating === app.applicant._id}
                                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    >
                                        <option value="applied">Applied</option>
                                        <option value="shortlisted">Shortlisted</option>
                                        <option value="rejected">Rejected</option>
                                        <option value="hired">Hired</option>
                                    </select>

                                    {app.applicant?.resumeUrl && (

                                      <a  href = {`https://docs.google.com/viewer?url=${encodeURIComponent(app.applicant.resumeUrl)}&embedded=true`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs text-indigo-600 hover:underline"
                    >
                                    View Resume
                                </a>
                  )}
                            </div>

                        </div>
            </div>
          ))}
            </div>
        </div>
    </div >
  );
};

export default Applicants;