export const PROFILE = {
  firstName: 'ADITHYA',
  lastName: 'SHETTY',
  fullName: 'Adithya A Shetty',
  eyebrow: 'CSE ’29 · GDG TECH TEAM · NUCLEUS SJEC · MANGALURU',
  role: 'CSE Undergrad ’29 · IDEASPARK 2026 Winner · Intermediate Builder',
  location: 'Mangaluru, Karnataka, India',
  college: 'St. Joseph Engineering College (Autonomous)',
  email: 'adithyaashetty2007@gmail.com',
  github: 'https://github.com/adithyaashetty2007-a11y',
  linkedin: 'https://www.linkedin.com/in/adithya-a-shetty-421097382/',
  languages: ['English', 'Kannada', 'Hindi'],
  avatar: './avatar.jpg',
  heroSummary:
    'I am an intermediate CSE student at SJEC Mangaluru — not an expert yet. My base is C, C++, Java, Python, HTML & CSS, and I am learning to use AI properly as a builder tool to ship real projects while actually understanding how they work.',
};

export const TERMINAL_LINES = [
  { cmd: 'whoami', out: 'Adithya A Shetty // Intermediate CSE Student @ SJEC' },
  { cmd: 'cat roles.txt', out: '→ GDG on Campus SJEC — Technical Team Member' },
  { cmd: 'cat awards.txt', out: '★ IDEASPARK 2026 Winner — Team MORTAL (₹8,000)' },
  { cmd: 'ls core_skills/', out: 'C  C++  Java  Python  HTML  CSS  OOP  DSA' },
  { cmd: 'status --mindset', out: 'STILL LEARNING · USING AI RESPONSIBLY' },
];

export const MARQUEE_ITEMS = [
  'IDEASPARK 2026 WINNER',
  'GDG ON CAMPUS SJEC',
  'C · C++ · JAVA · PYTHON',
  'HTML & CSS',
  'PROOFANCHOR',
  'GRAMROZGAR',
  'COLLEGE AGENT',
  'OPENCV & YOLOV8',
  'SAHYADRI HACKATHON',
  'ORBIT ’26',
  'SMART INDIA HACKATHON',
  'CS50W · HARVARDX',
];

export const STATS = [
  { num: '01', label: 'IDEASPARK ’26', sub: 'Winner · ₹8,000 Prize' },
  { num: 'GDG', label: 'TECH TEAM', sub: 'GDG SJEC & Nucleus Member' },
  { num: '1K+', label: 'LINKEDIN', sub: '1,019 Followers' },
  { num: '06', label: 'CERTIFICATES', sub: 'CS50W · Cloud · Replit' },
];

export const PROJECT_CATEGORIES = [
  'ALL',
  'AI & VISION',
  'HACKATHONS',
  'CORE',
];

export const PROJECTS = [
  {
    id: 'proof-anchor',
    index: '01',
    title: 'ProofAnchor',
    eyebrow: 'Sahyadri Hackathon · Work In Progress',
    category: 'AI & VISION',
    featured: true,
    status: 'IN PROGRESS',
    year: '2026',
    tagline:
      'Currently working on this — a prototype exploring whether an image is original or edited after screenshots, crops, and compression. Still incomplete and actively being improved.',
    description:
      'An ongoing project for the Sahyadri Hackathon ("Proof That Survives the Screenshot" by EG). I am not a computer vision or forensics expert — I am using AI tools carefully to connect existing open-source models and learn how geometric matching, metadata checks, and honesty about limitations work together.',
    highlights: [
      'Currently in progress: wiring up existing tools like TruFor, Noiseprint++, SIFT + RANSAC, and basic JPEG/EXIF checks — still testing failure cases and accuracy.',
      'Exploring simple Ed25519 signing, SQLite logging, and watermarking with AI assistance to understand how provenance works end to end.',
      'Actively learning what forensic scores can and cannot prove instead of claiming certainty.',
    ],
    tags: ['WIP', 'PYTHON', 'FASTAPI', 'REACT', 'OPENCV', 'AI-ASSISTED'],
    buildMode: 'In Progress · Intermediate · Using AI Properly',
    githubUrl: 'https://github.com/adithyaashetty2007-a11y/image_orig',
  },
  {
    id: 'gramrozgar',
    index: '02',
    title: 'GramRozgar',
    eyebrow: 'Smart India Hackathon · Learning Prototype',
    category: 'HACKATHONS',
    featured: false,
    year: '2026',
    tagline:
      'Team prototype for a Kannada & English business helper for rural entrepreneurs — built while learning to guide AI with deterministic rules instead of letting it guess numbers.',
    description:
      'Guided by a simple principle we wanted to test: "Data provides the evidence. Code performs the calculations. AI explains the results." As an intermediate learner, I used AI-assisted coding to help turn our idea into a working demo while keeping financial math strictly in code.',
    highlights: [
      'Explored Kannada & English voice input paired with simple formula-based EMI, gap, and surplus calculations.',
      'Added basic what-if checks (-20% revenue / +10% cost) to test whether an idea survives stress.',
      'Collected scheme links (PMEGP, MUDRA, PMFME, DAY-NRLM) to keep AI responses grounded.',
    ],
    tags: ['TYPESCRIPT', 'PYTHON', 'REACT', 'SIH', 'AI-ASSISTED'],
    buildMode: 'Intermediate Team Build · AI-Assisted',
    githubUrl: 'https://github.com/adithyaashetty2007-a11y/new-gramrozgar',
    secondaryUrl: 'https://github.com/adithyaashetty2007-a11y/GramRozgar-',
  },
  {
    id: 'college-agent',
    index: '03',
    title: 'College Agent',
    eyebrow: 'Voice AI · Experiment & Learning Build',
    category: 'AI & VISION',
    featured: false,
    year: '2026',
    tagline:
      'A learning experiment for a voice-based campus helper — trying out ChromaDB, Gemini API, and local speech tools with AI assistance.',
    description:
      'Built to learn how Retrieval-Augmented Generation (RAG) and voice pipelines fit together in practice. I am still improving my backend skills, so AI helped scaffold the pieces while I tested the campus Q&A flow and directions.',
    highlights: [
      'Tried out ChromaDB retrieval paired with Gemini API so answers come from college info instead of guesswork.',
      'Mapped simple room/block directions using a small structured graph.',
      'Experimented with microphone input and local ONNX speech output.',
    ],
    tags: ['PYTHON', 'RAG', 'CHROMADB', 'VOICE AI', 'AI-ASSISTED'],
    buildMode: 'Intermediate Experiment · AI-Assisted',
    githubUrl: 'https://github.com/adithyaashetty2007-a11y/college-agent',
  },
  {
    id: 'trace-nexora',
    index: '04',
    title: 'Trace-nexora',
    eyebrow: 'ORBIT ’26 · 65-Hour Hackathon',
    category: 'HACKATHONS',
    featured: false,
    year: '2026',
    tagline:
      'Team project sprint during ORBIT ’26 at SJEC — learning how to scope ideas, collaborate on Git, and build under time pressure.',
    description:
      'Participated in ORBIT ’26 (organized by NUCLEUS Club at SJEC Mangaluru) to get hands-on hackathon experience: framing a problem, taking mentor feedback, pushing commits as a team, and presenting before judges.',
    highlights: [
      '65-hour team learning sprint from idea discussion to demo pitch.',
      'Practiced Git workflows, branches, pull requests, and teamwork.',
    ],
    tags: ['HACKATHON', 'ORBIT ’26', 'GIT', 'TEAM LEARNING'],
    buildMode: 'Student Team Hackathon Sprint',
    githubUrl: 'https://github.com/adithyaashetty2007-a11y/Trace-nexora',
  },
  {
    id: 'traffic-density',
    index: '05',
    title: 'Traffic Density Estimator',
    eyebrow: 'Computer Vision · Guided Learning Build',
    category: 'AI & VISION',
    featured: false,
    year: '2026',
    tagline:
      'Intermediate Python + OpenCV project using pretrained YOLOv8 to count vehicles, classify traffic levels, and plot simple CSV logs.',
    description:
      'I did not train a model from scratch — I learned how to use the existing Ultralytics YOLOv8 model with OpenCV, Pandas, and Matplotlib to turn raw video frames into readable traffic counts and charts.',
    highlights: [
      'Used pretrained YOLOv8 with OpenCV to detect cars, buses, trucks, and motorcycles.',
      'Logged counts to CSV and plotted basic trend graphs with Pandas & Matplotlib.',
    ],
    tags: ['PYTHON', 'OPENCV', 'YOLOV8', 'PANDAS', 'BEGINNER-INT'],
    buildMode: 'Intermediate Learning Project · Python & CV',
    githubUrl: 'https://github.com/adithyaashetty2007-a11y',
  },
  {
    id: 'library-system',
    index: '06',
    title: 'Library Management System',
    eyebrow: 'Python OOP · Core Practice',
    category: 'CORE',
    featured: false,
    year: '2026',
    tagline:
      'Console-based library tracker built to practice Python OOP, classes, searching, and saving records to JSON.',
    description:
      'A straightforward core-fundamentals project to strengthen my own coding logic without heavy frameworks — managing books, members, and issue/return status cleanly in JSON files.',
    highlights: [
      'Practiced OOP classes, menu loops, searching, and issue/return workflows.',
      'Used local JSON file handling for persistent records.',
    ],
    tags: ['PYTHON', 'OOP', 'JSON', 'PRACTICE'],
    buildMode: 'Core Fundamentals · Hands-On Practice',
    githubUrl: 'https://github.com/adithyaashetty2007-a11y/LibraryManagementSystem',
  },
  {
    id: 'guess-my-number',
    index: '07',
    title: 'Guess My Number',
    eyebrow: 'Vanilla Web · Core Practice',
    category: 'CORE',
    featured: false,
    year: '2026',
    tagline:
      'Simple browser guessing game built while practicing HTML, CSS, and basic JavaScript DOM logic.',
    description:
      'A small, honest starter web project focused on layout styling, score updates, win/lose feedback, and resetting state cleanly — no frameworks.',
    highlights: [
      'Built directly with HTML, CSS, and basic JavaScript.',
      'Tracks current score, high score, and instant reset.',
    ],
    tags: ['HTML', 'CSS', 'JAVASCRIPT'],
    buildMode: 'Core Web Basics · Hands-On Practice',
    githubUrl: 'https://github.com/adithyaashetty2007-a11y/Guess-my-number',
  },
];

export const CORE_SKILLS = [
  { name: 'C', kind: 'LANG' },
  { name: 'C++', kind: 'LANG' },
  { name: 'Java', kind: 'LANG' },
  { name: 'Python', kind: 'LANG' },
  { name: 'HTML', kind: 'WEB' },
  { name: 'CSS', kind: 'WEB' },
  { name: 'OOP & DSA', kind: 'CORE' },
  { name: 'SQL (basics)', kind: 'DATA' },
  { name: 'JSON & File I/O', kind: 'CORE' },
  { name: 'Git & GitHub', kind: 'TOOL' },
  { name: 'VS Code', kind: 'TOOL' },
];

export const PROJECT_STACK = [
  { name: 'React', note: 'UI components & state' },
  { name: 'JS / TypeScript', note: 'Interactive web apps' },
  { name: 'Vite', note: 'Dev & bundling pipeline' },
  { name: 'FastAPI', note: 'Python REST backends' },
  { name: 'Node.js', note: 'Supporting runtimes' },
  { name: 'PyTorch', note: 'Pretrained ML inference' },
  { name: 'OpenCV', note: 'SIFT, RANSAC & CV' },
  { name: 'YOLOv8', note: 'Vehicle detection' },
  { name: 'ChromaDB RAG', note: 'Campus vector search' },
  { name: 'Pandas / Matplotlib', note: 'CSV logs & charts' },
];

export const JOURNEY = [
  {
    date: 'DEC 2026',
    tag: 'TECHNICAL TEAM',
    title: 'GDG on Campus SJEC — Technical Team',
    org: 'Google Developer Groups on Campus · SJEC Mangaluru',
    detail:
      'Shortlisted and welcomed to the GDG on Campus SJEC Technical Team to support developer workshops, events, and campus technical initiatives.',
    featured: true,
  },
  {
    date: 'NOV 2026',
    tag: 'WINNER · ₹8,000',
    title: 'IDEASPARK 2026 Winner · Team MORTAL',
    org: 'Entrepreneurship Expo · St. Joseph Engineering College',
    detail:
      'From an idea to an ₹8,000 win — won IDEASPARK 2026 with Team MORTAL at SJEC Mangaluru.',
    featured: true,
  },
  {
    date: 'SEP 2026',
    tag: 'HACKATHON',
    title: 'Campus AI Hackathon Experience',
    org: 'AgentBlazer Club · SJEC Mangaluru',
    detail:
      'Collaborated with teammates to prototype and pitch CampusAI during the college hackathon, building practical teamwork and presentation experience.',
    featured: false,
  },
  {
    date: 'MAR 2026',
    tag: 'COMPETITION',
    title: 'PROMPT OPS-2K26',
    org: 'The AgentBlazer Club × Cipher · SJEC Mangaluru',
    detail:
      'Participated in the prompt engineering event organized by the Department of CSE, AgentBlazer Club, and Cipher.',
    featured: false,
  },
  {
    date: 'COMPLETED',
    tag: 'INTERNSHIP',
    title: 'Web Development Intern',
    org: 'InAmigos',
    detail:
      'Hands-on internship exposure building practical web development workflows and delivering team tasks.',
    featured: false,
  },
  {
    date: '2026',
    tag: 'PARTNER',
    title: 'Internshala Student Partner',
    org: 'Internshala',
    detail:
      'Student representative connecting peers with internships, upskilling pathways, and career opportunities.',
    featured: false,
  },
  {
    date: '2026',
    tag: 'MORE SPRINTS',
    title: 'Additional Hackathons & Events',
    org: 'Sahyadri · ORBIT ’26 · SIH · Polaris × Replit',
    detail:
      'Built and learned across the Sahyadri Hackathon (ProofAnchor, WIP), ORBIT ’26 (65-hr Nucleus Club hackathon), Smart India Hackathon (GramRozgar), and the 36-Hour Vibeathon.',
    featured: false,
  },
];

export const EDUCATION = [
  {
    degree: 'B.E., Computer Science & Engineering',
    school: 'St. Joseph Engineering College (Autonomous), Mangaluru',
    period: '2025 – 2029 (Expected) · Semester III',
    score: 'SGPA · Sem 1: 7.2 · Sem 2: 8.05',
  },
  {
    degree: 'Pre-University (PCMC)',
    school: 'Viveka PU College, Kota, Udupi District',
    period: 'Completed',
    score: '80%',
  },
  {
    degree: 'Class X (CBSE)',
    school: 'GM Vidyanikethan Public School',
    period: 'Completed',
    score: '70%',
  },
];

export const CERTIFICATIONS = [
  { title: "CS50's Web Programming (CS50W)", issuer: 'HarvardX · edX' },
  { title: 'Introduction to Generative AI', issuer: 'Google Cloud' },
  { title: '2-Day Generative AI Mastermind', issuer: 'Outskill' },
  { title: 'AI Tools & Claude Workshop', issuer: 'be10x' },
  { title: 'Generative AI Workshop', issuer: 'Neo4j' },
  {
    title: '36-Hour Vibeathon',
    issuer: 'Polaris School of Technology × Replit',
    image: './vibeathon-cert.jpg',
  },
];

export const ABOUT_TABS = [
  {
    id: 'builder',
    label: 'THE BUILDER',
    heading: 'Not an expert yet — just building and learning consistently.',
    body: [
      'I am an intermediate Computer Science & Engineering student at St. Joseph Engineering College, Mangaluru, part of the GDG on Campus SJEC Technical Team and an IDEASPARK 2026 Winner with Team MORTAL.',
      'Most of my projects are works in progress and learning experiments. I like taking a real problem, trying to build a working version, finding where it breaks, and understanding one more layer each time.',
    ],
  },
  {
    id: 'ai',
    label: 'HOW I USE AI',
    heading: 'Using AI properly — not pretending I hand-wrote everything.',
    body: [
      'My own core foundation right now is C, C++, Java, Python, HTML, and CSS — plus OOP, basic DSA, JSON file handling, and Git.',
      'When I build bigger hackathon prototypes (like ProofAnchor, which is still in progress) using React, FastAPI, OpenCV, or existing ML models, I use AI as a learning and coding partner. I try to test honestly, note limitations, and understand what the code is doing instead of blindly copy-pasting.',
    ],
  },
  {
    id: 'next',
    label: 'WHAT’S NEXT',
    heading: 'Getting stronger at fundamentals, one build at a time.',
    body: [
      'Next up: finishing and testing ProofAnchor properly, practicing more Data Structures & Algorithms, writing more backend/web code myself, and contributing actively with the GDG on Campus SJEC Technical Team.',
      'Always happy to learn from seniors, teammates, internships, and hackathon collaborations.',
    ],
  },
];
