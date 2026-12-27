import { GoogleGenerativeAI } from '@google/generative-ai';
import Job from '../models/Job.js';
import User from '../models/User.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' });

const generateWithRetry = async (prompt, retries = 3) => {
    for (let i = 0; i < retries; i++) {
        try {
            const result = await model.generateContent(prompt);
            return result.response.text();
        } catch (error) {
            if (i === retries - 1) throw error;
            console.log(`Retry ${i + 1}/${retries}...`);
            await new Promise(res => setTimeout(res, 2000)); // wait 2 seconds
        }
    }
};

// ──────────────────────────────────────────
// 🧠 SKILL GAP ANALYZER
// ──────────────────────────────────────────
export const analyzeSkillGap = async (req, res) => {
    try {
        const { jobId } = req.params;

        // 1. Get job details
        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        // 2. Get user profile with skills
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });

        const userSkills = user.skills || [];
        const jobSkills = job.skillsRequired || [];

        // 3. Build the prompt
        const prompt = `
You are an expert career coach and technical recruiter. Analyze the skill gap between a job seeker and a job posting.

JOB DETAILS:
- Title: ${job.title}
- Description: ${job.description}
- Requirements: ${job.requirements}
- Skills Required: ${jobSkills.join(', ')}
- Experience Required: ${job.experience?.min}-${job.experience?.max} years
- Job Type: ${job.jobType}

CANDIDATE PROFILE:
- Name: ${user.name}
- Current Skills: ${userSkills.join(', ') || 'No skills listed'}
- Experience: ${user.experience || 0} years
- Education: ${user.education || 'Not specified'}
- Bio: ${user.bio || 'Not specified'}

Please provide a detailed analysis in the following JSON format exactly:
{
  "matchScore": <number between 0-100>,
  "matchLevel": "<Poor/Fair/Good/Excellent>",
  "summary": "<2-3 sentence overall assessment>",
  "matchedSkills": ["<skill1>", "<skill2>"],
  "missingSkills": ["<skill1>", "<skill2>"],
  "strongPoints": ["<point1>", "<point2>", "<point3>"],
  "improvementAreas": ["<area1>", "<area2>", "<area3>"],
  "learningPath": [
    {
      "skill": "<skill name>",
      "priority": "<High/Medium/Low>",
      "resources": [
        {"title": "<course title>", "platform": "<Udemy/Coursera/YouTube/freeCodeCamp>", "type": "<Free/Paid>"}
      ]
    }
  ],
  "estimatedTimeToReady": "<e.g. 2-3 months>",
  "atsScore": <number between 0-100>,
  "atsTips": ["<tip1>", "<tip2>", "<tip3>"]
}

Return ONLY the JSON, no extra text.
`;

        // 4. Call Gemini API
        const responseText = await generateWithRetry(prompt);
        // 5. Parse JSON response
        const cleanJson = responseText.replace(/```json|```/g, '').trim();
        const analysis = JSON.parse(cleanJson);

        res.status(200).json({ success: true, analysis });

    } catch (error) {
        console.error('Skill gap analysis error:', error);
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 🎯 MOCK INTERVIEW QUESTIONS
// ──────────────────────────────────────────
export const generateMockInterview = async (req, res) => {
    try {
        const { jobId } = req.params;

        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        const user = await User.findById(req.user.id).select('-password');

        const prompt = `
You are an expert technical interviewer. Generate mock interview questions for the following job and candidate.

JOB: ${job.title}
REQUIRED SKILLS: ${job.skillsRequired.join(', ')}
CANDIDATE SKILLS: ${user.skills?.join(', ') || 'Not specified'}
EXPERIENCE LEVEL: ${job.experience?.min}-${job.experience?.max} years

Generate 10 interview questions in the following JSON format exactly:
{
  "questions": [
    {
      "id": 1,
      "category": "<Technical/Behavioral/Situational/HR>",
      "difficulty": "<Easy/Medium/Hard>",
      "question": "<the question>",
      "hint": "<brief hint for answering>",
      "keyPoints": ["<point1>", "<point2>"]
    }
  ]
}

Mix technical, behavioral, and HR questions. Return ONLY the JSON.
`;

        const responseText = await generateWithRetry(prompt);
        const cleanJson = responseText.replace(/```json|```/g, '').trim();
        const interview = JSON.parse(cleanJson);

        res.status(200).json({ success: true, interview });

    } catch (error) {
        console.error('Mock interview error:', error);
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 📄 ATS RESUME CHECKER
// ──────────────────────────────────────────
export const checkATS = async (req, res) => {
    try {
        const { jobId } = req.params;

        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        const user = await User.findById(req.user.id).select('-password');

        const prompt = `
You are an ATS (Applicant Tracking System) expert. Analyze how well a candidate's profile matches a job for ATS purposes.

JOB TITLE: ${job.title}
JOB DESCRIPTION: ${job.description}
JOB REQUIREMENTS: ${job.requirements}
REQUIRED SKILLS: ${job.skillsRequired.join(', ')}

CANDIDATE:
- Skills: ${user.skills?.join(', ') || 'None listed'}
- Experience: ${user.experience || 0} years
- Education: ${user.education || 'Not specified'}

Provide ATS analysis in this exact JSON format:
{
  "atsScore": <0-100>,
  "keywordMatch": {
    "matched": ["<keyword1>", "<keyword2>"],
    "missing": ["<keyword1>", "<keyword2>"]
  },
  "resumeTips": [
    {
      "section": "<Summary/Skills/Experience/Education>",
      "tip": "<specific actionable tip>",
      "priority": "<High/Medium/Low>"
    }
  ],
  "improvedSummary": "<a suggested professional summary for this role>"
}

Return ONLY the JSON.
`;

        const responseText = await generateWithRetry(prompt);
        const cleanJson = responseText.replace(/```json|```/g, '').trim();
        const atsAnalysis = JSON.parse(cleanJson);

        res.status(200).json({ success: true, atsAnalysis });

    } catch (error) {
        console.error('ATS check error:', error);
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 🏆 RANK APPLICANTS (recruiter only)
// ──────────────────────────────────────────
export const rankApplicants = async (req, res) => {
    try {
        const { jobId } = req.params;

        const job = await Job.findById(jobId).populate({
            path: 'applications.applicant',
            select: 'name email skills experience education bio',
        });

        if (!job) return res.status(404).json({ message: 'Job not found' });
        if (job.applications.length === 0) {
            return res.status(200).json({ success: true, rankings: [] });
        }

        const applicantsSummary = job.applications.map((app) => ({
            id: app.applicant._id,
            name: app.applicant.name,
            email: app.applicant.email,
            skills: app.applicant.skills || [],
            experience: app.applicant.experience || 0,
            education: app.applicant.education || '',
        }));

        const prompt = `
You are an expert technical recruiter. Rank these applicants for the following job.

JOB: ${job.title}
REQUIRED SKILLS: ${job.skillsRequired.join(', ')}
EXPERIENCE REQUIRED: ${job.experience?.min}-${job.experience?.max} years
DESCRIPTION: ${job.description}

APPLICANTS:
${JSON.stringify(applicantsSummary, null, 2)}

Rank all applicants and return in this exact JSON format:
{
  "rankings": [
    {
      "applicantId": "<id>",
      "name": "<name>",
      "email": "<email>",
      "rank": <1,2,3...>,
      "score": <0-100>,
      "matchLevel": "<Poor/Fair/Good/Excellent>",
      "strengths": ["<strength1>", "<strength2>"],
      "concerns": ["<concern1>"],
      "recommendation": "<Highly Recommended/Recommended/Maybe/Not Recommended>"
    }
  ]
}

Return ONLY the JSON.
`;

        const responseText = await generateWithRetry(prompt);
        const cleanJson = responseText.replace(/```json|```/g, '').trim();
        const { rankings } = JSON.parse(cleanJson);

        res.status(200).json({ success: true, rankings });

    } catch (error) {
        console.error('Rank applicants error:', error);
        res.status(500).json({ message: error.message });
    }
};