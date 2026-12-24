// Seeds sample jobs (3 in each of the 30 categories) and the companies that
// post them.
//
// Usage:
//   node scripts/seedJobs.js            insert / update the sample data
//   node scripts/seedJobs.js --dry-run  run every check, write nothing
//   node scripts/seedJobs.js --remove   delete only the sample data again
//
// Safe to re-run:
// - jobs are upserted by `id` (2001-2090), companies by `companyId` (5001-5014);
//   nothing outside those ranges is touched.
// - `datePosted` is only set when a job is first inserted, so re-running keeps
//   the original dates.
// - before writing, the script checks that no id in those ranges already
//   belongs to someone else's job or company, and stops if one does.
// Run seedCategories.js first: categoryIds below refer to its ids (1-30).
//
// All companies are fictional; their e-mail and web addresses use the
// reserved `.example` domain.
require("dotenv").config();
const mongoose = require("mongoose");
const JobData = require("../models/job.model");
const Company = require("../models/company.model");
const Category = require("../models/category.model");

// Owner recorded on the sample companies (Company.createdBy is required).
// It is not a real user account, so nobody can log in as it.
const SEED_OWNER = new mongoose.Types.ObjectId("5eed00000000000000000001");
const FIRST_JOB_ID = 2001;
const DAY = 24 * 60 * 60 * 1000;

const companies = [
  {
    companyId: 5001,
    companyName: "Kestrel Cloud Systems",
    companyIndustry: "Information Technology",
    companySize: "500-1000",
    companyAddress: "Outer Ring Road, Bangalore",
    companyDescription:
      "Kestrel Cloud Systems builds cloud infrastructure and developer tools for mid-sized businesses across India.",
    perk: "Flexible hours and a paid returnship programme for women restarting their careers",
  },
  {
    companyId: 5002,
    companyName: "Saffron Ledger Finance",
    companyIndustry: "Financial Services",
    companySize: "1000-5000",
    companyAddress: "Bandra Kurla Complex, Mumbai",
    companyDescription:
      "Saffron Ledger Finance offers retail banking, lending and insurance products to customers in over 200 cities.",
    perk: "26 weeks of paid parental leave and on-site creche",
  },
  {
    companyId: 5003,
    companyName: "Peony Care Hospitals",
    companyIndustry: "Healthcare",
    companySize: "1000-5000",
    companyAddress: "Baner Road, Pune",
    companyDescription:
      "Peony Care Hospitals runs a network of multi-speciality hospitals and clinics across western India.",
    perk: "Safe night-shift transport and subsidised meals",
  },
  {
    companyId: 5004,
    companyName: "Banyan Learning Co.",
    companyIndustry: "Education",
    companySize: "200-500",
    companyAddress: "Saket, New Delhi",
    companyDescription:
      "Banyan Learning Co. runs K-12 schools and an online learning platform used by two lakh students.",
    perk: "School-hour friendly schedules and fee waivers for employees' children",
  },
  {
    companyId: 5005,
    companyName: "Indigo Loom Studio",
    companyIndustry: "Design & Fashion",
    companySize: "50-200",
    companyAddress: "Lower Parel, Mumbai",
    companyDescription:
      "Indigo Loom Studio is a design house working on apparel, brand identity and digital products.",
    perk: "Four-day work week during non-festive seasons",
  },
  {
    companyId: 5006,
    companyName: "Tidewater Logistics",
    companyIndustry: "Logistics & Supply Chain",
    companySize: "1000-5000",
    companyAddress: "Guindy, Chennai",
    companyDescription:
      "Tidewater Logistics moves freight by road, rail and sea for manufacturers and e-commerce sellers.",
    perk: "Women's leadership track and mentorship circles",
  },
  {
    companyId: 5007,
    companyName: "Meridian Biolabs",
    companyIndustry: "Pharmaceuticals & Life Sciences",
    companySize: "500-1000",
    companyAddress: "Genome Valley, Hyderabad",
    companyDescription:
      "Meridian Biolabs develops generic medicines and runs contract research for global partners.",
    perk: "Sponsored certifications and higher-education support",
  },
  {
    companyId: 5008,
    companyName: "Brightpath Marketing Collective",
    companyIndustry: "Marketing & Advertising",
    companySize: "50-200",
    companyAddress: "Cyber City, Gurugram",
    companyDescription:
      "Brightpath Marketing Collective plans and runs digital campaigns for consumer brands and startups.",
    perk: "Hybrid work with two office days a week",
  },
  {
    companyId: 5009,
    companyName: "Larkspur Advisory",
    companyIndustry: "Consulting",
    companySize: "200-500",
    companyAddress: "Sector 62, Noida",
    companyDescription:
      "Larkspur Advisory helps companies with strategy, compliance and people practices.",
    perk: "Annual learning budget and a no-meeting Friday",
  },
  {
    companyId: 5010,
    companyName: "Juniper Retail Group",
    companyIndustry: "Retail & E-commerce",
    companySize: "5000+",
    companyAddress: "Koramangala, Bangalore",
    companyDescription:
      "Juniper Retail Group operates lifestyle stores and an online marketplace serving customers nationwide.",
    perk: "Employee discounts and flexible shift swaps",
  },
  {
    companyId: 5011,
    companyName: "Sahyadri Engineering Works",
    companyIndustry: "Engineering & Manufacturing",
    companySize: "1000-5000",
    companyAddress: "Chakan MIDC, Pune",
    companyDescription:
      "Sahyadri Engineering Works manufactures precision components for the automotive and energy sectors.",
    perk: "Company transport and women-led shop-floor teams",
  },
  {
    companyId: 5012,
    companyName: "Haven Hospitality",
    companyIndustry: "Hospitality & Tourism",
    companySize: "500-1000",
    companyAddress: "Candolim, Goa",
    companyDescription:
      "Haven Hospitality runs boutique hotels and curated travel experiences in Goa, Jaipur and Kochi.",
    perk: "Staff accommodation and annual travel allowance",
  },
  {
    companyId: 5013,
    companyName: "Asha Collective Foundation",
    companyIndustry: "Non-profit",
    companySize: "50-200",
    companyAddress: "Salt Lake, Kolkata",
    companyDescription:
      "Asha Collective Foundation works on livelihoods, literacy and health programmes for women in eastern India.",
    perk: "Flexible field schedules and wellbeing leave",
  },
  {
    companyId: 5014,
    companyName: "Quillstone Media",
    companyIndustry: "Media & Publishing",
    companySize: "200-500",
    companyAddress: "Connaught Place, New Delhi",
    companyDescription:
      "Quillstone Media publishes news, podcasts and video series on business and culture.",
    perk: "Remote-first teams with quarterly meet-ups",
  },
].map((c) => {
  const slug = c.companyName.toLowerCase().replace(/[^a-z]+/g, "");
  return {
    ...c,
    companyEmail: `careers@${slug}.example`,
    companyWebsite: `https://www.${slug}.example`,
  };
});

// [categoryId, title, companyId, location, remote, jobType, salary, featured,
//  description, requirements, responsibilities, niceToHave]
const jobs = [
  // 1 Software Development
  [1, "Frontend Developer (React)", 5001, "Bangalore", false, "Full-time", "₹12–18 LPA", true,
    "Build fast, accessible interfaces for our cloud console used by thousands of engineering teams.",
    ["3+ years with React and modern JavaScript", "Strong HTML, CSS and accessibility fundamentals", "Experience consuming REST APIs"],
    ["Ship features end to end with designers and backend engineers", "Write tests and review pull requests", "Improve page performance and accessibility"],
    "Experience with TypeScript or design systems"],
  [1, "Backend Engineer (Node.js)", 5010, "Bangalore", true, "Full-time", "₹15–22 LPA", false,
    "Design and scale the services behind our online marketplace's orders and payments.",
    ["3+ years building APIs with Node.js", "Good knowledge of MongoDB or PostgreSQL", "Understanding of caching and queues"],
    ["Design and own backend services", "Monitor and improve reliability in production", "Mentor junior engineers"],
    "Exposure to Kubernetes"],
  [1, "Software Engineering Intern", 5001, "Bangalore", false, "Internship", "₹35,000/month", false,
    "A six-month internship on a product team, with a mentor and real features to ship.",
    ["Final-year student or recent graduate in CS or related field", "Basics of one programming language", "Eagerness to learn"],
    ["Fix bugs and build small features", "Write documentation", "Take part in code reviews"],
    "A personal project or open-source contribution"],

  // 2 Data Science & Analytics
  [2, "Data Analyst", 5010, "Bangalore", false, "Full-time", "₹8–12 LPA", false,
    "Turn sales and customer data into clear dashboards and recommendations for our category teams.",
    ["2+ years in data analysis", "Strong SQL and Excel", "Experience with Power BI or Tableau"],
    ["Build and maintain dashboards", "Analyse campaign and sales performance", "Present findings to business teams"],
    "Python for analysis"],
  [2, "Data Scientist – Credit Risk", 5002, "Mumbai", false, "Full-time", "₹20–28 LPA", true,
    "Build models that help us lend responsibly to first-time borrowers.",
    ["3+ years building ML models in Python", "Solid statistics background", "Experience with scikit-learn or XGBoost"],
    ["Develop and validate credit scoring models", "Work with risk and product teams", "Monitor model performance"],
    "Experience in lending or fintech"],
  [2, "Analytics Intern", 5008, "Gurugram", false, "Internship", "₹20,000/month", false,
    "Help our campaign teams measure what works, across social, search and email.",
    ["Student in statistics, economics or engineering", "Comfortable with spreadsheets", "Curiosity about marketing data"],
    ["Prepare weekly campaign reports", "Clean and organise data", "Support analysts on client projects"],
    "Basic SQL"],

  // 3 IT & Infrastructure
  [3, "Cloud Support Engineer", 5001, "Hyderabad", false, "Full-time", "₹7–10 LPA", false,
    "Help customers run their workloads smoothly on our cloud platform.",
    ["1-3 years in IT support or system administration", "Linux and networking basics", "Clear written communication"],
    ["Troubleshoot customer issues", "Write knowledge-base articles", "Escalate and track incidents"],
    "AWS or Azure certification"],
  [3, "DevOps Engineer", 5010, "Pune", true, "Full-time", "₹14–20 LPA", false,
    "Own the CI/CD pipelines and infrastructure that keep our stores and website running.",
    ["3+ years in DevOps or SRE roles", "Docker, Kubernetes and Terraform", "Scripting in Bash or Python"],
    ["Maintain build and deployment pipelines", "Automate infrastructure", "Improve monitoring and alerting"],
    "On-call experience"],
  [3, "IT Systems Administrator", 5006, "Chennai", false, "Full-time", "₹6–9 LPA", false,
    "Look after laptops, networks and access for 1,200 staff across our offices and warehouses.",
    ["2+ years in system administration", "Windows, Active Directory and Office 365", "Basic networking"],
    ["Manage user accounts and devices", "Maintain office networks", "Support staff on IT issues"],
    "ITIL foundation"],

  // 4 Cybersecurity
  [4, "Security Analyst (SOC)", 5002, "Mumbai", false, "Full-time", "₹9–14 LPA", true,
    "Protect customer data by monitoring and responding to threats in our security operations centre.",
    ["2+ years in a SOC or security role", "Experience with SIEM tools", "Knowledge of common attack techniques"],
    ["Monitor alerts and investigate incidents", "Write incident reports", "Tune detection rules"],
    "CEH or Security+ certification"],
  [4, "Application Security Engineer", 5001, "Bangalore", true, "Full-time", "₹18–26 LPA", false,
    "Make security part of how our engineers design, build and ship code.",
    ["3+ years in application security", "Hands-on with OWASP Top 10", "Able to read code in at least one language"],
    ["Run threat modelling and code reviews", "Manage the bug bounty programme", "Train engineers on secure coding"],
    "Cloud security experience"],
  [4, "Cybersecurity Intern", 5009, "Noida", false, "Internship", "₹18,000/month", false,
    "Support our consultants on security audits and compliance reviews for clients.",
    ["Student in IT, CS or cybersecurity", "Networking fundamentals", "Interest in security"],
    ["Help with vulnerability scans", "Prepare audit checklists", "Research security advisories"],
    "CTF participation"],

  // 5 Product Management
  [5, "Product Manager – Payments", 5002, "Mumbai", false, "Full-time", "₹25–35 LPA", false,
    "Lead the roadmap for UPI and card payments used by millions of customers.",
    ["4+ years in product management", "Experience with payments or fintech products", "Comfort with data and experiments"],
    ["Own the payments roadmap", "Work with engineering, design and compliance", "Define and track success metrics"],
    "Engineering background"],
  [5, "Associate Product Manager", 5010, "Bangalore", false, "Full-time", "₹14–18 LPA", true,
    "Shape the shopping experience on our app alongside a senior PM.",
    ["1-2 years in product, analytics or engineering", "Strong problem-solving", "Clear writing"],
    ["Write product specs", "Analyse user behaviour", "Run user interviews"],
    "Experience with A/B testing"],
  [5, "Product Owner – Learning App", 5004, "Delhi", true, "Full-time", "₹16–22 LPA", false,
    "Own the features students and teachers use every day on our learning app.",
    ["3+ years as product owner or PM", "Agile and backlog management", "Empathy for students and teachers"],
    ["Prioritise the backlog", "Run sprint planning with the team", "Collect feedback from schools"],
    "EdTech experience"],

  // 6 Project Management
  [6, "Project Manager – Construction", 5011, "Pune", false, "Full-time", "₹12–16 LPA", false,
    "Deliver our new plant expansion on time, on budget and safely.",
    ["5+ years managing industrial or construction projects", "Knowledge of MS Project or Primavera", "Vendor management experience"],
    ["Plan and track project schedules", "Coordinate contractors and vendors", "Report progress to leadership"],
    "PMP certification"],
  [6, "IT Project Manager", 5009, "Noida", false, "Full-time", "₹15–20 LPA", false,
    "Run software implementation projects for our consulting clients.",
    ["4+ years managing IT projects", "Agile and Waterfall methods", "Stakeholder management"],
    ["Define scope, plans and budgets", "Manage risks and issues", "Lead status meetings with clients"],
    "PMP or PRINCE2"],
  [6, "Project Coordinator", 5013, "Kolkata", false, "Full-time", "₹4–6 LPA", false,
    "Keep our livelihood programmes on track across 40 villages in West Bengal.",
    ["1-2 years in coordination or administration", "Good Excel skills", "Fluent in Bengali and English"],
    ["Track programme activities and budgets", "Coordinate with field teams", "Prepare donor reports"],
    "Experience in the development sector"],

  // 7 UI/UX & Graphic Design
  [7, "UI/UX Designer", 5005, "Mumbai", false, "Full-time", "₹9–14 LPA", true,
    "Design clear, beautiful web and mobile products for our studio's clients.",
    ["2+ years in product design", "Strong Figma skills", "A portfolio of shipped work"],
    ["Create wireframes, prototypes and final UI", "Run usability tests", "Maintain design systems"],
    "Motion design skills"],
  [7, "Graphic Designer", 5008, "Gurugram", false, "Full-time", "₹5–8 LPA", false,
    "Create social, print and campaign visuals for consumer brands.",
    ["2+ years in graphic design", "Adobe Photoshop, Illustrator and InDesign", "Strong typography sense"],
    ["Design campaign creatives", "Adapt work across formats", "Work with copywriters on concepts"],
    "Basic video editing"],
  [7, "Product Design Intern", 5001, "Bangalore", true, "Internship", "₹25,000/month", false,
    "Work with our design team on the cloud console used by developers.",
    ["Design student or self-taught designer", "Figma basics", "A small portfolio"],
    ["Help create UI screens", "Support user research", "Document design components"],
    "Interest in developer tools"],

  // 8 Quality Assurance & Testing
  [8, "QA Engineer", 5010, "Bangalore", false, "Full-time", "₹7–11 LPA", false,
    "Make sure every release of our shopping app works as customers expect.",
    ["2+ years in manual and automated testing", "Experience with Selenium or Cypress", "Good bug reporting"],
    ["Write and run test cases", "Automate regression tests", "Work with developers on fixes"],
    "API testing with Postman"],
  [8, "SDET (Automation)", 5001, "Hyderabad", true, "Full-time", "₹14–20 LPA", false,
    "Build the test frameworks that let our engineers ship with confidence.",
    ["3+ years in test automation", "Strong coding in Java or JavaScript", "CI/CD experience"],
    ["Design automation frameworks", "Add tests to pipelines", "Track and reduce flaky tests"],
    "Performance testing tools"],
  [8, "Quality Control Analyst", 5007, "Hyderabad", false, "Full-time", "₹5–7 LPA", false,
    "Test raw materials and finished products in our GMP-certified laboratory.",
    ["M.Sc. or B.Pharm", "1-3 years in a QC lab", "Knowledge of HPLC and GMP"],
    ["Run analytical tests", "Record results accurately", "Support audits"],
    "Experience with LIMS"],

  // 9 Digital Marketing
  [9, "Digital Marketing Manager", 5008, "Gurugram", false, "Full-time", "₹12–16 LPA", true,
    "Plan and run multi-channel campaigns for a portfolio of consumer brands.",
    ["5+ years in digital marketing", "Google Ads and Meta Ads expertise", "Team leadership"],
    ["Own campaign strategy and budgets", "Lead a team of specialists", "Report results to clients"],
    "Agency experience"],
  [9, "SEO Specialist", 5014, "Delhi", true, "Full-time", "₹6–9 LPA", false,
    "Grow organic traffic to our news and podcast sites.",
    ["2+ years in SEO", "Google Search Console and Analytics", "Technical SEO knowledge"],
    ["Run keyword research", "Audit and fix technical issues", "Work with editors on content"],
    "Experience with news publishers"],
  [9, "Social Media Executive", 5010, "Bangalore", false, "Full-time", "₹4–6 LPA", false,
    "Run our Instagram, YouTube and LinkedIn channels and grow our community.",
    ["1-2 years managing brand social media", "Good writing skills", "Basic Canva or design skills"],
    ["Plan and publish content", "Reply to the community", "Report on performance"],
    "Short-form video skills"],

  // 10 Content Writing & Editing
  [10, "Content Writer", 5008, "Gurugram", true, "Full-time", "₹5–7 LPA", false,
    "Write blogs, emails and landing pages for brands across beauty, food and finance.",
    ["2+ years writing for brands", "Excellent English", "Basic SEO knowledge"],
    ["Write and edit marketing content", "Research topics and audiences", "Work with designers on campaigns"],
    "Hindi writing skills"],
  [10, "Copy Editor", 5014, "Delhi", false, "Full-time", "₹6–8 LPA", true,
    "Edit news stories and features for accuracy, clarity and style.",
    ["3+ years in editing or journalism", "Strong grammar and fact-checking", "Ability to work to deadlines"],
    ["Edit stories for publication", "Write headlines and summaries", "Enforce the house style guide"],
    "Business news experience"],
  [10, "Technical Writer", 5001, "Bangalore", true, "Part-time", "₹50,000/month", false,
    "Write clear developer documentation for our cloud products, 25 hours a week.",
    ["2+ years in technical writing", "Comfortable reading code samples", "Markdown and docs-as-code"],
    ["Write guides and API references", "Work with engineers on new features", "Keep docs up to date"],
    "Experience with OpenAPI"],

  // 11 Sales & Business Development
  [11, "Business Development Manager", 5009, "Noida", false, "Full-time", "₹10–15 LPA + incentives", false,
    "Win new consulting clients in the manufacturing and retail sectors.",
    ["4+ years in B2B sales", "Strong network in north India", "Excellent presentation skills"],
    ["Generate and qualify leads", "Prepare proposals", "Close deals and grow accounts"],
    "Experience selling services"],
  [11, "Inside Sales Executive", 5001, "Bangalore", false, "Full-time", "₹4–6 LPA + incentives", false,
    "Talk to businesses interested in our cloud products and help them get started.",
    ["1-2 years in inside sales", "Clear spoken English", "CRM experience"],
    ["Qualify inbound leads", "Run product demos", "Hand over deals to account managers"],
    "SaaS sales experience"],
  [11, "Relationship Manager – SME Banking", 5002, "Ahmedabad", false, "Full-time", "₹8–12 LPA", true,
    "Build and grow relationships with small and medium business customers.",
    ["3+ years in banking sales", "Knowledge of loans and current accounts", "Local market knowledge"],
    ["Acquire new SME customers", "Cross-sell banking products", "Manage a portfolio of clients"],
    "Gujarati language skills"],

  // 12 Customer Support
  [12, "Customer Support Associate", 5010, "Bangalore", true, "Full-time", "₹3–4.5 LPA", false,
    "Help our shoppers over chat and email with orders, returns and refunds.",
    ["Graduate in any discipline", "Good written English", "Patience and empathy"],
    ["Resolve customer queries", "Log issues accurately", "Meet response-time targets"],
    "Kannada or Hindi"],
  [12, "Customer Success Manager", 5001, "Bangalore", false, "Full-time", "₹10–14 LPA", false,
    "Make sure our business customers get value from our cloud products.",
    ["3+ years in customer success or account management", "Comfort with technical products", "Strong communication"],
    ["Onboard new customers", "Run quarterly reviews", "Reduce churn"],
    "SaaS experience"],
  [12, "Support Team Lead", 5002, "Mumbai", false, "Full-time", "₹6–8 LPA", false,
    "Lead a team of 12 phone banking advisors.",
    ["4+ years in customer service, 1+ year leading a team", "Banking product knowledge", "Coaching skills"],
    ["Coach and schedule the team", "Handle escalations", "Track quality and satisfaction"],
    "Six Sigma Yellow Belt"],

  // 13 Human Resources & Recruitment
  [13, "HR Business Partner", 5011, "Pune", false, "Full-time", "₹12–16 LPA", true,
    "Partner with plant leadership on hiring, engagement and building a more diverse workforce.",
    ["5+ years in HR generalist or HRBP roles", "Knowledge of labour laws", "Strong stakeholder skills"],
    ["Advise managers on people issues", "Run engagement and diversity programmes", "Lead performance reviews"],
    "Manufacturing experience"],
  [13, "Talent Acquisition Specialist", 5001, "Bangalore", true, "Full-time", "₹7–10 LPA", false,
    "Hire engineers and designers, with a focus on balanced shortlists.",
    ["2+ years in tech recruiting", "Sourcing on LinkedIn and job boards", "Good candidate experience skills"],
    ["Run end-to-end hiring", "Partner with hiring managers", "Track hiring metrics"],
    "Experience with an ATS"],
  [13, "HR Intern", 5009, "Noida", false, "Internship", "₹15,000/month", false,
    "Support our people team with hiring, onboarding and HR operations.",
    ["MBA/PGDM student in HR", "Good communication", "Organised and detail-oriented"],
    ["Schedule interviews", "Prepare onboarding documents", "Maintain employee records"],
    "Familiarity with HR software"],

  // 14 Finance & Accounting
  [14, "Accountant", 5006, "Chennai", false, "Full-time", "₹4–6 LPA", false,
    "Manage day-to-day accounting for our southern region offices.",
    ["B.Com with 2+ years in accounting", "Tally and Excel", "GST and TDS knowledge"],
    ["Maintain ledgers and reconciliations", "Prepare GST returns", "Support audits"],
    "CA Inter"],
  [14, "Financial Analyst", 5010, "Bangalore", false, "Full-time", "₹10–14 LPA", false,
    "Build budgets and forecasts for our retail and online business.",
    ["CA or MBA Finance with 2+ years", "Strong Excel modelling", "Business partnering skills"],
    ["Prepare monthly forecasts", "Analyse store profitability", "Present insights to leadership"],
    "Retail experience"],
  [14, "Chartered Accountant – Audit", 5009, "Noida", false, "Full-time", "₹12–15 LPA", true,
    "Lead statutory and internal audits for mid-sized clients.",
    ["Qualified CA", "1-3 years post-qualification audit experience", "Knowledge of Ind AS"],
    ["Plan and run audits", "Review working papers", "Present findings to clients"],
    "Big Four experience"],

  // 15 Banking & Insurance
  [15, "Credit Officer", 5002, "Mumbai", false, "Full-time", "₹7–10 LPA", false,
    "Assess loan applications from salaried and self-employed customers.",
    ["2+ years in credit underwriting", "Ability to read financial statements", "Attention to detail"],
    ["Evaluate loan applications", "Recommend approvals", "Monitor portfolio quality"],
    "Experience in home loans"],
  [15, "Insurance Advisor", 5002, "Jaipur", false, "Part-time", "₹25,000/month + commission", false,
    "Advise families on life and health insurance, with flexible hours.",
    ["Graduate", "Good communication in Hindi and English", "IRDAI certification or willingness to get it"],
    ["Meet customers and explain products", "Help with paperwork and claims", "Build a client base"],
    "Prior sales experience"],
  [15, "Claims Executive", 5002, "Pune", false, "Full-time", "₹4–5 LPA", false,
    "Process health insurance claims quickly and fairly.",
    ["Graduate, ideally in life sciences", "1+ year in claims or TPA", "Good Excel skills"],
    ["Verify claim documents", "Coordinate with hospitals", "Resolve customer queries"],
    "Medical terminology knowledge"],

  // 16 Operations & Supply Chain
  [16, "Supply Chain Analyst", 5006, "Chennai", false, "Full-time", "₹7–10 LPA", true,
    "Improve how freight moves across our network using data.",
    ["2+ years in supply chain or operations analytics", "Strong Excel and SQL", "Problem-solving"],
    ["Analyse routes and costs", "Build performance dashboards", "Recommend improvements"],
    "Experience with TMS or WMS"],
  [16, "Warehouse Operations Manager", 5010, "Delhi", false, "Full-time", "₹9–13 LPA", false,
    "Run a 2 lakh sq. ft. fulfilment centre and a team of 150.",
    ["5+ years in warehouse operations", "Team leadership", "Knowledge of WMS"],
    ["Plan daily operations", "Ensure safety and accuracy", "Lead and develop the team"],
    "Lean or Six Sigma"],
  [16, "Procurement Executive", 5011, "Pune", false, "Full-time", "₹5–7 LPA", false,
    "Source raw materials and components at the right cost and quality.",
    ["2+ years in procurement", "SAP MM experience", "Negotiation skills"],
    ["Raise and track purchase orders", "Evaluate vendors", "Negotiate prices"],
    "Engineering background"],

  // 17 Administration & Office Support
  [17, "Office Administrator", 5009, "Noida", false, "Full-time", "₹3.5–5 LPA", false,
    "Keep our office running smoothly for 120 colleagues.",
    ["2+ years in office administration", "MS Office", "Vendor coordination"],
    ["Manage facilities and supplies", "Coordinate travel and events", "Support new joiners"],
    "Experience with expense tools"],
  [17, "Executive Assistant", 5002, "Mumbai", false, "Full-time", "₹6–9 LPA", false,
    "Support our Chief Operating Officer with calendar, travel and communications.",
    ["4+ years supporting senior leaders", "Excellent organisation", "Discretion with confidential matters"],
    ["Manage calendar and meetings", "Prepare documents and presentations", "Follow up on actions"],
    "Board meeting experience"],
  [17, "Front Office Executive", 5003, "Pune", false, "Full-time", "₹2.5–3.5 LPA", false,
    "Welcome patients and visitors and manage appointments at our hospital.",
    ["Graduate", "Good communication in Marathi, Hindi and English", "Computer basics"],
    ["Register patients and book appointments", "Answer phone and walk-in queries", "Coordinate with departments"],
    "Hospital front desk experience"],

  // 18 Legal & Compliance
  [18, "Legal Associate", 5009, "Delhi", false, "Full-time", "₹8–12 LPA", false,
    "Draft and review commercial contracts for our clients.",
    ["LLB with 2+ years in corporate law", "Strong drafting skills", "Knowledge of contract law"],
    ["Draft and review contracts", "Research legal issues", "Advise clients"],
    "Law firm experience"],
  [18, "Compliance Officer", 5002, "Mumbai", false, "Full-time", "₹12–18 LPA", true,
    "Make sure our banking operations meet RBI rules.",
    ["4+ years in banking compliance", "Knowledge of RBI and KYC/AML rules", "Strong judgement"],
    ["Monitor regulatory changes", "Run compliance reviews", "Train teams"],
    "CS or LLB"],
  [18, "Company Secretary", 5007, "Hyderabad", false, "Full-time", "₹9–13 LPA", false,
    "Manage secretarial and governance work for a listed pharmaceutical company.",
    ["Qualified CS with 3+ years", "Companies Act and SEBI LODR", "Board meeting management"],
    ["Organise board and committee meetings", "File statutory returns", "Maintain registers"],
    "Listed company experience"],

  // 19 Consulting
  [19, "Management Consultant", 5009, "Delhi", false, "Full-time", "₹18–25 LPA", true,
    "Solve strategy and operations problems for leading Indian companies.",
    ["MBA from a reputed institute", "2-4 years in consulting or strategy", "Structured problem-solving"],
    ["Run analyses and workshops", "Build client presentations", "Lead workstreams"],
    "Sector expertise in retail or manufacturing"],
  [19, "Business Analyst", 5009, "Noida", true, "Full-time", "₹8–12 LPA", false,
    "Turn client needs into clear requirements for technology projects.",
    ["2+ years as a business analyst", "Requirements writing", "Process mapping"],
    ["Gather and document requirements", "Map processes", "Support testing"],
    "Domain knowledge in BFSI"],
  [19, "HR Consultant", 5009, "Remote (India)", true, "Part-time", "₹60,000/month", false,
    "Advise client companies on policies, pay and people practices, 20-25 hours a week.",
    ["6+ years in HR, ideally in consulting", "Policy design experience", "Client-facing skills"],
    ["Review and draft HR policies", "Run compensation benchmarking", "Present recommendations"],
    "SHRM or similar certification"],

  // 20 Healthcare & Nursing
  [20, "Staff Nurse – ICU", 5003, "Pune", false, "Full-time", "₹4–6 LPA", true,
    "Provide critical care to patients in our 40-bed ICU.",
    ["B.Sc. Nursing with valid registration", "1+ year ICU experience", "BLS/ACLS certification"],
    ["Monitor and care for patients", "Give medicines and treatments", "Keep accurate records"],
    "Cardiac ICU experience"],
  [20, "Clinical Dietitian", 5003, "Mumbai", false, "Full-time", "₹4–5.5 LPA", false,
    "Plan nutrition for inpatients and run outpatient diet clinics.",
    ["M.Sc. in Nutrition or Dietetics", "1+ year hospital experience", "Good counselling skills"],
    ["Assess patients' nutrition needs", "Plan therapeutic diets", "Counsel patients and families"],
    "Registered Dietitian (RD)"],
  [20, "Physiotherapist", 5003, "Pune", false, "Part-time", "₹30,000/month", false,
    "Treat outpatients at our sports and rehab clinic, mornings only.",
    ["BPT or MPT", "1+ year clinical experience", "Good patient communication"],
    ["Assess and treat patients", "Create home exercise plans", "Track progress"],
    "Sports physiotherapy experience"],

  // 21 Pharmaceutical & Life Sciences
  [21, "Regulatory Affairs Associate", 5007, "Hyderabad", false, "Full-time", "₹6–9 LPA", false,
    "Prepare dossiers for product approvals in regulated markets.",
    ["M.Pharm or M.Sc.", "1-3 years in regulatory affairs", "Knowledge of CTD format"],
    ["Compile and review dossiers", "Respond to regulator queries", "Track submissions"],
    "US FDA or EU submissions"],
  [21, "Medical Representative", 5007, "Kochi", false, "Full-time", "₹3.5–5 LPA + incentives", false,
    "Build relationships with doctors and pharmacies in the Kochi area.",
    ["B.Pharm or B.Sc.", "Two-wheeler and valid licence", "Good communication"],
    ["Visit doctors and explain products", "Meet sales targets", "Report market feedback"],
    "Malayalam language skills"],
  [21, "Clinical Research Coordinator", 5007, "Hyderabad", false, "Full-time", "₹5–7 LPA", true,
    "Coordinate clinical trials across partner hospitals.",
    ["Life sciences degree", "1+ year in clinical research", "Knowledge of ICH-GCP"],
    ["Coordinate trial activities at sites", "Maintain trial documents", "Support patient recruitment"],
    "Certification in clinical research"],

  // 22 Education & Teaching
  [22, "Mathematics Teacher (Grades 6-10)", 5004, "Delhi", false, "Full-time", "₹5–7 LPA", true,
    "Teach mathematics in a way that builds confidence and curiosity.",
    ["B.Ed. with a degree in Mathematics", "2+ years teaching experience", "Classroom management skills"],
    ["Plan and deliver lessons", "Assess student progress", "Meet parents"],
    "Experience with CBSE"],
  [22, "Online English Tutor", 5004, "Remote (India)", true, "Part-time", "₹400/hour", false,
    "Teach spoken English to small groups of students online, evenings and weekends.",
    ["Excellent spoken English", "Teaching or tutoring experience", "Reliable internet connection"],
    ["Run live online classes", "Give feedback on speaking", "Track student progress"],
    "TEFL or CELTA"],
  [22, "Curriculum Designer", 5004, "Delhi", true, "Full-time", "₹8–11 LPA", false,
    "Design engaging science lessons and activities for our learning app.",
    ["3+ years in teaching or curriculum design", "Strong science background", "Good writing skills"],
    ["Design lesson plans and assessments", "Work with illustrators and video teams", "Review content with teachers"],
    "Instructional design certification"],

  // 23 Engineering & Manufacturing
  [23, "Mechanical Design Engineer", 5011, "Pune", false, "Full-time", "₹6–9 LPA", false,
    "Design precision components for automotive customers.",
    ["B.E. Mechanical", "2+ years in product design", "SolidWorks or CATIA"],
    ["Create 3D models and drawings", "Run tolerance analysis", "Work with production teams"],
    "GD&T knowledge"],
  [23, "Production Supervisor", 5011, "Pune", false, "Full-time", "₹4.5–6 LPA", true,
    "Lead a shift team on our CNC machining line.",
    ["Diploma or B.E. Mechanical", "3+ years in production", "Team handling"],
    ["Plan shift production", "Ensure quality and safety", "Train operators"],
    "5S and Kaizen experience"],
  [23, "Electrical Engineer – Maintenance", 5011, "Ahmedabad", false, "Full-time", "₹5–7 LPA", false,
    "Keep our plant's electrical systems safe and running.",
    ["B.E. Electrical", "2+ years in plant maintenance", "PLC basics"],
    ["Run preventive maintenance", "Fix breakdowns", "Maintain safety records"],
    "Experience with Siemens PLCs"],

  // 24 Research & Development
  [24, "Research Scientist – Formulation", 5007, "Hyderabad", false, "Full-time", "₹9–13 LPA", true,
    "Develop new oral dosage formulations from lab to pilot scale.",
    ["M.Pharm or Ph.D. in Pharmaceutics", "2+ years in formulation R&D", "Knowledge of QbD"],
    ["Design and run experiments", "Scale up formulations", "Write technical reports"],
    "Patent drafting experience"],
  [24, "R&D Engineer – Materials", 5011, "Pune", false, "Full-time", "₹8–12 LPA", false,
    "Test new materials for lighter, stronger components.",
    ["M.Tech in Materials or Metallurgy", "Lab testing experience", "Data analysis skills"],
    ["Plan material tests", "Analyse results", "Work with design teams"],
    "Experience with composites"],
  [24, "Research Associate – Social Impact", 5013, "Kolkata", false, "Full-time", "₹4–6 LPA", false,
    "Study the impact of our programmes on women's incomes and health.",
    ["Master's in economics, sociology or public policy", "Survey design and analysis", "Stata, R or Python"],
    ["Design surveys and studies", "Analyse field data", "Write research reports"],
    "Bengali language skills"],

  // 25 Media & Communications
  [25, "Communications Manager", 5013, "Kolkata", false, "Full-time", "₹7–10 LPA", false,
    "Tell the stories of the women and communities we work with.",
    ["4+ years in communications or journalism", "Excellent writing in English", "Media relations"],
    ["Write stories, reports and press releases", "Manage social media", "Work with media"],
    "Photography or video skills"],
  [25, "Video Producer", 5014, "Delhi", false, "Full-time", "₹6–9 LPA", true,
    "Produce short documentaries and explainers on business and culture.",
    ["3+ years producing video", "Adobe Premiere or Final Cut", "Storytelling skills"],
    ["Plan and shoot videos", "Edit and publish", "Work with reporters"],
    "Motion graphics"],
  [25, "Public Relations Executive", 5008, "Gurugram", false, "Full-time", "₹4–6 LPA", false,
    "Get our clients' stories into newspapers, magazines and podcasts.",
    ["1-3 years in PR", "Good media contacts", "Clear writing"],
    ["Write press releases", "Pitch stories to journalists", "Track coverage"],
    "Experience with tech clients"],

  // 26 Hospitality & Tourism
  [26, "Guest Relations Manager", 5012, "Goa", false, "Full-time", "₹5–7 LPA", true,
    "Make every guest's stay at our boutique resort memorable.",
    ["3+ years in hotel guest relations", "Excellent communication", "Calm problem-solving"],
    ["Welcome and look after guests", "Handle feedback and complaints", "Coordinate with all departments"],
    "A foreign language"],
  [26, "Travel Consultant", 5012, "Jaipur", false, "Full-time", "₹3.5–5 LPA", false,
    "Plan custom holidays across Rajasthan for domestic and international travellers.",
    ["1-2 years in travel sales", "Knowledge of Rajasthan destinations", "Booking systems"],
    ["Design itineraries", "Make bookings", "Support travellers during trips"],
    "IATA certification"],
  [26, "Hotel Operations Trainee", 5012, "Kochi", false, "Internship", "₹15,000/month + stay", false,
    "A six-month rotation across front office, food and beverage, and housekeeping.",
    ["Hotel management student or graduate", "Willingness to work shifts", "Good attitude"],
    ["Learn each department's work", "Support daily operations", "Complete a project"],
    "Malayalam language skills"],

  // 27 Retail & E-commerce
  [27, "Category Manager – Fashion", 5010, "Bangalore", false, "Full-time", "₹15–20 LPA", false,
    "Grow our women's fashion category online and in stores.",
    ["4+ years in category management or buying", "Strong commercial skills", "Fashion sense"],
    ["Plan assortment and pricing", "Work with brands and sellers", "Own category sales and margin"],
    "E-commerce experience"],
  [27, "Store Manager", 5010, "Chandigarh", false, "Full-time", "₹6–8 LPA", true,
    "Run our flagship lifestyle store and a team of 25.",
    ["4+ years in retail, 1+ year as store or assistant manager", "Team leadership", "Customer focus"],
    ["Hit sales targets", "Lead and schedule the team", "Maintain visual merchandising"],
    "Fashion retail experience"],
  [27, "E-commerce Catalogue Executive", 5010, "Bangalore", true, "Full-time", "₹3–4 LPA", false,
    "Make sure our product listings are accurate, complete and easy to find.",
    ["Graduate", "Good Excel skills", "Attention to detail"],
    ["Upload and update product listings", "Check images and descriptions", "Fix catalogue errors"],
    "Experience on marketplaces"],

  // 28 Fashion & Beauty
  [28, "Fashion Designer", 5005, "Mumbai", false, "Full-time", "₹6–9 LPA", true,
    "Design seasonal collections for our womenswear label.",
    ["Degree in fashion design", "2+ years designing collections", "Adobe Illustrator"],
    ["Create designs and tech packs", "Select fabrics and trims", "Work with sampling teams"],
    "Knowledge of Indian textiles"],
  [28, "Makeup Artist", 5012, "Goa", false, "Part-time", "₹35,000/month", false,
    "Provide bridal and event makeup for weddings at our resorts.",
    ["Certified makeup artist", "Portfolio of bridal work", "Good client skills"],
    ["Provide makeup for guests", "Run trials with brides", "Maintain a professional kit"],
    "Hair styling skills"],
  [28, "Visual Merchandiser", 5010, "Mumbai", false, "Full-time", "₹4–6 LPA", false,
    "Create window and in-store displays that bring our collections to life.",
    ["2+ years in visual merchandising", "Strong design sense", "Willingness to travel to stores"],
    ["Design and set up displays", "Train store teams", "Roll out seasonal looks"],
    "Fashion retail experience"],

  // 29 Social Work & NGO
  [29, "Programme Manager – Livelihoods", 5013, "Kolkata", false, "Full-time", "₹8–11 LPA", true,
    "Lead our programme helping 5,000 women start and grow small businesses.",
    ["Master's in social work or development studies", "5+ years running programmes", "Team leadership"],
    ["Plan and run the programme", "Manage budgets and partners", "Report to donors"],
    "Microfinance experience"],
  [29, "Community Mobiliser", 5013, "Kolkata", false, "Full-time", "₹2.5–3.5 LPA", false,
    "Work with women's self-help groups in villages near Kolkata.",
    ["Graduate", "Fluent in Bengali", "Comfortable with field travel"],
    ["Organise community meetings", "Support self-help groups", "Collect field data"],
    "Experience with SHGs"],
  [29, "Fundraising Officer", 5013, "Remote (India)", true, "Full-time", "₹5–7 LPA", false,
    "Raise funds from individuals and companies for our programmes.",
    ["2+ years in fundraising or sales", "Excellent writing", "CSR knowledge"],
    ["Write proposals", "Build donor relationships", "Run online campaigns"],
    "Grant writing experience"],

  // 30 Freelance & Remote Work
  [30, "Freelance Illustrator", 5004, "Remote (India)", true, "Part-time", "₹1,500–3,000 per illustration", false,
    "Illustrate stories and lessons for our children's learning app, project by project.",
    ["A strong illustration portfolio", "Procreate or Adobe Illustrator", "Ability to meet deadlines"],
    ["Create illustrations from briefs", "Revise based on feedback", "Deliver print and web files"],
    "Children's book experience"],
  [30, "Remote Virtual Assistant", 5009, "Remote (India)", true, "Part-time", "₹25,000/month", true,
    "Support our consultants with scheduling, research and documents, 4 hours a day.",
    ["1+ year in an admin or assistant role", "Google Workspace", "Reliable internet connection"],
    ["Manage calendars and email", "Do online research", "Prepare documents"],
    "Experience with Notion"],
  [30, "Freelance Translator (Hindi–English)", 5014, "Remote (India)", true, "Part-time", "₹1.5 per word", false,
    "Translate articles and podcast transcripts between Hindi and English.",
    ["Native-level Hindi and English", "2+ years translating", "Attention to detail"],
    ["Translate articles and scripts", "Proofread translations", "Follow the style guide"],
    "Experience with CAT tools"],
];

const companyById = new Map(companies.map((c) => [c.companyId, c]));
const seedJobIds = jobs.map((_, i) => FIRST_JOB_ID + i);
const seedCompanyIds = companies.map((c) => c.companyId);

function buildJob(row, i) {
  const [categoryId, title, companyId, location, remote, jobType, salary, featured,
    description, requirements, responsibilities, niceToHave] = row;
  const company = companyById.get(companyId);
  if (!company) throw new Error(`Job "${title}" refers to unknown company ${companyId}`);
  const where = remote
    ? location.startsWith("Remote") ? "Fully remote within India" : `Remote, with occasional visits to ${location}`
    : `On-site in ${location}`;
  return {
    id: FIRST_JOB_ID + i,
    title,
    location,
    remote,
    categoryIds: [categoryId],
    jobType,
    description,
    featured,
    companyId,
    salary,
    roles: [
      {
        requirements,
        responsibilities,
        optionalConditions: [niceToHave],
        importantDetails: [`${jobType} · ${where}`, company.perk],
      },
    ],
    // newest first: spread the jobs over the last ~60 days
    daysAgo: (i * 7) % 61,
  };
}

async function remove() {
  const jobsResult = await JobData.deleteMany({
    id: { $in: seedJobIds },
    companyId: { $in: seedCompanyIds },
  });
  const companiesResult = await Company.deleteMany({
    companyId: { $in: seedCompanyIds },
    createdBy: SEED_OWNER,
  });
  console.log(`Removed ${jobsResult.deletedCount} sample jobs and ${companiesResult.deletedCount} sample companies.`);
}

async function seed({ dryRun = false } = {}) {
  const built = jobs.map(buildJob);

  // 1. every category must exist
  const categoryIds = new Set((await Category.find({}, { id: 1 })).map((c) => c.id));
  const missing = [...new Set(built.map((j) => j.categoryIds[0]))].filter((id) => !categoryIds.has(id));
  if (missing.length) throw new Error(`Missing categories ${missing.join(", ")}. Run scripts/seedCategories.js first.`);

  // 2. never overwrite someone else's job or company
  const clashingJobs = await JobData.find(
    { id: { $in: seedJobIds }, companyId: { $nin: seedCompanyIds } },
    { id: 1, companyId: 1 }
  );
  if (clashingJobs.length) {
    throw new Error(`Job ids already used by other companies: ${clashingJobs.map((j) => j.id).join(", ")}`);
  }
  const clashingCompanies = await Company.find(
    { companyId: { $in: seedCompanyIds }, createdBy: { $ne: SEED_OWNER } },
    { companyId: 1 }
  );
  if (clashingCompanies.length) {
    throw new Error(`Company ids already used: ${clashingCompanies.map((c) => c.companyId).join(", ")}`);
  }

  // 3. validate everything against the schemas before writing anything
  const now = Date.now();
  for (const j of built) {
    const { daysAgo, ...doc } = j;
    const err = new JobData({ ...doc, datePosted: new Date(now - daysAgo * DAY) }).validateSync();
    if (err) throw new Error(`Job ${j.id} is invalid: ${err.message}`);
  }
  for (const c of companies) {
    const { perk, ...doc } = c;
    const err = new Company({ ...doc, createdBy: SEED_OWNER }).validateSync();
    if (err) throw new Error(`Company ${c.companyId} is invalid: ${err.message}`);
  }

  if (dryRun) {
    const perCategory = {};
    built.forEach((j) => (perCategory[j.categoryIds[0]] = (perCategory[j.categoryIds[0]] || 0) + 1));
    console.log(`Dry run OK: ${built.length} jobs in ${Object.keys(perCategory).length} categories (${[...new Set(Object.values(perCategory))].join("/")} each), ${companies.length} companies, ${built.filter((j) => j.featured).length} featured. Nothing written.`);
    return;
  }

  // 4. write jobs (datePosted only on first insert)
  const jobResult = await JobData.bulkWrite(
    built.map(({ daysAgo, ...doc }) => ({
      updateOne: {
        filter: { id: doc.id },
        update: {
          $set: doc,
          $setOnInsert: { datePosted: new Date(now - daysAgo * DAY) },
        },
        upsert: true,
      },
    }))
  );

  // 5. write companies, with jobsPosted matching the stored jobs
  const stored = await JobData.find({ id: { $in: seedJobIds } }, { id: 1, companyId: 1, datePosted: 1 });
  const companyResult = await Company.bulkWrite(
    companies.map(({ perk, ...doc }) => ({
      updateOne: {
        filter: { companyId: doc.companyId },
        update: {
          $set: {
            ...doc,
            createdBy: SEED_OWNER,
            jobsPosted: stored
              .filter((j) => j.companyId === doc.companyId)
              .map((j) => ({ jobId: j.id, datePosted: j.datePosted })),
          },
        },
        upsert: true,
      },
    }))
  );

  console.log(
    `Jobs: ${jobResult.upsertedCount} inserted, ${jobResult.modifiedCount} updated (ids ${seedJobIds[0]}-${seedJobIds.at(-1)}).`
  );
  console.log(
    `Companies: ${companyResult.upsertedCount} inserted, ${companyResult.modifiedCount} updated (ids ${seedCompanyIds[0]}-${seedCompanyIds.at(-1)}).`
  );
}

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    if (process.argv.includes("--remove")) await remove();
    else await seed({ dryRun: process.argv.includes("--dry-run") });
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
