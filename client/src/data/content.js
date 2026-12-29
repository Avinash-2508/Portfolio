// Everything you might want to edit lives in this file.

export const profile = {
  firstName: 'Avinash',
  lastName: 'Ponneboina',
  roles: ['Cloud & DevOps Engineer', 'Azure Administrator (AZ-104)', 'Red Hat EX188 Certified', 'Full-Stack Developer'],
  tagline:
    'I work with Azure, containers and automation, and I build full-stack web apps, so I understand both the code and the cloud it runs on.',
  location: 'Hyderabad, India',
  timezone: 'Asia/Kolkata',
  status: 'Open to internships',
  email: 'avinash.ponneboina@gmail.com',
  github: 'https://github.com/Avinash-2508',
  linkedin: 'https://www.linkedin.com/in/avinash-ponneboina-742408350/',
  resume: '/Avinash_Ponneboina_Resume.pdf',
  photos: {
    headshot: '/images/headshot.webp',
    headshotCard: '/images/headshot-card.webp',
    stack: [
      { src: '/images/sunset.webp', caption: 'chasing sunsets' },
      { src: '/images/bamboo.webp', caption: 'touching grass' },
      { src: '/images/thinking.webp', caption: 'debugging, probably' },
    ],
  },
}

export const about = {
  paragraphs: [
    "I'm a Computer Science undergrad at SRM University who is most interested in the cloud: how apps are packaged, deployed, secured and kept running. I'm a Microsoft Certified Azure Administrator (AZ-104) and a Red Hat Certified Specialist in Containers (EX188).",
    "I also build the software that runs there: full-stack apps with React, Node.js and PostgreSQL, and real-time features that update without a single refresh. Right now I'm going deeper into Kubernetes and CI/CD, and sharpening my Data Structures & Algorithms, one problem at a time.",
  ],
  stats: [
    { value: 9.04, decimals: 2, suffix: '', label: 'CGPA at SRM' },
    { value: 25, decimals: 0, suffix: '+', label: 'repos on GitHub' },
    { value: 4, decimals: 0, suffix: '', label: 'HackerRank certificates' },
    { value: 2, decimals: 0, suffix: '', label: 'cloud & DevOps certifications' },
  ],
  languages: ['English', 'Telugu', 'Hindi'],
}

export const featured = {
  name: 'WaitLess',
  year: '2025',
  kicker: 'Smart queue management system',
  summary:
    'A full-stack, real-time queue system that replaces physical waiting lines in shops, hospitals and service centres. Customers scan a QR code, get a digital token and watch their position update live.',
  points: [
    'Real-time token tracking with Socket.IO, so nobody refreshes a page',
    'Role-based access for owners, staff and customers with JWT and bcrypt',
    'PostgreSQL schema with Prisma for shops, staff, counters and the token lifecycle',
    'Multi-counter support with conflict-free token allocation',
    'Rate limiting, input validation and protected REST APIs',
  ],
  stack: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Prisma', 'Socket.IO', 'JWT'],
  github: 'https://github.com/Avinash-2508/WaitLess',
}

// Smaller featured cards shown under WaitLess
export const moreFeatured = [
  {
    name: 'StuHub',
    year: '2025',
    kicker: 'Student materials platform',
    glyph: '📚',
    summary:
      'A place for students to upload, search and share course PDFs, then turn them into AI summaries and flashcards, with a community Q&A board on the side.',
    points: [
      'PDF uploads up to 100 MB, searchable by course code, subject and tags',
      'AI summaries and flashcards, paid for with coins earned by uploading',
      'AskHub Q&A with priorities and anonymous posting',
      'JWT auth with Spring Security, Flyway migrations on PostgreSQL',
    ],
    stack: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Flyway', 'OpenAI', 'Docker'],
    github: 'https://github.com/harshach55/student-app',
  },
  {
    name: 'This portfolio',
    year: '2026',
    kicker: "You're looking at it",
    glyph: '✦',
    summary:
      'An interactive one-page portfolio with a cursor-reactive dot field, draggable stickers, a live queue demo and a contact form that saves straight to a database.',
    points: [
      'React and Framer Motion animations with Lenis smooth scrolling',
      'Tailwind CSS 4 theme with light and dark modes',
      'Express API saves contact messages to PostgreSQL, with rate limiting and a honeypot',
      'Built with Vite and served by the same Express server in production',
    ],
    stack: ['React', 'Tailwind CSS', 'Framer Motion', 'Express', 'PostgreSQL', 'Vite'],
  },
]

// type is used by the project filter tabs
export const projects = [
  {
    name: 'Canteen Pre-order',
    type: 'DevOps',
    blurb:
      'College canteen pre-ordering app that runs as two custom images on a Podman network, with nginx in front of an Express API and data on a Podman volume.',
    stack: ['React', 'Express', 'nginx', 'Podman'],
    github: 'https://github.com/Avinash-2508/canteen-preorder-podman',
    glyph: '🍱',
    hue: 18,
  },
  {
    name: 'DelivEat',
    type: 'Full-stack',
    blurb:
      'Food delivery platform: browse restaurants, build a cart and track orders, with JWT auth and an admin panel for menus and orders.',
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL'],
    github: 'https://github.com/Avinash-2508/DelivEat-fullstack',
    glyph: '🛵',
    hue: 140,
  },
  {
    name: 'Simon Game',
    type: 'Games',
    blurb: 'Memory game with colours and sounds that gets harder every round.',
    stack: ['JavaScript', 'jQuery'],
    github: 'https://github.com/Avinash-2508/Simon-Game',
    glyph: '🟢',
    hue: 100,
  },
  {
    name: 'Snake & Pong',
    type: 'Games',
    blurb: 'Classic arcade games rebuilt in Python with the turtle graphics library.',
    stack: ['Python', 'Turtle'],
    github: 'https://github.com/Avinash-2508/Snake-Game',
    glyph: '🐍',
    hue: 170,
  },
]

// Shown in the "What I've learned in the cloud" section
export const cloudLearning = {
  learned: [
    {
      icon: 'azure',
      title: 'Azure administration',
      takeaway: 'Access and networking come first. Give each role the smallest scope that works, and open only the ports you need.',
      topics: ['Entra ID and role-based access', 'Virtual networks and security groups', 'Virtual machines and storage accounts', 'Azure Monitor, backup and recovery'],
    },
    {
      icon: 'containers',
      title: 'Containers & orchestration',
      takeaway: 'Containers should be easy to replace. Keep the data in volumes and the settings outside the image.',
      topics: ['Podman and Docker images', 'Container networks and volumes', 'Multi-container apps', 'Kubernetes fundamentals'],
    },
    {
      icon: 'automation',
      title: 'Infrastructure & automation',
      takeaway: 'If a setup lives in code, you can review it, repeat it and rebuild it without guessing.',
      topics: ['Infrastructure as code with Terraform', 'Planning changes before applying them', 'CI/CD fundamentals'],
    },
  ],
  current: [
    { icon: 'kubernetes', title: 'Kubernetes & AKS', goal: 'Moving from running containers on one machine to running them on a managed Azure cluster.' },
    { icon: 'pipelines', title: 'CI/CD pipelines', goal: 'Automating the path from a Git push to a tested, deployed app.' },
  ],
}

export const skillGroups = {
  fullstack: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Tailwind CSS', 'Prisma', 'Socket.IO', 'EJS'],
  languages: ['JavaScript', 'Python', 'Java'],
  tools: ['Azure', 'Podman', 'Docker', 'Kubernetes', 'Terraform', 'Linux', 'nginx', 'Git', 'GitHub', 'VS Code'],
  core: ['Data Structures & Algorithms', 'OOP', 'Operating Systems', 'DBMS', 'Computer Networks'],
}

export const marquee = [
  'Azure', 'React', 'Kubernetes', 'Node.js', 'Podman', 'PostgreSQL', 'Terraform', 'Express', 'Docker', 'Tailwind CSS', 'Socket.IO', 'Prisma',
  'Java', 'Python', 'JavaScript', 'Linux', 'Git', 'CI/CD', 'REST APIs', 'Containers', 'DSA',
]

export const certifications = {
  featured: [
    {
      title: 'Red Hat Certified Specialist in Containers',
      code: 'EX188',
      issuer: 'Red Hat',
      brand: 'redhat',
      topics: ['Podman', 'Container images', 'Networking', 'Volumes', 'Multi-container apps'],
    },
    {
      title: 'Microsoft Certified: Azure Administrator Associate',
      code: 'AZ-104',
      issuer: 'Microsoft',
      brand: 'azure',
      topics: ['Entra ID & governance', 'Storage', 'Virtual machines', 'Virtual networks', 'Monitoring & backup'],
    },
  ],
  others: [
    { title: 'AI/ML Workshop', issuer: 'IIT Hyderabad' },
    { title: 'Data Analytics Job Simulation', issuer: 'Deloitte (Forage)' },
    { title: 'Crack the Complexity, 24-hour national hackathon', issuer: 'Participant, 2025' },
    { title: 'Python · JavaScript · CSS · SQL', issuer: 'HackerRank certificates' },
  ],
}

export const journey = [
  {
    when: '2024 – 2028',
    title: 'B.Tech, Computer Science & Engineering',
    place: 'SRM University, Chennai',
    note: 'CGPA 9.04 / 10',
  },
  {
    when: '2025',
    title: 'Built WaitLess',
    place: 'Side project',
    note: 'My biggest full-stack build so far: real-time queues for real businesses.',
  },
  {
    when: '2024',
    title: 'Class XII (Intermediate)',
    place: 'FIITJEE, Hyderabad',
    note: '92.5%',
  },
  {
    when: '2022',
    title: 'Class X (Secondary School)',
    place: 'Dr. KKR Gowtham School, Hyderabad',
    note: '92%',
  },
]
