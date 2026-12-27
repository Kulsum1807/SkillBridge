import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import useAiStore from '../store/aiStore';
import useJobStore from '../store/jobStore';

const categoryColor = {
    Technical: 'bg-blue-100 text-blue-700',
    Behavioral: 'bg-purple-100 text-purple-700',
    Situational: 'bg-orange-100 text-orange-700',
    HR: 'bg-green-100 text-green-700',
};

const difficultyColor = {
    Easy: 'bg-green-50 text-green-600',
    Medium: 'bg-yellow-50 text-yellow-600',
    Hard: 'bg-red-50 text-red-600',
};

const MockInterview = () => {
    const { jobId } = useParams();
    const { currentJob, getJobById } = useJobStore();
    const { interview, isLoading, error, generateMockInterview, clearAnalysis } = useAiStore();
    const [expandedQ, setExpandedQ] = useState(null);
    const [answers, setAnswers] = useState({});

    useEffect(() => {
        getJobById(jobId);
        clearAnalysis();
    }, [jobId]);

    const handleGenerate = async () => {
        await generateMockInterview(jobId);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-4xl mx-auto">

                {/* Header */}
                <div className="mb-6">
                    <Link to={`/skill-gap/${jobId}`} className="text-sm text-indigo-600 hover:underline">
                        ← Back to Skill Analysis
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-800 mt-2">Mock Interview 🎤</h1>
                    {currentJob && (
                        <p className="text-gray-500 mt-1">
                            Practice for: <span className="font-medium text-indigo-600">{currentJob.title}</span>
                        </p>
                    )}
                </div>

                {/* Not generated yet */}
                {!interview && !isLoading && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                        <p className="text-6xl mb-4">🎤</p>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Ready to practice?</h2>
                        <p className="text-gray-500 mb-8 max-w-md mx-auto">
                            AI will generate 10 personalized interview questions based on the job requirements and your profile.
                        </p>
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">
                                {error}
                            </div>
                        )}
                        <button
                            onClick={handleGenerate}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-xl transition"
                        >
                            Generate Questions ✨
                        </button>
                    </div>
                )}

                {/* Loading */}
                {isLoading && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-6"></div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Generating questions...</h2>
                        <p className="text-gray-500">AI is crafting personalized interview questions for you</p>
                    </div>
                )}

                {/* Questions */}
                {interview && !isLoading && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center mb-2">
                            <p className="text-sm text-gray-500">{interview.questions?.length} questions generated</p>
                            <button
                                onClick={handleGenerate}
                                className="text-sm text-indigo-600 hover:underline"
                            >
                                Regenerate
                            </button>
                        </div>

                        {interview.questions?.map((q) => (
                            <div key={q.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                                {/* Question Header */}
                                <div
                                    className="p-5 cursor-pointer hover:bg-gray-50 transition"
                                    onClick={() => setExpandedQ(expandedQ === q.id ? null : q.id)}
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-start gap-3">
                                            <span className="text-indigo-600 font-bold text-lg w-6 shrink-0">{q.id}.</span>
                                            <p className="text-gray-800 font-medium">{q.question}</p>
                                        </div>
                                        <span className="text-gray-400 shrink-0">{expandedQ === q.id ? '▲' : '▼'}</span>
                                    </div>
                                    <div className="flex gap-2 mt-3 ml-9">
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColor[q.category]}`}>
                                            {q.category}
                                        </span>
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyColor[q.difficulty]}`}>
                                            {q.difficulty}
                                        </span>
                                    </div>
                                </div>

                                {/* Expanded Content */}
                                {expandedQ === q.id && (
                                    <div className="px-5 pb-5 border-t border-gray-50">
                                        <div className="ml-9 space-y-4 pt-4">

                                            {/* Hint */}
                                            <div className="bg-indigo-50 rounded-xl p-3">
                                                <p className="text-xs font-semibold text-indigo-700 mb-1">💡 Hint</p>
                                                <p className="text-sm text-indigo-600">{q.hint}</p>
                                            </div>

                                            {/* Key Points */}
                                            <div>
                                                <p className="text-xs font-semibold text-gray-700 mb-2">Key points to cover:</p>
                                                <ul className="space-y-1">
                                                    {q.keyPoints?.map((point, i) => (
                                                        <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                                                            <span className="text-indigo-400">•</span>{point}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            {/* Answer Box */}
                                            <div>
                                                <p className="text-xs font-semibold text-gray-700 mb-2">Your Practice Answer:</p>
                                                <textarea
                                                    value={answers[q.id] || ''}
                                                    onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                                                    rows={4}
                                                    placeholder="Type your answer here to practice..."
                                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                                                />
                                            </div>

                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Back to job */}
                        <div className="pt-4">
                            <Link
                                to={`/jobs/${jobId}`}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition"
                            >
                                Apply for this Job →
                            </Link>
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
};

export default MockInterview;