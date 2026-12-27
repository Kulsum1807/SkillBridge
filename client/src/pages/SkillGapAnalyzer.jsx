import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import useAiStore from '../store/aiStore';
import useJobStore from '../store/jobStore';

// ── Score Circle Component ──
const ScoreCircle = ({ score, size = 'lg' }) => {
    const color = score >= 75 ? 'text-green-500' : score >= 50 ? 'text-yellow-500' : 'text-red-500';
    const bgColor = score >= 75 ? 'bg-green-50' : score >= 50 ? 'bg-yellow-50' : 'bg-red-50';
    const sizeClass = size === 'lg' ? 'w-32 h-32 text-3xl' : 'w-20 h-20 text-xl';

    return (
        <div className={`${sizeClass} ${bgColor} rounded-full flex flex-col items-center justify-center border-4 ${score >= 75 ? 'border-green-200' : score >= 50 ? 'border-yellow-200' : 'border-red-200'
            }`}>
            <span className={`font-bold ${color}`}>{score}</span>
            <span className="text-xs text-gray-400">/ 100</span>
        </div>
    );
};

// ── Skill Tag Component ──
const SkillTag = ({ skill, type }) => {
    const styles = {
        matched: 'bg-green-50 text-green-700 border border-green-200',
        missing: 'bg-red-50 text-red-700 border border-red-200',
        neutral: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    };

    return (
        <span className={`text-xs px-3 py-1 rounded-full font-medium ${styles[type]}`}>
            {type === 'matched' ? '✅ ' : type === 'missing' ? '❌ ' : ''}{skill}
        </span>
    );
};

const SkillGapAnalyzer = () => {
    const { jobId } = useParams();
    const { currentJob, getJobById } = useJobStore();
    const { analysis, isLoading, error, analyzeSkillGap, clearAnalysis } = useAiStore();
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        getJobById(jobId);
        clearAnalysis();
    }, [jobId]);

    const handleAnalyze = async () => {
        await analyzeSkillGap(jobId);
    };

    const matchLevelColor = {
        Poor: 'text-red-600 bg-red-50',
        Fair: 'text-yellow-600 bg-yellow-50',
        Good: 'text-blue-600 bg-blue-50',
        Excellent: 'text-green-600 bg-green-50',
    };

    const priorityColor = {
        High: 'bg-red-100 text-red-700',
        Medium: 'bg-yellow-100 text-yellow-700',
        Low: 'bg-green-100 text-green-700',
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <div className="mb-6">
                    <Link to={`/jobs/${jobId}`} className="text-sm text-indigo-600 hover:underline">
                        ← Back to Job
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-800 mt-2">AI Skill-Gap Analyzer 🤖</h1>
                    {currentJob && (
                        <p className="text-gray-500 mt-1">
                            Analyzing your fit for: <span className="font-medium text-indigo-600">{currentJob.title}</span>
                        </p>
                    )}
                </div>

                {/* Not analyzed yet */}
                {!analysis && !isLoading && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                        <p className="text-6xl mb-4">🧠</p>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Ready to analyze your profile?</h2>
                        <p className="text-gray-500 mb-8 max-w-md mx-auto">
                            Our AI will compare your skills and experience against this job's requirements and give you a detailed report.
                        </p>
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm max-w-md mx-auto">
                                {error}
                            </div>
                        )}
                        <button
                            onClick={handleAnalyze}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-xl transition"
                        >
                            Analyze My Skills ✨
                        </button>
                    </div>
                )}

                {/* Loading */}
                {isLoading && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-6"></div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Analyzing your profile...</h2>
                        <p className="text-gray-500">AI is comparing your skills against job requirements</p>
                        <div className="mt-6 space-y-2 max-w-sm mx-auto text-sm text-gray-400">
                            <p>✅ Reading job requirements</p>
                            <p>✅ Analyzing your skills</p>
                            <p>⏳ Generating personalized insights</p>
                        </div>
                    </div>
                )}

                {/* Analysis Results */}
                {analysis && !isLoading && (
                    <div className="space-y-6">

                        {/* Score Card */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-center justify-between flex-wrap gap-6">

                                <div className="flex items-center gap-6">
                                    <ScoreCircle score={analysis.matchScore} />
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-800">Match Score</h2>
                                        <span className={`text-sm font-semibold px-3 py-1 rounded-full mt-1 inline-block ${matchLevelColor[analysis.matchLevel]}`}>
                                            {analysis.matchLevel} Match
                                        </span>
                                        <p className="text-gray-500 text-sm mt-2 max-w-md">{analysis.summary}</p>
                                    </div>
                                </div>

                                <div className="text-center">
                                    <p className="text-xs text-gray-400 mb-1">ATS Score</p>
                                    <ScoreCircle score={analysis.atsScore} size="sm" />
                                </div>

                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="flex border-b border-gray-100">
                                {['overview', 'skills', 'learning', 'ats'].map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`flex-1 py-3 text-sm font-medium capitalize transition ${activeTab === tab
                                                ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                                                : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        {tab === 'overview' ? '📊 Overview' :
                                            tab === 'skills' ? '💡 Skills' :
                                                tab === 'learning' ? '📚 Learning Path' : '📄 ATS Tips'}
                                    </button>
                                ))}
                            </div>

                            <div className="p-6">

                                {/* Overview Tab */}
                                {activeTab === 'overview' && (
                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <h3 className="font-semibold text-gray-700 mb-3">💪 Strong Points</h3>
                                            <ul className="space-y-2">
                                                {analysis.strongPoints?.map((point, i) => (
                                                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                                                        <span className="text-green-500 mt-0.5">✓</span>
                                                        {point}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-700 mb-3">🎯 Areas to Improve</h3>
                                            <ul className="space-y-2">
                                                {analysis.improvementAreas?.map((area, i) => (
                                                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                                                        <span className="text-orange-500 mt-0.5">→</span>
                                                        {area}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div className="col-span-2">
                                            <h3 className="font-semibold text-gray-700 mb-2">⏱️ Estimated Time to Job-Ready</h3>
                                            <div className="bg-indigo-50 rounded-xl px-4 py-3 inline-block">
                                                <span className="text-indigo-700 font-semibold">{analysis.estimatedTimeToReady}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Skills Tab */}
                                {activeTab === 'skills' && (
                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="font-semibold text-gray-700 mb-3">✅ Skills You Have</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {analysis.matchedSkills?.map((skill) => (
                                                    <SkillTag key={skill} skill={skill} type="matched" />
                                                ))}
                                                {analysis.matchedSkills?.length === 0 && (
                                                    <p className="text-sm text-gray-400">No matching skills found</p>
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-700 mb-3">❌ Skills You Need</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {analysis.missingSkills?.map((skill) => (
                                                    <SkillTag key={skill} skill={skill} type="missing" />
                                                ))}
                                                {analysis.missingSkills?.length === 0 && (
                                                    <p className="text-sm text-green-600 font-medium">🎉 You have all required skills!</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Learning Path Tab */}
                                {activeTab === 'learning' && (
                                    <div className="space-y-4">
                                        {analysis.learningPath?.map((item, i) => (
                                            <div key={i} className="border border-gray-100 rounded-xl p-4">
                                                <div className="flex items-center justify-between mb-3">
                                                    <h3 className="font-semibold text-gray-800">{item.skill}</h3>
                                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${priorityColor[item.priority]}`}>
                                                        {item.priority} Priority
                                                    </span>
                                                </div>
                                                <div className="space-y-2">
                                                    {item.resources?.map((resource, j) => (
                                                        <div key={j} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                                                            <div>
                                                                <p className="text-sm font-medium text-gray-700">{resource.title}</p>
                                                                <p className="text-xs text-gray-400">{resource.platform}</p>
                                                            </div>
                                                            <span className={`text-xs px-2 py-0.5 rounded-full ${resource.type === 'Free'
                                                                    ? 'bg-green-100 text-green-700'
                                                                    : 'bg-orange-100 text-orange-700'
                                                                }`}>
                                                                {resource.type}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* ATS Tips Tab */}
                                {activeTab === 'ats' && (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4 mb-6">
                                            <ScoreCircle score={analysis.atsScore} size="sm" />
                                            <div>
                                                <p className="font-semibold text-gray-800">ATS Compatibility Score</p>
                                                <p className="text-sm text-gray-500">How well your resume passes automated screening</p>
                                            </div>
                                        </div>
                                        <h3 className="font-semibold text-gray-700">💡 Tips to improve your ATS score:</h3>
                                        <ul className="space-y-3">
                                            {analysis.atsTips?.map((tip, i) => (
                                                <li key={i} className="flex items-start gap-3 bg-indigo-50 rounded-xl p-3">
                                                    <span className="text-indigo-600 font-bold text-sm mt-0.5">{i + 1}.</span>
                                                    <p className="text-sm text-gray-700">{tip}</p>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-4">
                            <button
                                onClick={handleAnalyze}
                                className="border border-indigo-600 text-indigo-600 hover:bg-indigo-50 px-6 py-2.5 rounded-xl text-sm font-medium transition"
                            >
                                Re-analyze
                            </button>
                            <Link
                                to={`/mock-interview/${jobId}`}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition"
                            >
                                Generate Mock Interview Questions →
                            </Link>
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
};

export default SkillGapAnalyzer;