// State management and initial seed data for Full Stack Growth Engineers
// Initialized for Ashvini Rajput, Shraddha Dhepe, Dnyaneshwari Dandagawhal, and Shital Bhade

export const GROWTH_ENGINEERS = [
  {
    id: 'AP7096',
    name: 'Ashvini Sanjay Rajput',
    email: 'rajputaashu204@gmail.com',
    role: 'Full Stack Growth Engineer',
    shift: '09:00 AM - 05:00 PM',
    techStack: 'React, Node.js, Express, MongoDB, Tailwind',
    primaryProject: 'NovaTax & AI Compliance Engine',
    pipStatus: 'Safe',
    pipScore: 88,
    todayCommits: 2,
    todayLeads: 4,
    todayOutreach: 22,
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
    primaryProject: 'BlastBee Outreach Automation Platform',
    pipStatus: 'Safe',
    pipScore: 84,
    todayCommits: 1,
    todayLeads: 3,
    todayOutreach: 20,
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
    primaryProject: 'NexaAI Agent & Document Extractor',
    pipStatus: 'Warning',
    pipScore: 68,
    todayCommits: 1,
    todayLeads: 2,
    todayOutreach: 16,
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
    primaryProject: 'Aparaitech Client Portal & Webhooks',
    pipStatus: 'Safe',
    pipScore: 91,
    todayCommits: 2,
    todayLeads: 5,
    todayOutreach: 25,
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

export const INITIAL_LEADS = [
  {
    id: 'lead-1',
    name: 'Dr. Marcus Vance',
    company: 'Austin Premier Orthopedics',
    city: 'Austin, TX',
    industry: 'Healthcare & Clinics',
    targetService: 'Custom Patient Intake & EHR Portal',
    value: '$4,500',
    status: 'Sourced',
    assignedTo: 'Ashvini Sanjay Rajput',
    assignedEmail: 'rajputaashu204@gmail.com',
    createdAt: '2026-10-31',
    notes: 'Needs HIPAA compliant patient registration and automated reminder system.'
  },
  {
    id: 'lead-2',
    name: 'Sarah Jenkins',
    company: 'Hill Country Freight & Logistics',
    city: 'New Braunfels, TX',
    industry: 'Logistics & Supply Chain',
    targetService: 'Fleet Tracking & Dispatch Mobile Web App',
    value: '$3,800',
    status: 'Contacted',
    assignedTo: 'Ashvini Sanjay Rajput',
    assignedEmail: 'rajputaashu204@gmail.com',
    createdAt: '2026-10-30',
    notes: 'Sent cold email via BlastBee sequence referencing 8 open dispatcher roles.'
  },
  {
    id: 'lead-3',
    name: 'David Reynolds',
    company: 'CloudForge Labs',
    city: 'Dallas, TX',
    industry: 'B2B SaaS',
    targetService: 'React 18 & Node.js API Migration',
    value: '$5,200',
    status: 'Replied',
    assignedTo: 'Shraddha Dipak Dhepe',
    assignedEmail: 'shraddhadhepe610@gmail.com',
    createdAt: '2026-10-29',
    notes: 'CTO replied: interested in 2-month dedicated sprint support.'
  },
  {
    id: 'lead-4',
    name: 'Elena Rostova',
    company: 'Veritas Financial Advisory',
    city: 'Houston, TX',
    industry: 'FinTech / Advisory',
    targetService: 'NovaTax Client Portal Integration',
    value: '$6,000',
    status: 'Meeting Scheduled',
    assignedTo: 'Shraddha Dipak Dhepe',
    assignedEmail: 'shraddhadhepe610@gmail.com',
    createdAt: '2026-10-28',
    notes: 'Zoom discovery call booked for Thursday 3:00 PM EST.'
  },
  {
    id: 'lead-5',
    name: 'Robert Sterling',
    company: 'Sterling Dental Group',
    city: 'San Antonio, TX',
    industry: 'Dental Care',
    targetService: 'Custom Web Booking & Online Payments',
    value: '$2,900',
    status: 'Proposal Sent',
    assignedTo: 'Shital Kantilal Bhade',
    assignedEmail: 'shitalbhade74@gmail.com',
    createdAt: '2026-10-27',
    notes: 'Detailed scope of work sent. Follow-up call scheduled for contract signing.'
  },
  {
    id: 'lead-6',
    name: 'Michael Chang',
    company: 'Pacific Heights Retail',
    city: 'San Jose, CA',
    industry: 'E-Commerce / Retail',
    targetService: 'Custom Multi-Store B2B Portal',
    value: '$5,000',
    status: 'Closed Won',
    assignedTo: 'Shital Kantilal Bhade',
    assignedEmail: 'shitalbhade74@gmail.com',
    createdAt: '2026-10-24',
    notes: 'Advance milestone paid! Engineering sprint kicked off.'
  },
  {
    id: 'lead-7',
    name: 'Amanda Brooks',
    company: 'Alamo Valley Properties',
    city: 'New Braunfels, TX',
    industry: 'Real Estate',
    targetService: 'Custom Property Listing & CRM',
    value: '$3,200',
    status: 'Sourced',
    assignedTo: 'Dnyaneshwari Dandagawhal',
    assignedEmail: 'dnyaneshwarirsd@gmail.com',
    createdAt: '2026-11-01',
    notes: 'Scraped from Google Maps (high ratings, no web portal).'
  },
  {
    id: 'lead-8',
    name: 'Jason Meyer',
    company: 'NexaHealth Diagnostics',
    city: 'Austin, TX',
    industry: 'Healthcare & Diagnostics',
    targetService: 'AI Lab Results Parser (NexaAI)',
    value: '$4,800',
    status: 'Contacted',
    assignedTo: 'Dnyaneshwari Dandagawhal',
    assignedEmail: 'dnyaneshwarirsd@gmail.com',
    createdAt: '2026-10-31',
    notes: 'Pitch sent highlighting automated PDF lab test extraction.'
  }
];

export const INITIAL_EOD_REPORTS = [
  {
    id: 'EOD-20261102-01',
    date: '2026-11-02',
    engineerName: 'Ashvini Sanjay Rajput',
    engineerId: 'AP7096',
    commitLink: 'https://github.com/aparaitech-org/novatax-core/commit/a8f219b',
    project: 'NovaTax (US Tax & Compliance Engine)',
    blockers: 'None. Integrated Stripe webhook listener for instant tax calculation.',
    morningSprintDone: true,
    leadsSourced: 4,
    outreachSent: 22,
    positiveReplies: 1,
    clientNotes: 'Connected with Hill Country Logistics director. Interested in demo.',
    submittedAt: '04:42 PM',
    status: 'Approved',
    managerComment: 'Great commit quality. Excellent outreach numbers.'
  },
  {
    id: 'EOD-20261102-02',
    date: '2026-11-02',
    engineerName: 'Shital Kantilal Bhade',
    engineerId: 'AP7094',
    commitLink: 'https://github.com/aparaitech-org/client-portal/commit/9e14cc2',
    project: 'Aparaitech Client Portal & Webhooks',
    blockers: 'Minor CORS issue on test webhook staging, resolved by noon.',
    morningSprintDone: true,
    leadsSourced: 5,
    outreachSent: 25,
    positiveReplies: 2,
    clientNotes: 'Sterling Dental agreed to proposal terms. Expecting advance payment.',
    submittedAt: '04:49 PM',
    status: 'Approved',
    managerComment: 'Superb work closing Sterling Dental. Keep it up.'
  },
  {
    id: 'EOD-20261101-01',
    date: '2026-11-01',
    engineerName: 'Shraddha Dipak Dhepe',
    engineerId: 'AP7092',
    commitLink: 'https://github.com/aparaitech-org/blastbee/commit/7c32bf1',
    project: 'BlastBee (B2B Email & Outreach Automation)',
    blockers: 'SMTP rate limits on secondary Gmail pool; migrated to SendGrid API.',
    morningSprintDone: true,
    leadsSourced: 3,
    outreachSent: 20,
    positiveReplies: 1,
    clientNotes: 'CloudForge Labs CTO agreed to 30-min discovery call.',
    submittedAt: '04:38 PM',
    status: 'Approved',
    managerComment: 'Good fallback to SendGrid. Discovery call scheduled nicely.'
  },
  {
    id: 'EOD-20261101-02',
    date: '2026-11-01',
    engineerName: 'Dnyaneshwari Dandagawhal',
    engineerId: 'AP7089',
    commitLink: 'https://github.com/aparaitech-org/nexa-ai-agent/commit/4b81ef0',
    project: 'NexaAI (Custom Autonomous AI Agents)',
    blockers: 'LangChain prompt context length exceeded on 12-page medical reports.',
    morningSprintDone: true,
    leadsSourced: 2,
    outreachSent: 16,
    positiveReplies: 0,
    clientNotes: 'Reached out to 16 San Antonio dental clinics via Google Maps phone pitch.',
    submittedAt: '04:55 PM',
    status: 'Under Review',
    managerComment: 'Outreach volume was 16 (target is 20+). Please increase morning velocity.'
  }
];

export const SCHEDULE_RULES = [
  {
    time: '09:00 AM',
    title: 'Biometric Face Punch (Strict)',
    desc: 'Mandatory face recognition check-in on the portal. Late punch post 9:15 AM marked as Half Day.',
    type: 'attendance',
    icon: 'fa-fingerprint'
  },
  {
    time: '09:00 AM – 01:00 PM',
    title: 'Software Dev Sprint (50%)',
    desc: 'Deep focus coding on assigned core product. Mandatory GitHub commit pushed before 1:00 PM.',
    type: 'dev',
    icon: 'fa-laptop-code'
  },
  {
    time: '01:00 PM – 01:45 PM',
    title: 'Lunch & Recharge Break',
    desc: 'Mandatory break to disconnect, eat lunch, and prepare for afternoon client outreach.',
    type: 'break',
    icon: 'fa-utensils'
  },
  {
    time: '01:45 PM – 04:30 PM',
    title: 'B2B Client Outreach (50%)',
    desc: 'Active lead sourcing & pitching: 20+ personalized emails, 5 Upwork/Freelancer bids, 10 Google Maps calls.',
    type: 'growth',
    icon: 'fa-bullseye'
  },
  {
    time: '04:30 PM – 05:00 PM',
    title: 'Dual-Track EOD Reporting',
    desc: 'Submit daily GitHub commit proof & B2B lead counts on portal. Form strictly locks at 5:00 PM.',
    type: 'report',
    icon: 'fa-clipboard-check'
  },
  {
    time: '05:00 PM',
    title: 'Official Logout',
    desc: 'Biometric face punch checkout. Zero early logouts permitted.',
    type: 'attendance',
    icon: 'fa-door-open'
  }
];
