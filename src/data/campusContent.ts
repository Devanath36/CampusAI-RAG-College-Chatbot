import { KnowledgeDomain, SuggestedQuestion, PipelineStep, SourceDocumentPreview, TrustPrinciple, DiscoverTopic } from '../types';

export const KNOWLEDGE_DOMAINS: KnowledgeDomain[] = [
  {
    id: 'admissions',
    name: 'Admissions',
    category: 'Enrollment & Eligibility',
    description: 'Course entry criteria, quota guidelines, document verification checklists, and application counseling procedures.',
    keyTopics: ['Eligibility Criteria', 'Reservation Norms', 'Counseling Steps', 'Seat Allotment'],
    iconName: 'GraduationCap',
    accentColor: 'indigo',
    badge: 'Institutional Intake'
  },
  {
    id: 'academics',
    name: 'Academics',
    category: 'Curriculum & Faculty',
    description: 'Course syllabi, credit distribution rules, academic calendar milestones, elective options, and attendance mandates.',
    keyTopics: ['Credit Framework', 'Attendance Minima', 'Elective Selection', 'Syllabus Regulations'],
    iconName: 'BookOpen',
    accentColor: 'blue',
    badge: 'Curricular Standards'
  },
  {
    id: 'examinations',
    name: 'Examinations',
    category: 'Evaluations & Grading',
    description: 'Continuous assessment rubrics, end-semester schedules, revaluation bylaws, grade point calculation, and hall ticket protocols.',
    keyTopics: ['Grading Scale', 'Revaluation Rules', 'Supplementary Sittings', 'Hall Ticket Rules'],
    iconName: 'FileCheck',
    accentColor: 'amber',
    badge: 'Assessment Bylaws'
  },
  {
    id: 'fees',
    name: 'Fees',
    category: 'Financial Structure',
    description: 'Tuition breakdown, installment payment schedules, fine exemption criteria, and official refund policies.',
    keyTopics: ['Tuition Breakdown', 'Installment Rules', 'Late Fee Norms', 'Refund Timeline'],
    iconName: 'CreditCard',
    accentColor: 'emerald',
    badge: 'Finance Guidelines'
  },
  {
    id: 'hostel',
    name: 'Hostel',
    category: 'Campus Living',
    description: 'Room allocation rules, curfew and night-out pass protocols, mess committee regulations, and resident safety codes.',
    keyTopics: ['Allotment Policy', 'Leave Pass Protocol', 'Mess Committee Norms', 'Resident Conduct'],
    iconName: 'Home',
    accentColor: 'rose',
    badge: 'Residential Codes'
  },
  {
    id: 'library',
    name: 'Library',
    category: 'Information Resources',
    description: 'Book borrowing limits, digital repository and IEEE/Elsevier access rules, book renewal cycles, and quiet zone codes.',
    keyTopics: ['Borrowing Quota', 'Digital Portal Access', 'Renewal Cycles', 'Inter-Library Loan'],
    iconName: 'Library',
    accentColor: 'teal',
    badge: 'Resource Access'
  },
  {
    id: 'placements',
    name: 'Placements',
    category: 'Career & Industry',
    description: 'Placement eligibility criteria, interview conduct protocols, internship credit transfers, and no-objection certificate rules.',
    keyTopics: ['Drive Eligibility', 'Dream Offer Policy', 'Internship NOC', 'Training Milestones'],
    iconName: 'Briefcase',
    accentColor: 'purple',
    badge: 'Career Office'
  },
  {
    id: 'scholarships',
    name: 'Scholarships',
    category: 'Merit & Financial Aid',
    description: 'Government scholarship application timelines, institutional merit waivers, fee concessions, and renewal terms.',
    keyTopics: ['Merit-Cum-Means', 'Government Portals', 'Renewal Standards', 'Concession Norms'],
    iconName: 'Award',
    accentColor: 'orange',
    badge: 'Student Aid'
  },
  {
    id: 'policies',
    name: 'Policies',
    category: 'Institutional Governance',
    description: 'Anti-ragging statutory mandates, grievance redressal hierarchy, code of student conduct, and IT resource usage policies.',
    keyTopics: ['Anti-Ragging Code', 'Grievance Committee', 'Disciplinary Norms', 'Network Guidelines'],
    iconName: 'ShieldAlert',
    accentColor: 'sky',
    badge: 'Statutory Manual'
  },
  {
    id: 'events',
    name: 'Events',
    category: 'Campus Life & Clubs',
    description: 'Symposium permissions, club activity registration guidelines, auditorium booking protocols, and cultural festival norms.',
    keyTopics: ['Club Registrations', 'Auditorium Booking', 'Symposium Approval', 'Cultural Fest Norms'],
    iconName: 'CalendarDays',
    accentColor: 'pink',
    badge: 'Student Affairs'
  }
];

export const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'sq-1',
    domain: 'Academics',
    question: 'What is the minimum attendance requirement to appear for end-semester exams?',
    tag: 'Academic Regulations'
  },
  {
    id: 'sq-2',
    domain: 'Hostel',
    question: 'What is the procedure for obtaining an overnight gate pass or leave slip?',
    tag: 'Residential Manual'
  },
  {
    id: 'sq-3',
    domain: 'Placements',
    question: 'What are the official eligibility criteria to register for campus recruitment drives?',
    tag: 'Placement Policy'
  },
  {
    id: 'sq-4',
    domain: 'Scholarships',
    question: 'What documents are required to renew the institutional merit scholarship?',
    tag: 'Financial Aid'
  },
  {
    id: 'sq-5',
    domain: 'Examinations',
    question: 'How do I apply for answer-sheet photocopy and grade revaluation?',
    tag: 'Exam Handouts'
  },
  {
    id: 'sq-6',
    domain: 'Library',
    question: 'How can students access institutional subscriptions for IEEE and ScienceDirect off-campus?',
    tag: 'Digital Library'
  }
];

export const HOW_IT_WORKS_STEPS: PipelineStep[] = [
  {
    stepNumber: 1,
    name: 'College Documents',
    shortDesc: 'Ingests official institutional PDFs, circulars, syllabi, handbooks, and bylaws.',
    detail: 'All institutional regulatory handbooks, course catalogues, and circular notices are parsed and structured into semantic chunks.',
    iconName: 'FileStack',
    badge: 'Data Ingestion'
  },
  {
    stepNumber: 2,
    name: 'Text Understanding',
    shortDesc: 'Extracts tables, bylaws, clauses, fee charts, and statutory regulations.',
    detail: 'Deep semantic normalization extracts clauses, definitions, eligibility tables, and multi-tier sub-regulations.',
    iconName: 'ScanText',
    badge: 'Neural Parsing'
  },
  {
    stepNumber: 3,
    name: 'Smart Retrieval',
    shortDesc: 'Performs high-precision vector and keyword lookup against indexed documents.',
    detail: 'Dense neural vector embeddings coupled with keyword anchors locate the exact relevant paragraphs and clauses across thousands of pages.',
    iconName: 'SearchCode',
    badge: 'Hybrid Vector Search'
  },
  {
    stepNumber: 4,
    name: 'Relevant Context',
    shortDesc: 'Filters, ranks, and isolates verified official clauses for grounding.',
    detail: 'Only verified institutional text passages passing confidence thresholds are selected as reference material for synthesis.',
    iconName: 'Layers',
    badge: 'Reranking & Isolation'
  },
  {
    stepNumber: 5,
    name: 'AI Generation',
    shortDesc: 'Synthesizes concise, direct, student-friendly explanations solely from verified text.',
    detail: 'Generative intelligence synthesizes the retrieved institutional clauses into clear, plain-language answers without speculative filler.',
    iconName: 'Sparkles',
    badge: 'Strict Grounded Synthesis'
  },
  {
    stepNumber: 6,
    name: 'Answer + Source',
    shortDesc: 'Delivers clear answer paired with clickable document name, page number, and clause quote.',
    detail: 'Every answer concludes with an exact citation link showing the handbook title, section code, page number, and original verbatim excerpt.',
    iconName: 'CheckCircle2',
    badge: 'Verifiable Output'
  }
];

export const DEMO_SOURCE_PREVIEWS: SourceDocumentPreview[] = [
  {
    questionTitle: 'Minimum Attendance Requirement for Semester Examinations',
    aiAnswer: 'According to the Academic Regulations handbook, students must maintain a minimum aggregate attendance of 75% in each enrolled theory and laboratory course to be eligible for end-semester examinations. A condonation range between 65% and 74% may be considered by the Academic Council strictly on valid medical grounds with an authorized medical certificate submitted within 5 working days.',
    sourceDocName: '[Institutional Academic Regulations Handbook — Regulation Code § 7.3(b)]',
    documentCategory: 'Official Academic Council Gazette',
    pageNumber: 'Page 42, Clause 7.3 — Attendance Norms & Condonation Criteria',
    regulationCode: 'REG-ACAD-SEC7.3',
    relevantPassage: '"Clause 7.3(b): Every student shall secure minimum attendance of 75% in aggregate across all registered courses. Students possessing attendance between 65% and 74.9% may apply for medical condonation accompanied by an authorized civil surgeon certificate, subject to the Dean of Academic Affairs approval."',
    timestamp: 'Verified against current academic handbook edition'
  },
  {
    questionTitle: 'Hostel Leave and Night Pass Approval Procedure',
    aiAnswer: 'Overnight leave requests must be submitted through the resident student portal at least 24 hours prior to departure. The application requires digital parent/guardian verification acknowledgment before the Resident Warden issues the authorized QR gate-exit pass.',
    sourceDocName: '[Campus Residential Code & Hostel Manual — Section 4, Rule 12]',
    documentCategory: 'Hostel Administration Guidelines',
    pageNumber: 'Page 19, Subsection 4.12 — Leave Sanctions & Gate Protocols',
    regulationCode: 'REG-HOSTEL-SEC4.12',
    relevantPassage: '"Rule 12.1: All resident students seeking leave beyond 21:00 hrs or overnight stay outside campus premises shall generate an e-gate pass via the institutional resident system, validated through registered parent confirmation."',
    timestamp: 'Verified against institutional residential guidelines'
  },
  {
    questionTitle: 'Evaluation Scheme and Supplementary Examination Eligibility',
    aiAnswer: 'End-semester evaluation constitutes 60% weightage, while Continuous Internal Assessment (CIA) accounts for 40%. A student who fails to secure the qualifying aggregate grade (Grade E or above) in any theory course is entitled to register for the Supplementary Sitting in the immediate next odd/even cycle.',
    sourceDocName: '[Examination Bylaws & Evaluation Gazette — Article 11.4]',
    documentCategory: 'Controller of Examinations Guidelines',
    pageNumber: 'Page 58, Chapter XI — Grading System & Supplementary Examinations',
    regulationCode: 'REG-EXAM-ART11.4',
    relevantPassage: '"Article 11.4: Supplementary examinations shall be scheduled at the commencement of each semester for eligible arrear candidates as per the academic calendar published by the Controller of Examinations."',
    timestamp: 'Verified against official examination bylaws'
  }
];

export const TRUST_PRINCIPLES: TrustPrinciple[] = [
  {
    id: 'source-based',
    title: 'Source-Based Answers',
    summary: 'Every response is generated directly from uploaded, verified college documentation rather than general web training or unverified assumptions.',
    verificationMethod: 'Multi-layer document chunk grounding with verbatim passage cross-matching.',
    iconName: 'FileCheck2',
    stateBadge: 'Document-Tethered'
  },
  {
    id: 'unknown-handling',
    title: 'Unknown-Question Handling',
    summary: 'When institutional documentation does not contain the answer, the AI explicitly states that the topic is not covered in official records rather than speculating.',
    verificationMethod: 'Strict thresholding preventing hallucinations and unverified assumptions.',
    iconName: 'HelpCircle',
    stateBadge: 'No Hallucination Zone'
  },
  {
    id: 'doc-backed',
    title: 'Document-Backed Responses',
    summary: 'Answers include exact citations showing handbook titles, section clauses, and page references so students and faculty can independently cross-verify.',
    verificationMethod: 'Traceable metadata schema with regulation index numbers and excerpt previews.',
    iconName: 'Compass',
    stateBadge: 'Full Citations'
  },
  {
    id: 'conversation-context',
    title: 'Conversation Context',
    summary: 'Understands follow-up clarifications within the same domain (e.g. asking about exemption criteria after inquiring about attendance rules).',
    verificationMethod: 'Session-isolated contextual memory retaining query threads securely.',
    iconName: 'MessageSquareText',
    stateBadge: 'Context Aware'
  },
  {
    id: 'secure-access',
    title: 'Secure Access',
    summary: 'Institutional regulations, circulars, and departmental data are partitioned with role-aware privacy boundaries.',
    verificationMethod: 'Restricted tenant indexing and granular institutional document access governance.',
    iconName: 'Lock',
    stateBadge: 'Tenant Protected'
  }
];

export const DISCOVER_TOPICS: DiscoverTopic[] = [
  {
    id: 'admissions',
    name: 'Admissions',
    iconName: 'GraduationCap',
    sampleQuestions: [
      'Document checklist required at the time of physical reporting',
      'Lateral entry eligibility and credit transfer guidelines',
      'Fee concession norms for government quota candidates'
    ],
    scopeNote: 'Covers undergraduate & postgraduate admission notices, eligibility rules, and allotment schedules.'
  },
  {
    id: 'academics',
    name: 'Academics',
    iconName: 'BookOpen',
    sampleQuestions: [
      'Maximum allowable open electives per semester',
      'Procedure for academic break and semester repetition',
      'Continuous assessment internal marks breakup and rubric'
    ],
    scopeNote: 'Covers university curricula, credit frameworks, attendance bylaws, and faculty office hours.'
  },
  {
    id: 'exams',
    name: 'Exams',
    iconName: 'FileCheck',
    sampleQuestions: [
      'Process for obtaining duplicate grade sheets and transcripts',
      'Revaluation deadline following grade publication',
      'Guidelines for medical absence during continuous internals'
    ],
    scopeNote: 'Covers Controller of Examination regulations, grading schemes, and hall ticket protocols.'
  },
  {
    id: 'hostel',
    name: 'Hostel',
    iconName: 'Home',
    sampleQuestions: [
      'Guidelines regarding guest accommodation in campus guest houses',
      'Hostel mess rebate eligibility during vacations and internships',
      'Rules on personal appliances and electrical safety in rooms'
    ],
    scopeNote: 'Covers resident student bylaws, gate timing protocols, room allotting, and mess policies.'
  },
  {
    id: 'placements',
    name: 'Placements',
    iconName: 'Briefcase',
    sampleQuestions: [
      'Minimum CGPA cutoff criteria for core engineering recruitment',
      'Policy on accepting multiple pre-placement internship offers',
      'Mandatory pre-placement training attendance requirements'
    ],
    scopeNote: 'Covers Placement Cell regulations, internship credit conversions, and drive protocols.'
  },
  {
    id: 'scholarships',
    name: 'Scholarships',
    iconName: 'Award',
    sampleQuestions: [
      'Eligibility criteria for university merit-cum-means assistance',
      'National Scholarship Portal (NSP) institutional verification timeline',
      'Fee waiver renewal requirements based on academic CGPA'
    ],
    scopeNote: 'Covers institutional merit waivers, statutory government aids, and application timelines.'
  }
];
