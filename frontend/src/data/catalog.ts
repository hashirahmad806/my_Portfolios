import type { Project } from '../lib/types'

export type Kind = 'web' | 'agent' | 'ml'
export type CatalogProject = Project & {
  /** the first one decides how the card looks */
  kinds: Kind[]
  role?: string
  /** one short sentence for cards */
  line?: string
  layers?: { screen: string; server?: string; data?: string }
  /** words a visitor might use that the text does not */
  keywords?: string
}

export const KINDS: Record<Kind, string> = { web: 'Web & full-stack', agent: 'AI agents', ml: 'Machine learning' }

const code = (repo: string) => `https://github.com/hashirahmad806/${repo}`
type Extra = Pick<CatalogProject, 'kinds' | 'role' | 'line' | 'layers' | 'keywords'>

// what the three home page projects add on this page
const extras: Record<string, Extra> = {
  parley: {
    kinds: ['agent', 'web'],
    role: 'My own project, being built now',
    line: 'AI agents that bargain for you, and wait for your yes.',
    layers: { screen: 'Astro, React, GSAP, Three.js', server: 'FastAPI and a LangGraph agent team', data: 'Saved checkpoints, so any turn can be redone' },
    keywords: 'negotiate negotiation bargain price rent salary deal offer multi-agent langgraph groq claude',
  },
  paypulse: {
    kinds: ['agent', 'web'],
    line: 'Drafts payment reminders, and a person approves them before they go.',
    layers: { screen: 'React', server: 'FastAPI and a LangChain agent', data: 'SQLAlchemy' },
    keywords: 'unpaid bills payments invoice automation office collect money follow up',
  },
  'dr-hassan-clinic': {
    kinds: ['web'],
    role: 'Whole project, design to deployment',
    line: 'A clinic site the staff update without calling a developer.',
    layers: { screen: 'React, TypeScript, Three.js', server: 'Express', data: 'Sanity' },
    keywords: 'website clinic doctor dentist business company edit content cms',
  },
  triostep: {
    kinds: ['web'],
    role: 'Most of the storefront, with one teammate',
    line: 'A shoe shop with search, filters, wishlist and a cart that lasts.',
    keywords: 'website online shop store ecommerce products cart selling shoes',
  },
}

const more: CatalogProject[] = [
  {
    slug: 'global-avenir', title: 'Guidelight Business Solutions', kinds: ['web'], role: 'Team project at Global Avenir Corporation',
    image: '/work/global-avenir.webp',
    problem: 'A company with six engineering services needs one clear place to show all of them.',
    summary: 'A company website with a 3D walkthrough, still being built. My part: smooth scrolling, scroll animations, a lighter 3D start and richer pages.',
    line: 'A company website with a 3D walkthrough, in progress.',
    stack: ['Astro', 'React', 'React Three Fiber', 'GSAP', 'Lenis', 'Tailwind CSS'],
    flow: ['six services', '3D walkthrough', 'service pages', 'contact'],
    keywords: 'company business engineering 3d generator solar elevator security website',
    liveUrl: 'https://global-avenir-corporation.vercel.app/',
  },
  {
    slug: 'quick-blogs', title: 'Quick-Blogs', kinds: ['web'],
    problem: 'Publishing and moderating a blog needs one safe place to work from.',
    summary: 'A blog platform with an admin panel, comments, image uploads and AI help with writing.',
    stack: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'Gemini'],
    flow: ['admin signs in', 'write with AI help', 'publish', 'readers comment', 'admin moderates'],
    layers: { screen: 'React, Tailwind CSS', server: 'Node.js, Express', data: 'MongoDB, ImageKit' },
    keywords: 'website blog news articles content admin dashboard login',
    codeUrl: code('Quick-Blogs'),
  },
  {
    slug: 'cafe-management', title: 'Café Management', kinds: ['web'], role: 'Team project',
    problem: 'A café has to keep its menu, tables, orders and staff in step.',
    summary: 'Customers browse the menu and order. An admin dashboard handles orders, tables and staff.',
    stack: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB'],
    flow: ['browse menu', 'add to cart', 'place order', 'admin dashboard'],
    layers: { screen: 'React, Tailwind CSS', server: 'Node.js, Express', data: 'MongoDB' },
    keywords: 'website restaurant food ordering hotel booking management system',
    codeUrl: code('Cafe_Management-'),
  },
  {
    slug: 'ai-student-assistant', title: 'AI Student Assistant', kinds: ['web', 'agent'], role: 'With a contributor',
    problem: 'Students get stuck on a problem with nobody to explain it.',
    summary: 'A study app that answers questions, reads an uploaded photo of a problem and keeps the history.',
    stack: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'Groq'],
    flow: ['sign in', 'ask or upload a photo', 'model explains', 'saved to history'],
    layers: { screen: 'React, Tailwind CSS', server: 'Node.js, Express', data: 'MongoDB' },
    keywords: 'education school learning chatbot chat tutor homework',
    codeUrl: code('Web_Projectect_Ai_Assistant'),
  },
  {
    slug: 'malakand-news', title: 'Malakand News', kinds: ['web'],
    problem: 'Local readers want their news in one place.',
    summary: 'A news site with sections for health, sports, business, science and technology.',
    stack: ['React', 'Chakra UI', 'Material UI', 'Axios'],
    flow: ['fetch headlines', 'sort by section', 'read on any screen'],
    keywords: 'website newspaper media magazine',
    // no live link until the site's placeholder titles are replaced
    codeUrl: code('Malakand_News'),
  },
  {
    slug: 'codebase-memory', title: 'Codebase Memory', kinds: ['agent', 'web'],
    problem: 'Teams forget why a technical decision was made.',
    summary: 'Stores decisions and answers questions about a project from its real history.',
    stack: ['FastAPI', 'ChromaDB', 'SQLite', 'React', 'TypeScript'],
    flow: ['record a decision', 'embed and store', 'search by meaning', 'answer from history'],
    layers: { screen: 'React, TypeScript', server: 'FastAPI', data: 'SQLite, ChromaDB' },
    keywords: 'documentation knowledge base rag company memory developers',
    codeUrl: code('AI_Codebase_Memory'),
  },
  {
    slug: 'langgraph-practice', title: 'LangGraph notes and practice', kinds: ['agent'],
    problem: 'An agent that only follows a straight line cannot wait, remember or branch.',
    summary: 'Worked examples of routing, saved memory, tool use, parallel steps and pausing for a person.',
    stack: ['Python', 'LangGraph', 'Groq'],
    flow: ['state', 'routing', 'memory', 'tools', 'human approval'], gateStep: 4,
    keywords: 'agent workflow automation learning',
    codeUrl: code('LangGraph'),
  },
  {
    slug: 'langchain-projects', title: 'LangChain agent projects', kinds: ['agent'],
    problem: 'Repetitive writing, searching and email take up a working day.',
    summary: 'A question bot, a three-step blog writer, a search and weather agent and an email assistant.',
    stack: ['Python', 'LangChain', 'Streamlit', 'Groq'],
    flow: ['your request', 'agent picks a tool', 'draft', 'result'],
    keywords: 'chatbot email automation search weather writing assistant',
    codeUrl: code('LangChain_Projects'),
  },
  {
    slug: 'plant-disease', title: 'Plant disease classifier', kinds: ['ml'],
    problem: 'A sick crop is easier to treat when the disease is spotted early.',
    summary: 'A neural network trained to recognise diseases from a photo of a leaf, served through an API.',
    stack: ['Python', 'TensorFlow', 'Keras', 'API'],
    flow: ['leaf photo', 'prepare image', 'neural network', 'disease and confidence'],
    keywords: 'agriculture farm farming image recognition computer vision deep learning ai',
    codeUrl: code('Plant_Village_Deep_Learing_Project'),
  },
]

const order = ['dr-hassan-clinic', 'triostep', 'paypulse']
const rank = (p: Project) => { const i = order.indexOf(p.slug); return i < 0 ? order.length : i }

/** The projects the site already has (Sanity or local), then the rest. */
export function catalog(main: Project[]): CatalogProject[] {
  const first = [...main].sort((a, b) => rank(a) - rank(b)).map((p) => ({ ...p, ...(extras[p.slug] ?? { kinds: ['web'] as Kind[] }) }))
  return [...first, ...more.filter((p) => !main.some((m) => m.slug === p.slug))]
}
