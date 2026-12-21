export type SpecimenId =
  | 'sheniuni'
  | 'ochopintre'
  | 'stabilizer'
  | 'dispenser'
  | 'drone'
  | 'chemiuni'
  | 'darge'
  | 'blacklion';

export interface ProjectSpecimen {
  id: SpecimenId;
  index: string;
  code: string;
  category: 'SOFTWARE' | 'HARDWARE';
  title: string;
  tagline: string;
  year: string;
  whereBuilt: string;
  status: string;
  metric?: string;
  whatItIs: string;
  whyBuilt: string;
  architectureNote: string;
  stack: string[];
  liveUrl?: string;
  githubUrl?: string;
  secondaryGithubUrl?: { label: string; url: string };
}

export const PROFILE = {
  name: 'Dachi Gulua',
  handle: 'olezazza',
  location: 'Tbilisi, Georgia',
  coordinates: '41.7151° N, 44.8271° E',
  github: 'https://github.com/olezazza',
  headline: 'Backend systems, real hardware, and products people actually use.',
  subhead:
    'Java & Spring backend developer and self-driven builder in Tbilisi. I build software that reaches real users, hardware that solves real human problems, and whatever else is worth making.',
};

export const SPECIMENS: ProjectSpecimen[] = [
  {
    id: 'sheniuni',
    index: '01',
    code: 'SW-01 // FLAGSHIP',
    category: 'SOFTWARE',
    title: 'SheniUni',
    tagline: 'University admissions & discovery platform for Georgian high-schoolers.',
    year: '2025–2026',
    whereBuilt: 'Tbilisi, Georgia · Evolved from Hacktoberfest (ChemiUni) & Terminal CLI',
    status: 'LIVE IN PRODUCTION',
    metric: '3,500+ RUNS · ~800 REGISTERED USERS',
    whatItIs:
      'My first serious production product — a live web platform helping high-school students across Georgia explore universities and estimate admissions chances based on their expected Erovnulebi national exam scores and personal interests.',
    whyBuilt:
      'After testing the idea at Hacktoberfest with ChemiUni, we saw how badly Georgian students needed a clear local tool instead of digging through messy spreadsheets and rumors. I started by coding a raw terminal admissions calculator (erovnulebi-calculator2026), kept refining it, turned it into a full web app, and shipped it to real students — hitting 3,500+ uses and nearly 800 registered accounts.',
    architectureNote:
      'Originated as the open-source CLI scoring tool (erovnulebi-calculator2026), then rebuilt into a full web platform with user accounts, admissions scoring logic, and ongoing product iterations. Production repo is private.',
    stack: ['Web Platform', 'Scoring Engine', 'User Accounts', 'CLI Origin', 'Georgia EdTech'],
    liveUrl: 'https://sheniuni.ge',
    secondaryGithubUrl: {
      label: 'Origin CLI Repo',
      url: 'https://github.com/olezazza/erovnulebi-calculator2026',
    },
  },
  {
    id: 'ochopintre',
    index: '02',
    code: 'SW-02 // INSTRUMENT',
    category: 'SOFTWARE',
    title: 'Ochopintre',
    tagline: 'Webcam-powered gesture beatmaker & mixer — make music with bare hands.',
    year: '2026',
    whereBuilt: 'Personal Creative Build · Tbilisi',
    status: 'LIVE EXPERIMENT',
    metric: 'ZERO-TOUCH CAM BEATMAKER',
    whatItIs:
      'A browser-based musical instrument that uses your laptop webcam to track hand movements and gestures in real time — letting you trigger drums, layer rhythms, and mix beats purely by moving your hands in the air.',
    whyBuilt:
      'Named after Ochopintre, the Georgian mythological spirit of the wild. I built it purely for the thrill of pushing what a browser and a normal webcam can do — turning thin air into a tactile beat machine with no MIDI controller required.',
    architectureNote:
      'Real-time camera hand-tracking pipeline wired straight to live browser audio synthesis and rhythmic mixing.',
    stack: ['Computer Vision', 'Hand Tracking', 'Web Audio', 'Real-Time DSP', 'JavaScript'],
    liveUrl: 'https://olezazza.github.io/ochopintre_cam_beatmaker/',
    githubUrl: 'https://github.com/olezazza/ochopintre_cam_beatmaker',
  },
  {
    id: 'darge',
    index: '03',
    code: 'SW-03 // GARDEN APP',
    category: 'SOFTWARE',
    title: 'DARGE',
    tagline: 'A playful companion platform for beginner gardeners.',
    year: 'EARLY BUILD',
    whereBuilt: 'Independent Early Software Project · Tbilisi',
    status: 'OPEN SOURCE',
    metric: 'FIRST FULL WEB PLATFORM',
    whatItIs:
      'A web platform designed for first-time gardeners to track their plants, organize garden plots, and stay on top of watering and care routines without getting overwhelmed.',
    whyBuilt:
      'One of the very first full software products I built from scratch. Starting a garden shouldn’t feel like memorizing a textbook — I wanted to make growing your own plants approachable, organized, and genuinely fun.',
    architectureNote:
      'Full web frontend & plant-care management workflow built to make garden tracking visual and beginner-friendly.',
    stack: ['Web Development', 'UI / UX', 'Garden Management', 'Open Source'],
    githubUrl: 'https://github.com/olezazza/DARGE-Web',
  },
  {
    id: 'blacklion',
    index: '04',
    code: 'SW-04 // CAPSTONE',
    category: 'SOFTWARE',
    title: 'Black Lion Rugby',
    tagline: 'Club web platform built for Georgia’s premier rugby team.',
    year: 'TBC TECHSCHOOL',
    whereBuilt: 'TBC TechSchool · Python Backend Final Project',
    status: 'FINAL CAPSTONE',
    metric: 'CERTIFIED BACKEND CAPSTONE',
    whatItIs:
      'A dedicated web platform built for Black Lion, Georgia’s flagship professional rugby club — bringing club info, roster structure, and fan-facing pages together under a structured backend.',
    whyBuilt:
      'Built as my final graduation project for the TBC TechSchool Backend Development with Python course. Even though it never went to official production, shipping it from database schema to live pages locked in my backend engineering fundamentals.',
    architectureNote:
      'Python-backed web application architected end-to-end as the TBC TechSchool Python Backend capstone.',
    stack: ['Python Backend', 'Web Architecture', 'Database Design', 'TBC TechSchool'],
    githubUrl: 'https://github.com/olezazza/black-lion-project',
  },
  {
    id: 'chemiuni',
    index: '05',
    code: 'SW-05 // ORIGIN',
    category: 'SOFTWARE',
    title: 'ChemiUni',
    tagline: 'The Hacktoberfest prototype that sparked SheniUni.',
    year: 'HACKTOBERFEST',
    whereBuilt: 'Hacktoberfest Hackathon · Team Build',
    status: 'LIVE PROTOTYPE',
    metric: '0 → 1 IDEA VALIDATION',
    whatItIs:
      'A student-focused mobile & web prototype helping high-schoolers explore university options and match programs to their interests.',
    whyBuilt:
      'We built ChemiUni under a Hacktoberfest sprint to see if students actually cared about smarter university discovery. Seeing how strong the idea was right after the hackathon convinced us to focus locally on Georgia and evolve it into SheniUni.',
    architectureNote:
      'Rapid web & mobile prototype shipped during Hacktoberfest to validate student onboarding and university matching.',
    stack: ['Web Prototype', 'Product Validation', 'Hacktoberfest', 'EdTech'],
    liveUrl: 'https://chemiuni.lovable.app/',
    githubUrl: 'https://github.com/olezazza/chemiuni-web',
  },
  {
    id: 'stabilizer',
    index: '06',
    code: 'HW-01 // ASSISTIVE',
    category: 'HARDWARE',
    title: 'Anti-Parkinson’s Stabilizer',
    tagline: 'Wearable active-stabilization device built to counter hand tremors.',
    year: 'HACKATHON',
    whereBuilt: 'Hardware Hackathon · Assistive Tech Prototype',
    status: 'HARDWARE PROTOTYPE',
    metric: 'ASSISTIVE MECHATRONICS',
    whatItIs:
      'A wearable physical device engineered to detect involuntary hand tremors in real time and actively counter-stabilize the hand so everyday motions become steady again.',
    whyBuilt:
      'Built for a hackathon with one goal: use engineering to directly help people. Watching how severely Parkinson’s tremors affect simple daily tasks pushed us to build a working stabilization prototype under hackathon time pressure.',
    architectureNote:
      'Closed-loop IMU/gyroscope tremor sensing driving counter-actuation mechanics inside a compact wearable rig.',
    stack: ['Embedded Systems', 'IMU / Gyroscope', 'Control Loop', 'Assistive Hardware', 'Hackathon'],
  },
  {
    id: 'drone',
    index: '07',
    code: 'HW-02 // FLIGHT',
    category: 'HARDWARE',
    title: 'Scratch-Built Quadcopter',
    tagline: 'Custom hardware drone wired, assembled, and tuned from parts.',
    year: 'PERSONAL BUILD',
    whereBuilt: 'Personal Hardware Workbench · Tbilisi',
    status: 'FLIGHT HARDWARE',
    metric: '4-ROTOR CUSTOM RIG',
    whatItIs:
      'A custom quadcopter drone assembled from individual frame parts, brushless motors, ESCs, and a flight controller — the real-life inspiration for the drone you’re flying right now.',
    whyBuilt:
      'Built purely for the fun and craft of hardware engineering. I wanted to understand power distribution, thrust, soldering, and flight stabilization by putting real hardware into the sky myself.',
    architectureNote:
      'Component-level frame assembly, power & ESC soldering, flight controller configuration, and stability tuning.',
    stack: ['Aerodynamics', 'Flight Controller', 'Soldering & Wiring', 'Hardware Craft'],
  },
  {
    id: 'dispenser',
    index: '08',
    code: 'HW-03 // HEALTH TECH',
    category: 'HARDWARE',
    title: 'Smart Pill Dispenser',
    tagline: 'Portable automated medication dispenser paired with its own companion app.',
    year: 'HACKATHON',
    whereBuilt: 'Hardware Hackathon · End-to-End IoT + Mobile App',
    status: 'HARDWARE + APP',
    metric: 'FULL IOT HEALTH SYSTEM',
    whatItIs:
      'A portable, multi-chamber automated smart pill dispenser linked to its own companion mobile app so patients never miss or double-dose their daily medication.',
    whyBuilt:
      'Built at a hackathon to help people — especially older adults and patients managing complex prescriptions. Combining physical servo-indexed compartments with a simple companion app turns medication adherence into something effortless and reliable.',
    architectureNote:
      'Rotary multi-chamber mechanical dispenser driven by embedded firmware and synchronized with a dedicated companion mobile app.',
    stack: ['IoT Hardware', 'Companion Mobile App', 'Servo Indexing', 'Embedded Firmware', 'Hackathon'],
  },
];

export const EDUCATION = [
  {
    period: 'CURRENTLY ENROLLED',
    institution: 'Skillwill College',
    program: 'Java & Spring Backend Development',
    detail:
      'Intensive backend engineering track focused on Java, Spring Boot, RESTful APIs, relational databases, and production-grade server architecture.',
    tag: 'PRIMARY TRACK',
  },
  {
    period: 'CURRENTLY ENROLLED',
    institution: 'TBC TechSchool',
    program: 'AI & Machine Learning',
    detail:
      'Studying core AI and machine learning principles — directly fueling my roadmap for intelligent student guidance systems.',
    tag: 'AI / ML',
  },
  {
    period: 'CERTIFIED',
    institution: 'TBC TechSchool',
    program: 'Backend Development with Python',
    detail:
      'Earned backend certification covering Python web services, data modeling, and shipping the Black Lion Rugby capstone project.',
    tag: 'CERTIFIED',
  },
];

export const ROADMAP = [
  {
    code: 'FUTURE-01',
    title: 'Taking SheniUni to the Next Level',
    horizon: 'NEXT IN GEORGIA',
    description:
      'SheniUni already proved the demand with 3,500+ uses and nearly 800 registered students. Next up: sharper admissions modeling, richer university insights, cleaner architecture, and making it the go-to companion for every high-school student in Georgia.',
  },
  {
    code: 'FUTURE-02',
    title: 'International AI College Counselor',
    horizon: 'GLOBAL MISSION',
    description:
      'Private international college counselors charge huge fees that lock talented students out of global universities. I’m developing an international AI-powered college counseling platform to give students who can’t afford private counselors the same strategic guidance, essay & profile direction, and university matching — so ambition, not money, decides their future.',
  },
];

export const STACK_GROUPS = [
  {
    label: 'BACKEND CORE',
    items: ['Java', 'Spring Boot', 'Python', 'REST APIs', 'SQL & Data Modeling', 'CLI Tooling'],
  },
  {
    label: 'AI & FRONTIER',
    items: ['AI & Machine Learning', 'Computer Vision', 'AI Product Design', 'Applied EdTech'],
  },
  {
    label: 'HARDWARE & PHYSICAL',
    items: ['Embedded Prototyping', 'Gyro Stabilization', 'IoT + Companion Apps', 'Custom Drones'],
  },
  {
    label: 'BUILDER CRAFT',
    items: ['0 → 1 Shipping', 'Hackathon Sprints', 'Real User Iteration', 'Founder Mindset'],
  },
];
