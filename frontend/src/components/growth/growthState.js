// State management and initial seed data for Full Stack Growth Engineers
// Initialized for Ashvini Rajput, Shraddha Dhepe, Dnyaneshwari Dandagawhal, and Shital Bhade
// Team Lead (TL): Anurag Nand

export const GROWTH_TEAM_LEAD = {
  id: 'AP7017',
  name: 'Anurag Nand',
  email: 'anunand2004@gmail.com',
  role: 'Growth Team Lead & Admin',
  title: 'Team Lead (TL) of Growth Engineering'
};

export const GROWTH_ENGINEERS = [
  {
    id: 'AP7096',
    name: 'Ashvini Sanjay Rajput',
    email: 'rajputaashu204@gmail.com',
    role: 'Full Stack Growth Engineer',
    shift: '09:00 AM - 05:00 PM',
    techStack: 'React, Node.js, Express, MongoDB, Tailwind',
    primaryProject: 'NovaTax (US Tax & Compliance Engine)',
    pipStatus: 'Safe',
    pipScore: 88,
    todayCommits: 2,
    todayLeads: 4,
    todayConnections: 24,
    weeklyDevHours: 20,
    weeklyGrowthHours: 17.5,
    monthRevenueTarget: 50000,
    currentMonthRevenue: 38500,
    trainingDaysElapsed: 32,
    trainingTotalDays: 120,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'AP7092',
    name: 'Shraddha Dipak Dhepe',
    email: 'shraddhadhepe610@gmail.com',
    role: 'Full Stack Growth Engineer',
    shift: '09:00 AM - 05:00 PM',
    techStack: 'React, Node.js, REST APIs, PostgreSQL',
    primaryProject: 'BlastBee (B2B Email & Outreach Automation)',
    pipStatus: 'Safe',
    pipScore: 84,
    todayCommits: 1,
    todayLeads: 3,
    todayConnections: 21,
    weeklyDevHours: 19,
    weeklyGrowthHours: 18,
    monthRevenueTarget: 50000,
    currentMonthRevenue: 32000,
    trainingDaysElapsed: 32,
    trainingTotalDays: 120,
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'AP7089',
    name: 'Dnyaneshwari Dandagawhal',
    email: 'dnyaneshwarirsd@gmail.com',
    role: 'Full Stack Growth Engineer',
    shift: '09:00 AM - 05:00 PM',
    techStack: 'Full Stack Web, Python, Fastify, MongoDB',
    primaryProject: 'NexaAI (Custom Autonomous AI Agents)',
    pipStatus: 'Warning',
    pipScore: 68,
    todayCommits: 1,
    todayLeads: 2,
    todayConnections: 18,
    weeklyDevHours: 18.5,
    weeklyGrowthHours: 16,
    monthRevenueTarget: 50000,
    currentMonthRevenue: 24000,
    trainingDaysElapsed: 32,
    trainingTotalDays: 120,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'AP7094',
    name: 'Shital Kantilal Bhade',
    email: 'shitalbhade74@gmail.com',
    role: 'Full Stack Growth Engineer',
    shift: '09:00 AM - 05:00 PM',
    techStack: 'React, Redux, Express, MongoDB Atlas',
    primaryProject: 'Aparaitech HRMS & Growth Terminal',
    pipStatus: 'Safe',
    pipScore: 91,
    todayCommits: 2,
    todayLeads: 5,
    todayConnections: 26,
    weeklyDevHours: 20.5,
    weeklyGrowthHours: 18.5,
    monthRevenueTarget: 50000,
    currentMonthRevenue: 44000,
    trainingDaysElapsed: 32,
    trainingTotalDays: 120,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  }
];

export const INITIAL_PROJECTS = [
  'NovaTax (US Tax & Compliance Engine)',
  'BlastBee (B2B Email & Outreach Automation)',
  'NexaAI (Custom Autonomous AI Agents)',
  'Aparaitech HRMS & Growth Terminal',
  'HealthSync (Healthcare Booking & Patient Portal)',
  'Apex Logistics (Supply Chain Tracking SaaS)'
];

// Pure B2B Custom Software Leads (Digital Client Connections: LinkedIn, Upwork, Cold Email, Web Inbound)
// Absolutely NO Telecalling, cold calling, or student lists!
export const INITIAL_LEADS = [
  {
    id: 'lead-1',
    name: 'Dr. Marcus Vance',
    company: 'Austin Premier Orthopedics',
    city: 'Austin, TX',
    industry: 'Healthcare & Clinics',
    channel: 'LinkedIn',
    targetService: 'Custom Patient Intake & EHR Portal',
    value: '$4,500',
    status: 'Sourced',
    assignedTo: 'Ashvini Sanjay Rajput',
    assignedEmail: 'rajputaashu204@gmail.com',
    createdAt: '2026-11-01',
    notes: 'Sourced via LinkedIn Sales Navigator. Needs HIPAA compliant patient registration and automated reminder system.'
  },
  {
    id: 'lead-2',
    name: 'Sarah Jenkins',
    company: 'Hill Country Freight & Logistics',
    city: 'New Braunfels, TX',
    industry: 'Logistics & Supply Chain',
    channel: 'Cold Email',
    targetService: 'Fleet Tracking & Dispatch Mobile Web App',
    value: '$3,800',
    status: 'Connected',
    assignedTo: 'Ashvini Sanjay Rajput',
    assignedEmail: 'rajputaashu204@gmail.com',
    createdAt: '2026-11-01',
    notes: 'Connected via BlastBee cold email sequence. Director of Operations opened email 4 times and replied requesting demo.'
  },
  {
    id: 'lead-3',
    name: 'David Reynolds',
    company: 'CloudForge Labs',
    city: 'Dallas, TX',
    industry: 'B2B SaaS',
    channel: 'Upwork',
    targetService: 'React 18 & Node.js API Migration',
    value: '$5,200',
    status: 'Replied',
    assignedTo: 'Shraddha Dipak Dhepe',
    assignedEmail: 'shraddhadhepe610@gmail.com',
    createdAt: '2026-10-31',
    notes: 'Submitted customized Upwork proposal with GitHub code sample. CTO replied: interested in 2-month dedicated sprint support.'
  },
  {
    id: 'lead-4',
    name: 'Elena Rostova',
    company: 'Veritas Financial Advisory',
    city: 'Houston, TX',
    industry: 'FinTech / Advisory',
    channel: 'LinkedIn',
    targetService: 'NovaTax Client Portal Integration',
    value: '$6,000',
    status: 'Meeting Scheduled',
    assignedTo: 'Shraddha Dipak Dhepe',
    assignedEmail: 'shraddhadhepe610@gmail.com',
    createdAt: '2026-10-30',
    notes: 'InMail conversation initiated. Zoom discovery demo call booked for Thursday 3:00 PM EST.'
  },
  {
    id: 'lead-5',
    name: 'Robert Sterling',
    company: 'Sterling Dental Group',
    city: 'San Antonio, TX',
    industry: 'Dental Care',
    channel: 'Website Inbound',
    targetService: 'Custom Web Booking & Online Payments',
    value: '$2,900',
    status: 'Proposal Sent',
    assignedTo: 'Shital Kantilal Bhade',
    assignedEmail: 'shitalbhade74@gmail.com',
    createdAt: '2026-10-29',
    notes: 'Inbound quote request received via Aparaitech website. Detailed architecture proposal sent. Follow-up call scheduled.'
  },
  {
    id: 'lead-6',
    name: 'Michael Chang',
    company: 'Pacific Heights Retail',
    city: 'San Jose, CA',
    industry: 'E-Commerce / Retail',
    channel: 'Upwork',
    targetService: 'Custom Multi-Store B2B Portal',
    value: '$5,000',
    status: 'Closed Won',
    assignedTo: 'Shital Kantilal Bhade',
    assignedEmail: 'shitalbhade74@gmail.com',
    createdAt: '2026-10-26',
    notes: 'Contract signed via Upwork enterprise! Advance milestone paid. Software engineering sprint started.'
  },
  {
    id: 'lead-7',
    name: 'Amanda Brooks',
    company: 'Alamo Valley Properties',
    city: 'New Braunfels, TX',
    industry: 'Real Estate',
    channel: 'Cold Email',
    targetService: 'Property Listing CMS & Automated Lead Capture',
    value: '$3,200',
    status: 'Sourced',
    assignedTo: 'Dnyaneshwari Dandagawhal',
    assignedEmail: 'dnyaneshwarirsd@gmail.com',
    createdAt: '2026-11-01',
    notes: 'Identified 12 agent team without automated CRM. Preparing personalized BlastBee sequence.'
  },
  {
    id: 'lead-8',
    name: 'Carlos Mendez',
    company: 'BioTech Precision Labs',
    city: 'Austin, TX',
    industry: 'Biotech & Research',
    channel: 'LinkedIn',
    targetService: 'Lab Sample Tracking & Barcode Scanner App',
    value: '$6,500',
    status: 'Connected',
    assignedTo: 'Dnyaneshwari Dandagawhal',
    assignedEmail: 'dnyaneshwarirsd@gmail.com',
    createdAt: '2026-10-31',
    notes: 'VP of Engineering accepted LinkedIn connection. Sent case study on NexaAI data extraction engine.'
  }
];

export const INITIAL_EOD_REPORTS = [
  {
    id: 'EOD-20261102-101',
    date: '2026-11-02',
    engineerName: 'Ashvini Sanjay Rajput',
    engineerId: 'AP7096',
    commitLink: 'https://github.com/aparaitech-org/novatax/commit/7a8f9c1e2d',
    project: 'NovaTax (US Tax & Compliance Engine)',
    blockers: 'None. Integrated IRS e-file XML generator schema.',
    morningSprintDone: true,
    leadsSourced: 4,
    clientsConnected: 24,
    connectionChannels: ['LinkedIn', 'Cold Email'],
    positiveReplies: 2,
    clientNotes: 'Connected with 24 CTOs on LinkedIn Sales Nav and BlastBee. Sarah Jenkins from Hill Country Freight replied for dispatch app.',
    submittedAt: '04:48 PM',
    status: 'Approved',
    managerComment: 'Verified commit link and B2B client connections. Good progress on Texas freight prospect. - Anurag Nand (TL)'
  },
  {
    id: 'EOD-20261102-102',
    date: '2026-11-02',
    engineerName: 'Shraddha Dipak Dhepe',
    engineerId: 'AP7092',
    commitLink: 'https://github.com/aparaitech-org/blastbee/commit/b4d8e90a2f',
    project: 'BlastBee (B2B Email & Outreach Automation)',
    blockers: 'SMTP rate limit test on AWS SES sandbox resolved.',
    morningSprintDone: true,
    leadsSourced: 3,
    clientsConnected: 21,
    connectionChannels: ['LinkedIn', 'Upwork'],
    positiveReplies: 1,
    clientNotes: 'Elena Rostova (Veritas Financial) confirmed Zoom discovery call for Thursday 3:00 PM EST.',
    submittedAt: '04:52 PM',
    status: 'Approved',
    managerComment: 'Discovery call verified. Ensure NovaTax demo deck is reviewed prior to Zoom. - Anurag Nand (TL)'
  },
  {
    id: 'EOD-20261102-103',
    date: '2026-11-02',
    engineerName: 'Shital Kantilal Bhade',
    engineerId: 'AP7094',
    commitLink: 'https://github.com/aparaitech-org/aparaitech-hrms/commit/6c3e2189d0',
    project: 'Aparaitech HRMS & Growth Terminal',
    blockers: 'Optimized PostgreSQL connection pool for peak hours.',
    morningSprintDone: true,
    leadsSourced: 5,
    clientsConnected: 26,
    connectionChannels: ['Upwork', 'Website Inbound'],
    positiveReplies: 2,
    clientNotes: 'Sterling Dental Group proposal under review. Follow-up scheduled for contract signing.',
    submittedAt: '04:55 PM',
    status: 'Approved',
    managerComment: 'Solid performance. Closed won deal pipeline looks strong for this week. - Anurag Nand (TL)'
  },
  {
    id: 'EOD-20261102-104',
    date: '2026-11-02',
    engineerName: 'Dnyaneshwari Dandagawhal',
    engineerId: 'AP7089',
    commitLink: 'https://github.com/aparaitech-org/nexa-ai/commit/9f018a3d4e',
    project: 'NexaAI (Custom Autonomous AI Agents)',
    blockers: 'Need assistance with Python Fastify async thread worker.',
    morningSprintDone: true,
    leadsSourced: 2,
    clientsConnected: 18,
    connectionChannels: ['LinkedIn', 'Cold Email'],
    positiveReplies: 1,
    clientNotes: 'Carlos Mendez (BioTech Precision Labs) connected on LinkedIn. Shared case study.',
    submittedAt: '04:57 PM',
    status: 'Under Review',
    managerComment: 'Target 3+ leads sourced per day to clear PIP threshold. Scheduled 15-min tech support on Fastify worker tomorrow 9:30 AM. - Anurag Nand (TL)'
  }
];

export const SCHEDULE_RULES = [
  {
    time: '09:00 AM',
    title: 'Biometric Face Attendance (Strict)',
    desc: 'Mandatory face verification & geo-punch on office network before 09:00 AM sharp.',
    icon: 'fa-camera'
  },
  {
    time: '09:00 AM – 01:00 PM',
    title: 'Software Development Sprint (50%)',
    desc: 'Core feature coding, React/Node development, and GitHub commits pushed before 01:00 PM.',
    icon: 'fa-laptop-code'
  },
  {
    time: '01:00 PM – 01:45 PM',
    title: 'Lunch & Screen Break',
    desc: 'Recharge and step away from terminals. Zero meetings or client calls scheduled.',
    icon: 'fa-utensils'
  },
  {
    time: '01:45 PM – 04:30 PM',
    title: 'B2B Lead Generation & Client Connections (50%)',
    desc: 'Target outreach via LinkedIn Sales Nav, Upwork proposals, and BlastBee cold email. No telecalling.',
    icon: 'fa-bullseye'
  },
  {
    time: '04:30 PM – 05:00 PM',
    title: 'Daily EOD Report Submission',
    desc: 'Log dev commits, client connections, and positive replies. Submission strictly locked at 05:00 PM.',
    icon: 'fa-file-invoice'
  },
  {
    time: '05:00 PM',
    title: 'Shift Logout',
    desc: 'Biometric punch-out on terminal and logout.',
    icon: 'fa-right-from-bracket'
  }
];
