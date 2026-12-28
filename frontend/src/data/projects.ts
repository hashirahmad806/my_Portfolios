import type { Project } from '../lib/types'

export const projects: Project[] = [
  {
    slug: 'parley',
    image: '/work/parley.webp',
    title: 'Parley: agents that negotiate for you',
    problem: 'Say your limit too early and you pay it. Accept the first price and you overpay.',
    summary: 'A team of LangGraph agents researches a fair price and bargains for you, never past your limit. You approve the deal.',
    stack: ['Python', 'LangGraph', 'FastAPI', 'Groq', 'React', 'Astro'],
    flow: ['your limit', 'research', 'offer inside a set range', 'referee check', 'your approval', 'deal or walk away'],
    gateStep: 4,
    liveUrl: 'https://parley-ai-agents.vercel.app',
    codeUrl: 'https://github.com/hashirahmad806/Parley-AI-Agents',
  },
  {
    slug: 'paypulse',
    image: '/work/paypulse.webp',
    title: 'PayPulse: payment reminder agent',
    problem: 'Chasing unpaid invoices by hand is slow and easy to get wrong.',
    summary: 'Reads invoices from Excel, drafts WhatsApp reminders and waits for approval. Companies can switch on automatic reminders, off by default.',
    stack: ['Python', 'LangChain', 'FastAPI', 'SQLAlchemy', 'React'],
    flow: ['Excel import', 'data checks', 'agent draft', 'human approval', 'WhatsApp', 'log'],
    gateStep: 3,
    liveUrl: 'https://paypulse-omega.vercel.app',
    codeUrl: 'https://github.com/hashirahmad806/ai-payment-reminder-agent',
  },
  {
    slug: 'dr-hassan-clinic',
    image: '/work/dr-hassan-clinic.webp',
    title: 'Dr. Hassan Dental Clinic',
    problem: 'A clinic needs to update its own site without calling a developer.',
    summary: 'Staff edit treatments, cases and articles. I did the whole project, from design to deployment.',
    stack: ['React', 'TypeScript', 'Three.js', 'Sanity', 'Express'],
    flow: ['staff edit in Sanity', 'push to GitHub', 'lint and tests', 'production build', 'live site'],
    liveUrl: 'https://hassanbds.info',
    codeUrl: 'https://github.com/hashirahmad806/Hassan_Web',
  },
  {
    slug: 'triostep',
    image: '/work/triostep.webp',
    title: 'Triostep Heritage Footwear',
    problem: 'Shoppers need to find the right pair and keep their cart.',
    summary: 'Search, filters, wishlist and a lasting cart. I wrote most of the storefront, working with one teammate.',
    stack: ['Astro', 'React', 'Tailwind CSS', 'GSAP'],
    flow: ['product search', 'category, colour, price filters', 'wishlist', 'saved cart'],
    liveUrl: 'https://triostepdkhyber.vercel.app',
    codeUrl: 'https://github.com/hashirahmad806/triostepdkhyber',
  },
]

export const smallerProjects = [
  { title: 'Codebase Memory', note: 'A memory layer that lets AI coding tools answer from real project history.', url: 'https://github.com/hashirahmad806/AI_Codebase_Memory' },
  { title: 'LangChain and LangGraph projects', note: 'Small projects on agent workflows, memory and tool use.', url: 'https://github.com/hashirahmad806/LangChain_Projects' },
  { title: 'Quick-Blogs', note: 'Blogging platform with an admin panel and AI-assisted writing.', url: 'https://github.com/hashirahmad806/Quick-Blogs' },
  { title: 'Plant disease classifier', note: 'Finds diseases in crop leaves with a convolutional network.', url: 'https://github.com/hashirahmad806/Plant_Village_Deep_Learing_Project' },
]
