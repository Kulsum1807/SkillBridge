// ─────────────────────────────────────────────────────────────
//  SkillBridge — Database Seed Script
//  Run: node seed.js  (from your /server folder)
//  Creates: 1 recruiter user + 8 companies + 24 jobs
// ─────────────────────────────────────────────────────────────

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

// ── inline models (no import path issues) ────────────────────

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['jobseeker', 'recruiter', 'admin', 'company'], default: 'jobseeker' },
}, { timestamps: true });

const companySchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    logo: { type: String, default: '' },
    location: { type: String, default: '' },
    website: { type: String, default: '' },
    description: { type: String, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const jobSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requirements: { type: String, required: true },
    category: { type: String, default: 'Technology' },
    skillsRequired: [String],
    jobType: {
        type: String,
        enum: ['full-time', 'part-time', 'internship', 'contract', 'freelance'],
        default: 'full-time',
    },
    workMode: {
        type: String,
        enum: ['remote', 'onsite', 'hybrid'],
        default: 'onsite',
    },
    location: { type: String, default: '' },
    salary: {
        min: { type: Number, default: 0 },
        max: { type: Number, default: 0 },
        currency: { type: String, default: 'INR' },
    },
    experience: {
        min: { type: Number, default: 0 },
        max: { type: Number, default: 5 },
    },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },
    applications: [],
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isActive: { type: Boolean, default: true },
    deadline: { type: Date, default: null },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Company = mongoose.models.Company || mongoose.model('Company', companySchema);
const Job = mongoose.models.Job || mongoose.model('Job', jobSchema);

// ── connect ───────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DB_URI;

if (!MONGO_URI) {
    console.error('❌  No MONGO_URI found in .env — please set it and retry.');
    process.exit(1);
}

await mongoose.connect(MONGO_URI);
console.log('✅  MongoDB connected');

// ── wipe old seed data ────────────────────────────────────────
await Job.deleteMany({});
await Company.deleteMany({});
await User.deleteOne({ email: 'recruiter@skillbridge.dev' });
console.log('🗑️   Old seed data cleared');

// ── recruiter user ────────────────────────────────────────────
const hashedPw = await bcrypt.hash('Recruiter@123', 10);
const recruiter = await User.create({
    name: 'SkillBridge Recruiter',
    email: 'recruiter@skillbridge.dev',
    password: hashedPw,
    role: 'recruiter',
});
console.log('👤  Recruiter created →', recruiter.email);

// ── companies ─────────────────────────────────────────────────
const companyData = [
    {
        name: 'TechNova Solutions',
        location: 'Bangalore, Karnataka',
        website: 'https://technova.dev',
        description: 'Leading software product company building next-gen SaaS platforms for enterprise clients across India and SEA.',
    },
    {
        name: 'InfraCloud Systems',
        location: 'Pune, Maharashtra',
        website: 'https://infracloud.io',
        description: 'Cloud-native infrastructure company specialising in Kubernetes, DevOps, and platform engineering.',
    },
    {
        name: 'FinEdge Capital',
        location: 'Mumbai, Maharashtra',
        website: 'https://finedge.in',
        description: 'Fintech startup disrupting wealth management with AI-driven investment advisory for retail investors.',
    },
    {
        name: 'DesignCraft Studio',
        location: 'Remote',
        website: 'https://designcraft.io',
        description: 'Boutique UI/UX design studio working with funded startups to build world-class digital experiences.',
    },
    {
        name: 'DataMind Analytics',
        location: 'Hyderabad, Telangana',
        website: 'https://datamind.ai',
        description: 'AI/ML company helping Fortune 500 companies make data-driven decisions with real-time analytics.',
    },
    {
        name: 'GreenLeaf EdTech',
        location: 'Delhi, NCR',
        website: 'https://greenleaf.edu',
        description: 'EdTech platform making quality education accessible to 10M+ students across Tier 2 & Tier 3 cities.',
    },
    {
        name: 'HealthFirst Digital',
        location: 'Chennai, Tamil Nadu',
        website: 'https://healthfirst.in',
        description: 'Digital health startup connecting patients to specialist doctors via AI-powered telemedicine platform.',
    },
    {
        name: 'BuildFast Agency',
        location: 'Remote',
        website: 'https://buildfast.dev',
        description: 'Full-stack development agency building MVPs for early-stage startups in record time.',
    },
];

const companies = await Company.insertMany(
    companyData.map(c => ({ ...c, owner: recruiter._id }))
);
console.log(`🏢  ${companies.length} companies created`);

const [technova, infracloud, finedge, designcraft, datamind, greenleaf, healthfirst, buildfast] = companies;

// ── jobs ──────────────────────────────────────────────────────
const jobs = [

    // ── TechNova ──────────────────────────────────────────────
    {
        title: 'Senior React Developer',
        category: 'Technology',
        description: 'Build and maintain high-performance web applications for our flagship SaaS product used by 500+ enterprise clients. You will lead frontend architecture decisions and mentor junior developers.',
        requirements: '4+ years of React experience. Strong knowledge of Redux, React Query, TypeScript. Experience with micro-frontend architecture is a plus.',
        skillsRequired: ['React', 'TypeScript', 'Redux', 'Node.js', 'REST APIs', 'Git'],
        jobType: 'full-time',
        workMode: 'hybrid',
        location: 'Bangalore, Karnataka',
        salary: { min: 1800000, max: 2800000, currency: 'INR' },
        experience: { min: 4, max: 8 },
        company: technova._id,
        deadline: new Date('2026-06-30'),
    },
    {
        title: 'Backend Engineer — Node.js',
        category: 'Technology',
        description: 'Design and build scalable REST APIs and microservices powering our platform. Work closely with the DevOps team to ensure 99.9% uptime.',
        requirements: '3+ years with Node.js, Express. Solid understanding of MongoDB, Redis caching, message queues (RabbitMQ/Kafka).',
        skillsRequired: ['Node.js', 'Express', 'MongoDB', 'Redis', 'Docker', 'AWS'],
        jobType: 'full-time',
        workMode: 'onsite',
        location: 'Bangalore, Karnataka',
        salary: { min: 1500000, max: 2400000, currency: 'INR' },
        experience: { min: 3, max: 7 },
        company: technova._id,
        deadline: new Date('2026-06-15'),
    },
    {
        title: 'Frontend Intern — React',
        category: 'Technology',
        description: 'Join our frontend team as an intern and contribute to real features used by thousands of users. Great learning environment with a dedicated mentor.',
        requirements: 'Basic knowledge of React and JavaScript. Familiarity with HTML/CSS. Final year or recent graduate.',
        skillsRequired: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'],
        jobType: 'internship',
        workMode: 'hybrid',
        location: 'Bangalore, Karnataka',
        salary: { min: 20000, max: 35000, currency: 'INR' },
        experience: { min: 0, max: 1 },
        company: technova._id,
        deadline: new Date('2026-05-31'),
    },

    // ── InfraCloud ────────────────────────────────────────────
    {
        title: 'DevOps Engineer',
        category: 'Engineering',
        description: 'Own and evolve our CI/CD pipelines, Kubernetes clusters, and cloud infrastructure. You will be the go-to person for all things infrastructure.',
        requirements: '3+ years in DevOps. Strong hands-on with AWS or GCP, Kubernetes, Terraform, Helm charts.',
        skillsRequired: ['Kubernetes', 'Docker', 'AWS', 'Terraform', 'CI/CD', 'Linux', 'Helm'],
        jobType: 'full-time',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 1600000, max: 2500000, currency: 'INR' },
        experience: { min: 3, max: 6 },
        company: infracloud._id,
        deadline: new Date('2026-07-01'),
    },
    {
        title: 'Site Reliability Engineer',
        category: 'Engineering',
        description: 'Ensure platform reliability, scalability, and performance. Develop runbooks, conduct blameless postmortems, and build observability tooling.',
        requirements: '2+ years SRE or backend experience. Prometheus, Grafana, PagerDuty. Solid Python or Go scripting skills.',
        skillsRequired: ['Prometheus', 'Grafana', 'Python', 'Kubernetes', 'Linux', 'Go'],
        jobType: 'full-time',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 1400000, max: 2200000, currency: 'INR' },
        experience: { min: 2, max: 5 },
        company: infracloud._id,
        deadline: new Date('2026-06-20'),
    },

    // ── FinEdge ───────────────────────────────────────────────
    {
        title: 'Full Stack Developer — Fintech',
        category: 'Finance',
        description: 'Build features across our investment platform — from real-time portfolio dashboards to payment integrations. High ownership, fast iteration.',
        requirements: '3+ years full-stack. React + Node.js stack. Experience with payment gateways (Razorpay, Stripe) is a strong plus.',
        skillsRequired: ['React', 'Node.js', 'MongoDB', 'Razorpay', 'REST APIs', 'TypeScript'],
        jobType: 'full-time',
        workMode: 'hybrid',
        location: 'Mumbai, Maharashtra',
        salary: { min: 1200000, max: 2000000, currency: 'INR' },
        experience: { min: 2, max: 5 },
        company: finedge._id,
        deadline: new Date('2026-06-10'),
    },
    {
        title: 'Data Analyst — Finance',
        category: 'Finance',
        description: 'Analyse large financial datasets to derive insights that directly influence product and business decisions. Build dashboards and automated reports.',
        requirements: '2+ years in data analysis. Proficient in SQL, Python (pandas, NumPy). Experience with Tableau or Power BI.',
        skillsRequired: ['Python', 'SQL', 'Pandas', 'Tableau', 'Excel', 'Power BI'],
        jobType: 'full-time',
        workMode: 'onsite',
        location: 'Mumbai, Maharashtra',
        salary: { min: 900000, max: 1500000, currency: 'INR' },
        experience: { min: 2, max: 4 },
        company: finedge._id,
        deadline: new Date('2026-05-25'),
    },

    // ── DesignCraft ───────────────────────────────────────────
    {
        title: 'UI/UX Designer',
        category: 'Design',
        description: 'Design beautiful, user-centred digital products for our startup clients. Own the full design process from discovery workshops to high-fidelity prototypes.',
        requirements: '2+ years of product design experience. Strong Figma skills. A portfolio showing real shipped products.',
        skillsRequired: ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Wireframing'],
        jobType: 'full-time',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 800000, max: 1400000, currency: 'INR' },
        experience: { min: 2, max: 5 },
        company: designcraft._id,
        deadline: new Date('2026-06-05'),
    },
    {
        title: 'Product Designer — Mobile',
        category: 'Design',
        description: 'Specialise in designing native iOS and Android experiences. Work directly with startup founders to shape product vision.',
        requirements: 'Portfolio of mobile app designs. Figma + Principle or Framer for prototyping. Understanding of iOS HIG and Material Design.',
        skillsRequired: ['Figma', 'Mobile Design', 'iOS', 'Android', 'Prototyping', 'Framer'],
        jobType: 'contract',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 600000, max: 1200000, currency: 'INR' },
        experience: { min: 1, max: 4 },
        company: designcraft._id,
        deadline: new Date('2026-05-20'),
    },

    // ── DataMind ──────────────────────────────────────────────
    {
        title: 'Machine Learning Engineer',
        category: 'Technology',
        description: 'Build, train, and deploy ML models at scale. Work on NLP pipelines, recommendation systems, and anomaly detection for enterprise clients.',
        requirements: '3+ years ML experience. Strong Python, TensorFlow or PyTorch. Experience with MLflow, model deployment on AWS SageMaker.',
        skillsRequired: ['Python', 'TensorFlow', 'PyTorch', 'MLflow', 'AWS SageMaker', 'SQL', 'Docker'],
        jobType: 'full-time',
        workMode: 'hybrid',
        location: 'Hyderabad, Telangana',
        salary: { min: 2000000, max: 3500000, currency: 'INR' },
        experience: { min: 3, max: 7 },
        company: datamind._id,
        deadline: new Date('2026-07-15'),
    },
    {
        title: 'Data Scientist',
        category: 'Technology',
        description: 'Apply statistical modelling and machine learning to solve complex business problems. Communicate findings to non-technical stakeholders.',
        requirements: '2+ years data science. Strong statistics background. Python, scikit-learn, Jupyter. Experience with A/B testing.',
        skillsRequired: ['Python', 'Scikit-learn', 'Statistics', 'SQL', 'Jupyter', 'Data Visualisation'],
        jobType: 'full-time',
        workMode: 'onsite',
        location: 'Hyderabad, Telangana',
        salary: { min: 1400000, max: 2400000, currency: 'INR' },
        experience: { min: 2, max: 5 },
        company: datamind._id,
        deadline: new Date('2026-06-25'),
    },
    {
        title: 'AI/ML Intern',
        category: 'Technology',
        description: 'Work alongside senior ML engineers on real-world AI projects. Ideal for students passionate about machine learning and data science.',
        requirements: 'Currently pursuing B.Tech/M.Tech CS or related. Knowledge of Python and basic ML concepts. Projects or Kaggle participation is a plus.',
        skillsRequired: ['Python', 'Machine Learning', 'NumPy', 'Pandas', 'Scikit-learn'],
        jobType: 'internship',
        workMode: 'hybrid',
        location: 'Hyderabad, Telangana',
        salary: { min: 25000, max: 40000, currency: 'INR' },
        experience: { min: 0, max: 1 },
        company: datamind._id,
        deadline: new Date('2026-05-15'),
    },

    // ── GreenLeaf ─────────────────────────────────────────────
    {
        title: 'React Native Developer',
        category: 'Education',
        description: 'Build and improve our mobile learning app used by 2M+ students. Work on offline-first features, video streaming, and gamification modules.',
        requirements: '2+ years React Native. Experience with Expo or bare workflow. Understanding of mobile performance optimisation.',
        skillsRequired: ['React Native', 'Expo', 'JavaScript', 'Redux', 'REST APIs', 'Firebase'],
        jobType: 'full-time',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 1000000, max: 1800000, currency: 'INR' },
        experience: { min: 2, max: 5 },
        company: greenleaf._id,
        deadline: new Date('2026-06-30'),
    },
    {
        title: 'Content Writer — EdTech',
        category: 'Marketing',
        description: 'Create engaging educational content for our K-12 and competitive exam prep modules. Work with subject matter experts to produce accurate, student-friendly material.',
        requirements: 'Excellent written English. Background in education or journalism preferred. Experience writing for digital/e-learning platforms.',
        skillsRequired: ['Content Writing', 'Research', 'SEO', 'MS Word', 'Google Docs'],
        jobType: 'part-time',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 300000, max: 600000, currency: 'INR' },
        experience: { min: 1, max: 3 },
        company: greenleaf._id,
        deadline: new Date('2026-05-31'),
    },

    // ── HealthFirst ───────────────────────────────────────────
    {
        title: 'Backend Developer — Healthcare',
        category: 'Healthcare',
        description: 'Build secure, HIPAA-compliant APIs for our telemedicine platform. Work on doctor-patient matching, appointment scheduling, and EHR integrations.',
        requirements: '3+ years backend. Node.js or Python (FastAPI/Django). Experience with healthcare data standards (HL7, FHIR) is a plus.',
        skillsRequired: ['Node.js', 'Python', 'PostgreSQL', 'REST APIs', 'Docker', 'AWS'],
        jobType: 'full-time',
        workMode: 'onsite',
        location: 'Chennai, Tamil Nadu',
        salary: { min: 1100000, max: 1900000, currency: 'INR' },
        experience: { min: 3, max: 6 },
        company: healthfirst._id,
        deadline: new Date('2026-06-15'),
    },
    {
        title: 'Digital Marketing Manager',
        category: 'Marketing',
        description: 'Own our performance marketing across Google, Meta, and health content channels. Drive patient acquisition and doctor onboarding campaigns.',
        requirements: '3+ years digital marketing. Google Ads, Meta Ads certified. Strong analytical skills with GA4 and attribution tools.',
        skillsRequired: ['Google Ads', 'Meta Ads', 'SEO', 'Google Analytics', 'Content Marketing', 'Email Marketing'],
        jobType: 'full-time',
        workMode: 'hybrid',
        location: 'Chennai, Tamil Nadu',
        salary: { min: 900000, max: 1500000, currency: 'INR' },
        experience: { min: 3, max: 6 },
        company: healthfirst._id,
        deadline: new Date('2026-06-01'),
    },

    // ── BuildFast ─────────────────────────────────────────────
    {
        title: 'MERN Stack Developer',
        category: 'Technology',
        description: 'Build complete web applications for our startup clients from scratch. You own the full stack — DB schema to deployed product. Fast-paced, high ownership.',
        requirements: '2+ years MERN stack. Ability to work independently and deliver on tight timelines. Experience with Vercel/Render deployment.',
        skillsRequired: ['MongoDB', 'Express', 'React', 'Node.js', 'Tailwind CSS', 'Git', 'Vercel'],
        jobType: 'full-time',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 800000, max: 1400000, currency: 'INR' },
        experience: { min: 1, max: 4 },
        company: buildfast._id,
        deadline: new Date('2026-06-20'),
    },
    {
        title: 'Freelance React Developer',
        category: 'Technology',
        description: 'Short-term project-based work building React frontends for funded startups. Flexible hours, remote, paid per project milestone.',
        requirements: 'Strong React skills. Ability to convert Figma designs to pixel-perfect React components. Good communication.',
        skillsRequired: ['React', 'JavaScript', 'Tailwind CSS', 'Figma to Code', 'REST APIs'],
        jobType: 'freelance',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 50000, max: 150000, currency: 'INR' },
        experience: { min: 1, max: 3 },
        company: buildfast._id,
        deadline: new Date('2026-05-25'),
    },
    {
        title: 'Junior Full Stack Developer',
        category: 'Technology',
        description: 'A great entry-level opportunity to build real products and grow fast. You will work on client projects from day 1 with senior developer support.',
        requirements: 'Basic MERN stack knowledge. Any personal projects or internship experience. Eagerness to learn.',
        skillsRequired: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'HTML', 'CSS'],
        jobType: 'full-time',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 400000, max: 700000, currency: 'INR' },
        experience: { min: 0, max: 2 },
        company: buildfast._id,
        deadline: new Date('2026-06-10'),
    },
    {
        title: 'Technical Project Manager',
        category: 'Technology',
        description: 'Manage 3-5 concurrent client projects. Act as bridge between clients and the dev team. Ensure on-time delivery and quality.',
        requirements: '3+ years project management in a tech agency. Jira, Notion, Slack. Basic technical understanding of web development.',
        skillsRequired: ['Project Management', 'Agile', 'Jira', 'Client Communication', 'Technical Writing'],
        jobType: 'full-time',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 900000, max: 1500000, currency: 'INR' },
        experience: { min: 3, max: 6 },
        company: buildfast._id,
        deadline: new Date('2026-06-30'),
    },
    {
        title: 'QA Engineer',
        category: 'Engineering',
        description: 'Ensure quality of web applications built for our clients. Write test plans, perform manual and automated testing, report and track bugs.',
        requirements: '2+ years QA. Selenium or Cypress for automation. Understanding of REST API testing (Postman). Attention to detail.',
        skillsRequired: ['Cypress', 'Selenium', 'Postman', 'Manual Testing', 'Jira', 'SQL'],
        jobType: 'full-time',
        workMode: 'remote',
        location: 'Remote',
        salary: { min: 600000, max: 1100000, currency: 'INR' },
        experience: { min: 2, max: 5 },
        company: buildfast._id,
        deadline: new Date('2026-07-01'),
    },
];

const createdJobs = await Job.insertMany(
    jobs.map(j => ({ ...j, postedBy: recruiter._id, isActive: true }))
);
console.log(`💼  ${createdJobs.length} jobs created`);

// ── summary ───────────────────────────────────────────────────
console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('✅  Seed complete!');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`   Companies : ${companies.length}`);
console.log(`   Jobs      : ${createdJobs.length}`);
console.log(`   Recruiter : recruiter@skillbridge.dev`);
console.log(`   Password  : Recruiter@123`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

await mongoose.disconnect();
process.exit(0);
