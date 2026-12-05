// All site copy lives here so pages stay layout-only.

export const INDUSTRIES = [
  {
    id: 'manufacturing',
    code: 'S-01',
    name: 'Manufacturing',
    still: '/3d/stills/still-0.jpg',
    alt: 'Rendered model of a factory hall with machines, a conveyor and storage racks',
    summary: 'Production tracking, quality checks, inventory and ERP links, maintenance, shop-floor training.',
    problems: [
      'The production schedule lives in a spreadsheet one person understands.',
      'Quality checks are on paper and typed in later, or never.',
      'The ERP knows what was ordered, but nobody knows what is on the floor right now.',
      'Training a new hire depends on whoever has time to show them.',
    ],
    systems: ['Production tracking', 'Quality and inspection apps', 'Inventory and ERP sync', 'Maintenance scheduling', 'Training platforms (LMS)', 'Output and downtime dashboards'],
  },
  {
    id: 'professional-services',
    code: 'S-02',
    name: 'Professional services',
    still: '/3d/stills/still-1.jpg',
    alt: 'Rendered model of a practice with reception, consult rooms and a meeting room',
    summary: 'Law firms, clinics, accountancies. Client portals, intake and scheduling, case tracking, document automation.',
    problems: [
      'Clients email documents back and forth and call to ask for updates.',
      'Intake happens on paper or in a form that nobody connects to anything.',
      'Bookings are made by phone and no-shows go unnoticed.',
      'Case and matter status lives in several places at once.',
    ],
    systems: ['Client portals', 'Online intake and booking', 'Case and matter tracking', 'Document automation', 'Billing and payment links', 'Practice dashboards'],
  },
  {
    id: 'real-estate',
    code: 'S-03',
    name: 'Real estate',
    still: '/3d/stills/still-2.jpg',
    alt: 'Rendered model of two residential buildings on a street with parked cars and trees',
    summary: 'Property and tenant management, lead pipelines, lease workflows, listing sites.',
    problems: [
      'The rent roll lives in Excel and is out of date by Tuesday.',
      'Tenant requests arrive by email, WhatsApp and phone, with no single queue.',
      'Lease renewals and notices are tracked by memory.',
      'Owners ask for reports that take a day to assemble.',
    ],
    systems: ['Unit and tenant registers', 'Tenant portals and request queues', 'Lease workflows and reminders', 'Lead pipelines', 'Listing sites', 'Owner reporting'],
  },
  {
    id: 'architecture-engineering',
    code: 'S-04',
    name: 'Architecture & engineering',
    still: '/3d/stills/still-3.jpg',
    alt: 'Rendered model of a concrete-frame building under construction with a tower crane',
    summary: 'Drawing and document control, RFIs and submittals, field reports, resource planning.',
    problems: [
      'RFIs and submittals get lost between email threads and consultants.',
      'Nobody is sure which drawing revision is current on site.',
      'Field reports are photos in a group chat.',
      'Staffing across projects is planned in a spreadsheet.',
    ],
    systems: ['RFI and submittal registers', 'Drawing and document control', 'Field reporting apps', 'Resource and fee planning', 'Client and consultant portals', 'Project dashboards'],
  },
]

export const BUILDS = [
  { title: 'Internal tools', desc: 'Replace the spreadsheet and the paper form with an app your team opens every morning.' },
  { title: 'Client and customer portals', desc: 'Let clients book, upload, sign, pay and check status without calling you.' },
  { title: 'Integrations and automation', desc: 'Make the ERP, accounting and CRM talk to each other, so nobody types data twice.' },
  { title: 'Dashboards and reporting', desc: 'The numbers you chase every Monday, live, from the systems you already run.' },
  { title: 'Training platforms (LMS)', desc: 'Courses, sign-offs and certifications built around your roles and procedures.' },
]

export const NOTES = [
  { title: 'AI where it earns its place', desc: 'Reading documents, searching records, forecasting demand. Never added as decoration.' },
  { title: 'Cloud set up properly', desc: 'Hosting, backups and monitoring configured, documented and handed over.' },
  { title: 'Secure by default', desc: 'Role-based access, audit logs, and a security review before launch.' },
  { title: 'Yours to keep', desc: 'The code, the data and the accounts belong to you from day one.' },
]

export const PROCESS_STEPS = [
  { code: '01 · Map', title: 'Map the operation', desc: 'We sit with the people doing the work and map how it really runs. You get a written scope with milestones and cost.' },
  { code: '02 · Design', title: 'Design the system', desc: 'Screens and data model, reviewed with your team before any code is written.' },
  { code: '03 · Build', title: 'Build in short cycles', desc: 'Working software you can try as we go, never a big reveal at the end.' },
  { code: '04 · Hand over', title: 'Launch and hand over', desc: 'Deployed, documented, your team trained. Support continues if you want it.' },
]

export const FAQ = [
  {
    q: 'Why custom software instead of an off-the-shelf product?',
    a: 'Often you should buy. We say so when a product fits. Custom makes sense when the product forces your team to work around it, or when the real work happens between systems that do not talk to each other.',
  },
  {
    q: 'How long does a typical project take?',
    a: 'A focused integration can ship in 4 to 6 weeks. A full platform build typically runs 3 to 6 months. We set the timeline in the mapping stage, before any build starts.',
  },
  {
    q: 'Do you work with our existing systems?',
    a: 'Yes. Most of what we build connects to what you already run: your ERP, accounting package, case system or document store.',
  },
  {
    q: 'Who owns the code?',
    a: 'You do. The code, the data and the cloud accounts are yours from day one, and everything is documented at handover.',
  },
  {
    q: 'Do you work with in-house teams?',
    a: 'Yes. We can lead the build, or work alongside your developers or IT provider.',
  },
  {
    q: 'What happens after launch?',
    a: 'Every project includes a handover period with documentation and training. Ongoing support and improvements are available on a monthly plan.',
  },
]

export const CASE_STUDIES = [
  {
    id: 'plato',
    tag: 'Hospitality · Operations',
    title: 'Project PLATO',
    subtitle: 'Operations and resource management for restaurants and hotels',
    description:
      'Enterprise-grade reliability applied to day-to-day operations and resource tracking, built for the needs of emerging markets.',
    points: [
      { title: 'Operational efficiency', desc: 'Software shaped around restaurant and hotel workflows.' },
      { title: 'Market localisation', desc: 'Built first for the operational needs of the Ethiopian market.' },
      { title: 'Scales with the business', desc: 'From a single site to multi-location operations.' },
    ],
    stack: ['PostgreSQL', 'React and TypeScript', 'Node.js services', 'Offline-first PWA'],
  },
  {
    id: 'argus',
    tag: 'Autonomous navigation',
    title: 'Project ARGUS',
    subtitle: 'Positioning for places where standard navigation falls short',
    description:
      'Reliable, hardware-agnostic positioning for environments where standard navigation infrastructure is not enough.',
    points: [
      { title: 'Modular architecture', desc: 'Designed to fit a range of hardware platforms.' },
      { title: 'SLAM integration', desc: 'Simultaneous localisation and mapping for real-time spatial awareness.' },
      { title: 'Standalone operation', desc: 'Runs fully on the device, for edge deployments.' },
    ],
    stack: ['NVIDIA Jetson / Edge TPU', 'LiDAR and stereo vision', 'ROS 2', 'Real-time SLAM'],
  },
]

export const FOUNDERS = [
  { name: 'Devyansh Shrivastava', role: 'CEO & Founder', email: 'devyansh@kalixsystems.com' },
  { name: 'Atharva Shrivastava', role: 'CTO & Co-founder', email: 'atharva@kalixsystems.com' },
]
