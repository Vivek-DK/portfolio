import article from './assets/article.webp'
import easyStay from './assets/easy-stay.webp'

// Everything the site says about Vivek lives here. Edit this file to update it.

export const links = {
  email: 'vivek.dkrishnamurthy@gmail.com',
  phone: '+91 73488 62962',
  phoneHref: 'tel:+917348862962',
  github: 'https://github.com/Vivek-DK',
  linkedin: 'https://www.linkedin.com/in/vivekdk1310',
  resume: '/Resume.pdf',
}

// Web3Forms access key. It is public by design: it can only send mail to Vivek's inbox.
export const formKey = '0ce79415-7ef3-47f5-852a-59be388f4f0b'

export const internship = {
  role: 'Full stack web development intern',
  company: 'SmartEd',
  dates: 'April to July 2025, remote',
  project: 'Agents & Task Management System',
  projectNote: 'Rebuilt in 2026',
  summary:
    'An admin uploads a spreadsheet of contacts, and every row reaches an agent automatically instead of being shared out by hand.',
  points: [
    'Cut manual allocation effort by more than 80%.',
    'Wrote the sharing rules. Uploads are split evenly, a new agent gets a share of the contacts nobody has called yet, and a leaving agent’s tasks go to the others.',
    'Checked every spreadsheet row before import and reported problems by row number, such as phone numbers Excel had shortened to 9.88E+09.',
    'Secured the API with JWT roles for admins and agents, Joi validation and rate limiting.',
  ],
  stack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB'],
  live: 'https://agents-and-task-management-v1.vercel.app/',
  code: 'https://github.com/Vivek-DK/AgentsAndTaskManagement-v1',
}

export const featured = [
  {
    id: 'angelic',
    name: 'Angelic',
    tagline: 'Upload a photo, find the colours that suit your skin, then try them on your own clothes.',
    story: [
      ['Problem', 'Fashion advice is usually generic. Angelic starts from your own skin tone and face shape.'],
      [
        'What I built',
        'A React app, a Node.js API for accounts and saved reports, and a separate Python service for the image analysis. The results page recolours your own clothes in the browser, and a stylist chatbot answers outfit questions.',
      ],
      [
        'Hard part',
        'Making a new colour look worn, not painted on. Each pixel of the clothes keeps its own lightness, so folds and weave stay and only the colour changes. A dark jacket over a white shirt is split by lightness, so only the main garment changes.',
      ],
      [
        'Result',
        'Photos are compressed in the browser and sent straight to S3 with signed URLs, making uploads up to 70% smaller.',
      ],
    ],
    stack: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'FastAPI', 'scikit-learn', 'MediaPipe', 'MongoDB', 'AWS S3', 'Socket.IO'],
    live: 'https://angelic-viv.vercel.app/',
    code: 'https://github.com/Vivek-DK/angelic-ai-stylist',
  },
  {
    id: 'article',
    name: 'AI Article Scraper & Rewriter',
    tagline: 'Finds what already ranks for a topic, then rewrites your article to compete.',
    image: article,
    alt: 'Article page showing the original article and its AI rewrite side by side',
    story: [
      [
        'What I built',
        'It searches Google for your article’s title, reads up to three competing pages, and asks a language model for a better version. You can watch each step live, then compare the original and the rewrite side by side.',
      ],
      [
        'Hard part',
        'Free AI models fail often. If one is busy, the app tries it once more, then moves to the next model on its list.',
      ],
    ],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Cheerio', 'OpenRouter', 'Serper'],
    live: 'https://ai-article-scraper-rewriter.vercel.app/',
    code: 'https://github.com/Vivek-DK/AI-Article-Scraper-Rewriter',
  },
  {
    id: 'easy-stay',
    name: 'Easy Stay',
    tagline: 'An Airbnb-style site for finding and listing holiday homes.',
    image: easyStay,
    alt: 'Easy Stay search results showing three holiday homes with prices and ratings',
    story: [
      [
        'What I built',
        'Search by place, price, guests, property type and amenities, plus property pages, a dashboard and a form for hosts to add a home.',
      ],
      [
        'Scope',
        'This is a front-end project. It runs on sample listings and a simulated login, so you can try any email.',
      ],
    ],
    stack: ['React', 'React Router', 'Tailwind CSS', 'Context API'],
    live: 'https://viv-easystay.netlify.app/',
    code: 'https://github.com/Vivek-DK/Easy-Stay',
  },
]

export const moreProjects = [
  {
    name: 'Trading Bot',
    text: 'A Python command-line tool that places market and limit orders on the Binance Futures test network, with input checks and logging.',
    code: 'https://github.com/Vivek-DK/trading_bot',
  },
]

// Skin tone, undertone and season are Angelic's real answer for the portrait, returned by the live site on 17 December 2026.
export const angelicResult = {
  tone: { name: 'Olive', hex: '#81654F' },
  undertone: 'Warm',
  season: 'Autumn',
  // Vivek's own picks, not Angelic's list
  suits: [
    // Light row, then dark row
    ['White', '#FFFFFF'],
    ['Beige', '#E8DCC4'],
    ['Khaki', '#C3B091'],
    ['Soft Lavender', '#C8B6E2'],
    ['Warm Brown', '#8B4513'],
    ['Maroon', '#800020'],
    ['Navy Blue', '#14213D'],
    ['Black', '#0A0A0A'],
  ],
  firstPick: 'Beige',
  avoid: [
    ['Neon Green', '#39FF14'],
    ['Neon Yellow', '#FFFF00'],
    ['Icy Blue', '#E0FFFF'],
    ['Dusty Rose', '#DCAE96'],
  ],
}

const agents = ['Agents & Tasks', '#experience']
const ang = ['Angelic', '#angelic']
const art = ['Article Rewriter', '#article']
const stay = ['Easy Stay', '#easy-stay']

export const skills = [
  {
    group: 'Frontend',
    items: [
      ['React', [agents, ang, art, stay]],
      ['TypeScript', [agents]],
      ['JavaScript', [ang, art, stay]],
      ['Tailwind CSS', [agents, stay]],
    ],
  },
  {
    group: 'Backend',
    items: [
      ['Node.js and Express', [agents, ang, art]],
      ['FastAPI', [ang]],
      ['JWT login and roles', [agents, ang]],
      ['Socket.IO', [ang]],
    ],
  },
  {
    group: 'Data and cloud',
    items: [
      ['MongoDB', [agents, ang, art]],
      ['AWS S3', [ang]],
      ['Web scraping', [art]],
    ],
  },
  {
    group: 'AI',
    items: [
      ['Python', [ang]],
      ['scikit-learn', [ang]],
      ['MediaPipe', [ang]],
      ['Language model APIs', [ang, art]],
    ],
  },
]

export const alsoUse = 'I also use PostgreSQL, Git, Vercel, Netlify and Render.'

export const education = [
  {
    title: 'B.E. in Information Science',
    place: 'Sai Vidya Institute of Technology',
    years: '2022 to 2026',
    score: 'CGPA 8.4 out of 10',
  },
  {
    title: 'Pre-University Course',
    place: 'Sri Kongadiyappa PU College, Doddaballapur',
    years: '2020 to 2022',
    score: '84%',
  },
]

export const certificates = [
  ['Introduction to Generative AI Concepts', 'Microsoft'],
  ['Legacy JavaScript Algorithms and Data Structures', 'freeCodeCamp'],
  ['Software Engineering Job Simulation', 'JPMorgan Chase & Co.'],
]
