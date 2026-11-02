// State management and initial seed data for Full Stack Growth Engineers
// Initialized for Ashvini Rajput, Shraddha Dhepe, Dnyaneshwari Dandagawhal, and Shital Bhade
// Team Leader: Anurag Nand (TL of Growth Team)

export const GROWTH_TEAM_LEAD = {
  id: 'AP7017',
  name: 'Anurag Nand',
  email: 'anunand2004@gmail.com',
  role: 'Team Leader (Growth Team) & Admin',
  shift: 'Full Oversight',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
};

export const GROWTH_ENGINEERS = [
  {
    id: 'AP7096',
    name: 'Ashvini Sanjay Rajput',
    email: 'rajputaashu204@gmail.com',
    role: 'Full Stack Growth Engineer',
    designation: 'Growth Engineer (Dev & B2B)',
    shift: '09:00 AM - 05:00 PM',
    techStack: 'React, Node.js, Express, MongoDB, Tailwind',
    primaryProject: 'NovaTax (US Tax & Compliance Engine)',
    pipStatus: 'Safe',
    pipScore: 88,
    todayCommits: 2,
    todayLeads: 4,
    todayConnections: 6,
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
    designation: 'Growth Engineer (Dev & B2B)',
    shift: '09:00 AM - 05:00 PM',
    techStack: 'React, Node.js, REST APIs, PostgreSQL',
    primaryProject: 'BlastBee Outreach Automation Platform',
    pipStatus: 'Safe',
    pipScore: 84,
    todayCommits: 1,
    todayLeads: 3,
    todayConnections: 5,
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
    designation: 'Growth Engineer (Dev & B2B)',
    shift: '09:00 AM - 05:00 PM',
    techStack: 'Full Stack Web, Python, Fastify, MongoDB',
    primaryProject: 'NexaAI Agent & Document Extractor',
    pipStatus: 'Warning',
    pipScore: 68,
    todayCommits: 1,
    todayLeads: 2,
    todayConnections: 4,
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
    designation: 'Growth Engineer (Dev & B2B)',
    shift: '09:00 AM - 05:00 PM',
    techStack: 'React, Redux, Express, MongoDB Atlas',
    primaryProject: 'Aparaitech Client Portal & Webhooks',
    pipStatus: 'Safe',
    pipScore: 91,
    todayCommits: 2,
    todayLeads: 5,
    todayConnections: 7,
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

// Software Dev Tasks for Growth Engineers (Dev Sprint Section)
export const INITIAL_GROWTH_TASKS = [
  {
    id: 'TSK-DEV-101',
    title: 'Stripe Webhook Listener & State Tax Calculator',
    project: 'NovaTax (US Tax & Compliance Engine)',
    assignedTo: 'Ashvini Sanjay Rajput',
    assignedEmail: 'rajputaashu204@gmail.com',
    priority: 'High',
    status: 'In Progress',
    commitLink: 'https://github.com/aparaitech-org/novatax-core/commit/a8f219b',
    dueDate: '2026-11-04',
    description: 'Implement secure HMAC-SHA256 signature verification for incoming Stripe payment webhooks and trigger state-wise sales tax invoice dispatch.'
  },
  {
    id: 'TSK-DEV-102',
    title: 'Multi-Tenant Auth Token Refresh Interceptor',
    project: 'NovaTax (US Tax & Compliance Engine)',
    assignedTo: 'Ashvini Sanjay Rajput',
    assignedEmail: 'rajputaashu204@gmail.com',
    priority: 'Medium',
    status: 'To Do',
    commitLink: '',
    dueDate: '2026-11-06',
    description: 'Add Axios response interceptor to automatically renew expired JWT tokens using refresh token cookies.'
  },
  {
    id: 'TSK-DEV-103',
    title: 'SMTP Queue Worker & Bounce Back Rate Limiter',
    project: 'BlastBee (B2B Email & Outreach Automation)',
    assignedTo: 'Shraddha Dipak Dhepe',
    assignedEmail: 'shraddhadhepe610@gmail.com',
    priority: 'High',
    status: 'Completed',
    commitLink: 'https://github.com/aparaitech-org/blastbee/commit/7c32bf1',
    dueDate: '2026-11-02',
    description: 'Construct Redis BullMQ worker queue with jitter rate limiting to prevent Google Workspace SMTP spam triggers.'
  },
  {
    id: 'TSK-DEV-104',
    title: 'Apollo & LinkedIn Sourcing API Integration',
    project: 'BlastBee (B2B Email & Outreach Automation)',
    assignedTo: 'Shraddha Dipak Dhepe',
    assignedEmail: 'shraddhadhepe610@gmail.com',
    priority: 'Medium',
    status: 'In Progress',
    commitLink: '',
    dueDate: '2026-11-05',
    description: 'Integrate Apollo lead enrichment endpoint to append company size, revenue, and verified direct dial numbers.'
  },
  {
    id: 'TSK-DEV-105',
    title: 'PDF Medical Diagnostics OCR & Summary Parser',
    project: 'NexaAI (Custom Autonomous AI Agents)',
    assignedTo: 'Dnyaneshwari Dandagawhal',
    assignedEmail: 'dnyaneshwarirsd@gmail.com',
    priority: 'High',
    status: 'In Progress',
    commitLink: 'https://github.com/aparaitech-org/nexa-ai-agent/commit/4b81ef0',
    dueDate: '2026-11-04',
    description: 'Extract multi-page lab blood work PDF tables into structured JSON using LangChain and Gemini 1.5 Pro.'
  },
  {
    id: 'TSK-DEV-106',
    title: 'Custom Webhook Dispatcher & Client Lead Relay',
    project: 'Aparaitech Client Portal & Webhooks',
    assignedTo: 'Shital Kantilal Bhade',
    assignedEmail: 'shitalbhade74@gmail.com',
    priority: 'High',
    status: 'Completed',
    commitLink: 'https://github.com/aparaitech-org/client-portal/commit/9e14cc2',
    dueDate: '2026-11-02',
    description: 'Build real-time websocket and webhook dispatch pipeline when client schedules discovery calls.'
  }
];

// How Clients Connected Today (The Partial BDA / Lead Generation Feed - NO cold calling)
export const INITIAL_CLIENT_CONNECTIONS = [
  {
    id: 'conn-101',
    clientName: 'Dr. Marcus Vance',
    clientTitle: 'Managing Partner & Chief of Surgery',
    company: 'Austin Premier Orthopedics',
    city: 'Austin, TX',
    channel: 'LinkedIn InMail',
    targetService: 'Custom Patient Intake & HIPAA Cloud Portal',
    status: 'Connected',
    connectedAt: '10:45 AM',
    engineerName: 'Ashvini Sanjay Rajput',
    engineerId: 'AP7096',
    notes: 'Accepted LinkedIn connection request. Replied asking for HIPAA compliance certification and demo video.'
  },
  {
    id: 'conn-102',
    clientName: 'Sarah Jenkins',
    clientTitle: 'Operations Director',
    company: 'Hill Country Freight & Logistics',
    city: 'New Braunfels, TX',
    channel: 'Personalized Cold Email (BlastBee)',
    targetService: 'Fleet Tracking & Dispatch Mobile Web App',
    status: 'Replied',
    connectedAt: '11:30 AM',
    engineerName: 'Ashvini Sanjay Rajput',
    engineerId: 'AP7096',
    notes: 'Responded to 2nd email sequence. Looking to replace legacy spreadsheets with real-time driver mobile app.'
  },
  {
    id: 'conn-103',
    clientName: 'David Reynolds',
    clientTitle: 'VP of Engineering',
    company: 'CloudForge Labs',
    city: 'Dallas, TX',
    channel: 'Upwork Custom Proposal',
    targetService: 'React 18 & Node.js API Migration',
    status: 'Replied',
    connectedAt: '02:15 PM',
    engineerName: 'Shraddha Dipak Dhepe',
    engineerId: 'AP7092',
    notes: 'Messaged on Upwork room: invited to 30-min technical screening call on Thursday.'
  },
  {
    id: 'conn-104',
    clientName: 'Elena Rostova',
    clientTitle: 'Chief Technology Officer',
    company: 'Veritas Financial Advisory',
    city: 'Houston, TX',
    channel: 'LinkedIn Sales Navigator',
    targetService: 'NovaTax Client Portal Integration',
    status: 'Meeting Booked',
    connectedAt: '03:00 PM',
    engineerName: 'Shraddha Dipak Dhepe',
    engineerId: 'AP7092',
    notes: 'Booked discovery Zoom demo through Calendly for Nov 5 at 3:00 PM EST.'
  },
  {
    id: 'conn-105',
    clientName: 'Robert Sterling',
    clientTitle: 'Practice Owner',
    company: 'Sterling Dental Group',
    city: 'San Antonio, TX',
    channel: 'Direct Website Lead Form',
    targetService: 'Custom Web Booking & Online Payments',
    status: 'Proposal Sent',
    connectedAt: '03:45 PM',
    engineerName: 'Shital Kantilal Bhade',
    engineerId: 'AP7094',
    notes: 'Sent final contract and milestone breakdown. Expecting 50% advance deposit.'
  },
  {
    id: 'conn-106',
    clientName: 'Michael Chang',
    clientTitle: 'Head of Digital Commerce',
    company: 'Pacific Heights Retail',
    city: 'San Jose, CA',
    channel: 'LinkedIn Connection & Chat',
    targetService: 'Custom Multi-Store B2B Portal',
    status: 'Meeting Booked',
    connectedAt: '04:15 PM',
    engineerName: 'Shital Kantilal Bhade',
    engineerId: 'AP7094',
    notes: 'Agreed to scope presentation. Discussed $5,000 budget for phase 1 prototype.'
  },
  {
    id: 'conn-107',
    clientName: 'Amanda Brooks',
    clientTitle: 'Broker & Agency Founder',
    company: 'Alamo Valley Properties',
    city: 'New Braunfels, TX',
    channel: 'Personalized Cold Email (BlastBee)',
    targetService: 'Custom Property Listing & CRM',
    status: 'Message Sent',
    connectedAt: '04:20 PM',
    engineerName: 'Dnyaneshwari Dandagawhal',
    engineerId: 'AP7089',
    notes: 'Cold email pitch sent with portfolio of custom real estate portals.'
  }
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
    title: 'B2B Client Outreach & Sourcing (50%)',
    desc: 'High-intent client connections: LinkedIn InMail, Cold Email sequences (BlastBee), Upwork custom proposals.',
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
