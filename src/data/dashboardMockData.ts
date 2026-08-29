import { 
  ConversationThread, 
  SavedAnswer, 
  CampusDocument, 
  SourceReference,
  ChatMessage 
} from '../types';

export const DEFAULT_CONVERSATIONS: ConversationThread[] = [
  {
    id: 'thread-btech-cse',
    title: 'Admission eligibility',
    category: 'Admissions',
    lastQuestion: 'What are the eligibility requirements for B.Tech CSE?',
    date: 'Today',
    messageCount: 2,
    messages: [
      {
        id: 'msg-1',
        sender: 'user',
        text: 'What are the eligibility requirements for B.Tech CSE?',
        timestamp: '10:14 AM'
      },
      {
        id: 'msg-2',
        sender: 'ai',
        text: 'According to the **2026–27 admission documents**, candidates applying for **B.Tech Computer Science and Engineering (CSE)** must satisfy the following criteria:\n\n1. **Academic Qualification**: Minimum aggregate of **60% in 10+2 (Higher Secondary)** or equivalent examination with **Physics, Mathematics, and Chemistry/Computer Science** as compulsory subjects.\n2. **Entrance Merit**: Valid percentile rank in the State Centralized Engineering Entrance Test or JEE Main score mapped through the institutional counseling allocation portal.\n3. **Lateral Entry (Direct 2nd Year)**: Diploma holders in Engineering/Technology with minimum 65% aggregate are eligible for 10% designated supernumerary quota seats.',
        timestamp: '10:14 AM',
        isSaved: true,
        feedback: 'helpful',
        ragDetails: {
          query: 'B.Tech CSE eligibility requirements 2026-27',
          embeddingDimensions: 1536,
          totalChunksSearched: 1842,
          relevantChunksFound: 3,
          topRelevanceScore: 96,
          searchLatencyMs: 240,
          partition: 'Admissions & Academic Intake',
          steps: [
            { title: 'Query processed', description: 'Normalized student question and extracted semantic keywords (B.Tech, CSE, Eligibility, 2026-27).', status: 'complete' },
            { title: 'Relevant knowledge retrieved', description: 'Matched 3 relevant chunks out of 1,842 vector partitions with cosine similarity > 0.85.', status: 'complete' },
            { title: 'Context provided to AI', description: 'Loaded verified clauses from Admission Handbook and CSE Guidelines into context window.', status: 'complete' },
            { title: 'Answer generated', description: 'Synthesized strict, hallucination-free response matching official intake bylaws.', status: 'complete' },
            { title: 'Sources attached', description: 'Direct page references and exact paragraph excerpts linked for auditing.', status: 'complete' }
          ]
        },
        sources: [
          {
            id: 'src-1',
            title: '2026–27 Admission Handbook',
            page: 'Page 12',
            totalPages: 48,
            relevance: 96,
            snippet: 'Candidates seeking admission to undergraduate engineering programs (B.Tech) must have passed 10+2 with minimum 60% aggregate in Physics, Mathematics, and Chemistry/CS from a recognized board.',
            highlightText: 'must have passed 10+2 with minimum 60% aggregate in Physics, Mathematics, and Chemistry/CS',
            category: 'Admissions',
            regulationCode: 'SEC-ADM-4.1',
            issuingAuthority: 'Office of University Admissions & Counseling'
          },
          {
            id: 'src-2',
            title: 'B.Tech CSE Admission Guidelines',
            page: 'Page 4',
            totalPages: 18,
            relevance: 92,
            snippet: 'For B.Tech Computer Science & Engineering (CSE), seat allocation is determined strictly on composite merit rank. Lateral entry quota seats are capped at 10% of total sanctioned intake.',
            highlightText: 'seat allocation is determined strictly on composite merit rank',
            category: 'Engineering Intake',
            regulationCode: 'CSE-INTAKE-2026',
            issuingAuthority: 'Department of Computer Science & Engineering'
          },
          {
            id: 'src-3',
            title: 'Undergraduate Academic Regulations',
            page: 'Page 8',
            totalPages: 64,
            relevance: 87,
            snippet: 'Section 3.2: Eligibility for registration into first-semester degree programs requires submission of original transfer certificates and verified 10+2 mark sheets during physical verification.',
            highlightText: 'requires submission of original transfer certificates and verified 10+2 mark sheets',
            category: 'Academic Bylaws',
            regulationCode: 'UG-REG-3.2',
            issuingAuthority: 'Academic Council & Dean of Academics'
          }
        ]
      }
    ]
  },
  {
    id: 'thread-hostel-fee',
    title: 'Hostel fee details',
    category: 'Hostel',
    lastQuestion: 'What are the hostel fees for first-year students?',
    date: 'Today',
    messageCount: 2,
    messages: [
      {
        id: 'msg-hf-1',
        sender: 'user',
        text: 'What are the hostel fees for first-year students?',
        timestamp: '08:30 AM'
      },
      {
        id: 'msg-hf-2',
        sender: 'ai',
        text: 'According to the **Campus Residential Code & Hostel Tariff Guide 2026–27**, the fee structure for first-year resident scholars is:\n\n- **Caution Deposit (Refundable)**: ₹10,000 (one-time upon room allotment)\n- **Room Rent & Amenities**:\n  - 3-Sharing Room (Standard): ₹42,000 per academic year\n  - 2-Sharing Room (Attached Bath): ₹58,000 per academic year\n- **Mess Charges**: ₹38,500 per academic year (includes breakfast, lunch, high-tea, and dinner with dietary veg/non-veg options)\n- **Utility / High-Speed Wi-Fi Fee**: ₹4,500 per year\n\nAll hostel fees must be paid in single or two equal semester installments through the student fee ERP portal.',
        timestamp: '08:30 AM',
        isSaved: false,
        feedback: 'helpful',
        ragDetails: {
          query: 'Hostel fee structure first year students 2026-27',
          embeddingDimensions: 1536,
          totalChunksSearched: 1842,
          relevantChunksFound: 2,
          topRelevanceScore: 95,
          searchLatencyMs: 210,
          partition: 'Hostel & Residential Life',
          steps: [
            { title: 'Query processed', description: 'Identified residential category and fee tariff inquiry.', status: 'complete' },
            { title: 'Relevant knowledge retrieved', description: 'Retrieved 2 verified chunks from Residential Tariff Schedule.', status: 'complete' },
            { title: 'Context provided to AI', description: 'Extracted fee tables, mess rates, and caution deposit clauses.', status: 'complete' },
            { title: 'Answer generated', description: 'Structured itemized breakdown matching official hostel circular.', status: 'complete' },
            { title: 'Sources attached', description: 'Attached Hostel Manual and Residential Tariff Circular.', status: 'complete' }
          ]
        },
        sources: [
          {
            id: 'src-hf-1',
            title: 'Campus Residential Tariff & Living Code',
            page: 'Page 6',
            totalPages: 24,
            relevance: 95,
            snippet: 'First-year residential scholars are allotted 3-sharing rooms at ₹42,000 per annum, with optional 2-sharing rooms at ₹58,000 subject to availability. Refundable caution deposit of ₹10,000 applies.',
            highlightText: 'First-year residential scholars are allotted 3-sharing rooms at ₹42,000 per annum',
            category: 'Hostel',
            regulationCode: 'HOSTEL-TARIFF-26',
            issuingAuthority: 'Chief Warden & Residential Estate Council'
          },
          {
            id: 'src-hf-2',
            title: 'Hostel Mess & Boarding Regulations',
            page: 'Page 3',
            totalPages: 16,
            relevance: 89,
            snippet: 'Annual mess charges for residential dining stand at ₹38,500 across 10 academic operational months with multi-cuisine dining options.',
            highlightText: 'Annual mess charges for residential dining stand at ₹38,500',
            category: 'Dining & Mess',
            regulationCode: 'MESS-REG-2026',
            issuingAuthority: 'Student Dining & Catering Committee'
          }
        ]
      }
    ]
  },
  {
    id: 'thread-cse-curriculum',
    title: 'CSE curriculum',
    category: 'Academics',
    lastQuestion: 'How many credits are required for graduation in B.Tech CSE?',
    date: 'Yesterday',
    messageCount: 2,
    messages: [
      {
        id: 'msg-cse-1',
        sender: 'user',
        text: 'How many credits are required for graduation in B.Tech CSE?',
        timestamp: 'Yesterday'
      },
      {
        id: 'msg-cse-2',
        sender: 'ai',
        text: 'As per the **Undergraduate Curriculum & Credit Framework (Regulation 2026)**, a total of **160 credits** are required for the award of B.Tech CSE degree over 8 semesters:\n\n- **Basic Sciences & Mathematics**: 24 credits\n- **Engineering Sciences**: 18 credits\n- **Professional Core Courses (PCC)**: 62 credits\n- **Professional Electives (PEC)**: 18 credits\n- **Open Electives / Interdisciplinary**: 12 credits\n- **Project Work & Internship**: 16 credits\n- **Humanities, Social Sciences & Ethics**: 10 credits\n\n*Students maintaining CGPA ≥ 8.0 without backlogs may also enroll for B.Tech (Honours) by earning 18 additional specialized credits.*',
        timestamp: 'Yesterday',
        isSaved: true,
        feedback: 'helpful',
        ragDetails: {
          query: 'Credits required for graduation B.Tech CSE regulation',
          embeddingDimensions: 1536,
          totalChunksSearched: 1842,
          relevantChunksFound: 3,
          topRelevanceScore: 98,
          searchLatencyMs: 195,
          partition: 'Academics & Curricular Framework',
          steps: [
            { title: 'Query processed', description: 'Parsed credit distribution and degree qualification criteria.', status: 'complete' },
            { title: 'Relevant knowledge retrieved', description: 'Found curriculum tables from B.Tech 2026 Scheme handbook.', status: 'complete' },
            { title: 'Context provided to AI', description: 'Loaded credit tables, elective rules, and Honours requirements.', status: 'complete' },
            { title: 'Answer generated', description: 'Formatted clean category-wise credit breakdown.', status: 'complete' },
            { title: 'Sources attached', description: 'Grounded against Regulation 2026 Curriculum Syllabus.', status: 'complete' }
          ]
        },
        sources: [
          {
            id: 'src-cse-reg',
            title: 'Undergraduate Curriculum & Credit Framework 2026',
            page: 'Page 15',
            totalPages: 72,
            relevance: 98,
            snippet: 'A candidate must successfully earn a minimum of 160 credits across eight semesters to qualify for the B.Tech Degree in Computer Science and Engineering.',
            highlightText: 'minimum of 160 credits across eight semesters to qualify for the B.Tech Degree',
            category: 'Academics',
            regulationCode: 'CURR-CSE-160',
            issuingAuthority: 'Board of Studies, Computer Science'
          }
        ]
      }
    ]
  },
  {
    id: 'thread-scholarship',
    title: 'Scholarship requirements',
    category: 'Scholarships',
    lastQuestion: 'What scholarships are available and what are the renewal requirements?',
    date: 'Yesterday',
    messageCount: 2,
    messages: [
      {
        id: 'msg-sch-1',
        sender: 'user',
        text: 'What scholarships are available and what are the renewal requirements?',
        timestamp: 'Yesterday'
      },
      {
        id: 'msg-sch-2',
        sender: 'ai',
        text: 'Official institutional and government scholarship schemes include:\n\n1. **University Merit Scholarship**: 50% tuition waiver for top 5% rank holders in each branch. **Renewal**: Must maintain CGPA ≥ 8.5 with zero backlogs and 80%+ attendance.\n2. **Merit-cum-Means (MCM) Assistance**: Up to 75% tuition assistance for students with family annual income < ₹3.5 Lakhs.\n3. **National Scholarship Portal (NSP) Schemes**: Post-Matric and Central Sector schemes processed through the college Dean of Student Welfare desk.',
        timestamp: 'Yesterday',
        isSaved: true,
        feedback: 'helpful',
        ragDetails: {
          query: 'Scholarships available renewal requirements income criteria',
          embeddingDimensions: 1536,
          totalChunksSearched: 1842,
          relevantChunksFound: 2,
          topRelevanceScore: 94,
          searchLatencyMs: 230,
          partition: 'Scholarships & Student Financial Welfare',
          steps: [
            { title: 'Query processed', description: 'Mapped financial aid criteria and annual renewal conditions.', status: 'complete' },
            { title: 'Relevant knowledge retrieved', description: 'Retrieved 2 chunks from Student Aid Policy 2026-27.', status: 'complete' },
            { title: 'Context provided to AI', description: 'Provided CGPA thresholds and family income brackets.', status: 'complete' },
            { title: 'Answer generated', description: 'Outlined scholarship schemes and eligibility conditions.', status: 'complete' },
            { title: 'Sources attached', description: 'Attached Institutional Financial Aid Handbook.', status: 'complete' }
          ]
        },
        sources: [
          {
            id: 'src-sch-doc',
            title: 'Student Financial Aid & Merit Scholarship Policy',
            page: 'Page 5',
            totalPages: 22,
            relevance: 94,
            snippet: 'Merit scholarship renewals require continuous academic achievement with minimum 8.5 CGPA and 80% attendance in prior academic term.',
            highlightText: 'minimum 8.5 CGPA and 80% attendance in prior academic term',
            category: 'Scholarships',
            regulationCode: 'SCH-POL-SEC3',
            issuingAuthority: 'Dean of Student Welfare & Finance Office'
          }
        ]
      }
    ]
  },
  {
    id: 'thread-exam-dates',
    title: 'Semester examination dates',
    category: 'Exams',
    lastQuestion: 'When are the semester examinations for Fall 2026?',
    date: 'Aug 21',
    messageCount: 2,
    messages: [
      {
        id: 'msg-ex-1',
        sender: 'user',
        text: 'When are the semester examinations for Fall 2026?',
        timestamp: 'Aug 21'
      },
      {
        id: 'msg-ex-2',
        sender: 'ai',
        text: 'As per the **Academic Calendar Fall 2026 (Gazette Ref: COE-AC-2026-02)**:\n\n- **Continuous Internal Assessment 2 (CIA-2)**: October 14 – October 20, 2026\n- **Last Working Instructional Day**: November 18, 2026\n- **Practical / Laboratory End-Semester Exams**: November 23 – November 28, 2026\n- **Theory End-Semester Examinations**: December 2 – December 22, 2026\n- **Hall Ticket Generation Portal Opens**: November 25, 2026 (subject to 75% attendance clearance)',
        timestamp: 'Aug 21',
        isSaved: false,
        feedback: null,
        ragDetails: {
          query: 'Fall 2026 academic calendar semester examination dates COE',
          embeddingDimensions: 1536,
          totalChunksSearched: 1842,
          relevantChunksFound: 2,
          topRelevanceScore: 99,
          searchLatencyMs: 180,
          partition: 'Examination & Academic Calendar',
          steps: [
            { title: 'Query processed', description: 'Extracted term (Fall 2026) and exam schedule entities.', status: 'complete' },
            { title: 'Relevant knowledge retrieved', description: 'Matched exact milestones from Controller of Examination calendar.', status: 'complete' },
            { title: 'Context provided to AI', description: 'Supplied official timeline table from gazette release.', status: 'complete' },
            { title: 'Answer generated', description: 'Summarized key dates for CIA, practicals, and theory exams.', status: 'complete' },
            { title: 'Sources attached', description: 'Attached Controller of Examination Academic Gazette.', status: 'complete' }
          ]
        },
        sources: [
          {
            id: 'src-coe-cal',
            title: 'Official Academic Calendar & Examination Schedule 2026–27',
            page: 'Page 2',
            totalPages: 8,
            relevance: 99,
            snippet: 'Theory End-Semester Examinations for all enrolled undergraduate and postgraduate programs commence on December 2, 2026, and conclude on December 22, 2026.',
            highlightText: 'commence on December 2, 2026, and conclude on December 22, 2026',
            category: 'Examinations',
            regulationCode: 'COE-AC-2026-02',
            issuingAuthority: 'Office of the Controller of Examinations'
          }
        ]
      }
    ]
  }
];

export const SAVED_ANSWERS_LIST: SavedAnswer[] = [
  {
    id: 'save-1',
    title: 'B.Tech CSE Graduation Credit Requirement',
    domain: 'Academics',
    answerSummary: 'Requires 160 total credits across 8 semesters. Includes 62 core credits, 18 electives, and 16 project credits. Honours requires +18 additional credits with CGPA ≥ 8.0.',
    sourceTitle: 'Undergraduate Curriculum & Credit Framework 2026',
    sourcePage: 'Page 15',
    savedDate: 'Aug 24, 2026',
    messageId: 'msg-cse-2',
    threadId: 'thread-cse-curriculum'
  },
  {
    id: 'save-2',
    title: 'B.Tech CSE Admission Eligibility Criteria',
    domain: 'Admissions',
    answerSummary: 'Minimum 60% aggregate in 10+2 with Physics, Maths & Chemistry/CS. Admission via state counseling merit rank or JEE Main score.',
    sourceTitle: '2026–27 Admission Handbook',
    sourcePage: 'Page 12',
    savedDate: 'Aug 24, 2026',
    messageId: 'msg-2',
    threadId: 'thread-btech-cse'
  },
  {
    id: 'save-3',
    title: 'Merit Scholarship Renewal Guidelines',
    domain: 'Scholarships',
    answerSummary: '50% tuition waiver renewal demands CGPA ≥ 8.5 with zero unresolved backlogs and minimum 80% aggregate attendance.',
    sourceTitle: 'Student Financial Aid Policy',
    sourcePage: 'Page 5',
    savedDate: 'Aug 23, 2026',
    messageId: 'msg-sch-2',
    threadId: 'thread-scholarship'
  },
  {
    id: 'save-4',
    title: 'Hostel Gate Timings & Overnight Leave Rule',
    domain: 'Hostel',
    answerSummary: 'Curfew is 21:00 hrs. Overnight leave requires digital parent authorization submitted 24 hrs in advance via the residential portal.',
    sourceTitle: 'Campus Residential Code & Hostel Manual',
    sourcePage: 'Page 19',
    savedDate: 'Aug 20, 2026',
    messageId: 'msg-hf-2',
    threadId: 'thread-hostel-fee'
  }
];

export const CAMPUS_DOCUMENTS_CATALOG: CampusDocument[] = [
  {
    id: 'doc-1',
    title: '2026–27 Admission Handbook & Prospectus',
    category: 'Admissions',
    pages: 48,
    chunksCount: 284,
    lastUpdated: 'Aug 22, 2026',
    status: 'Indexed',
    issuingBody: 'Office of University Admissions',
    fileSize: '4.8 MB',
    description: 'Comprehensive entrance criteria, reservation quotas, counseling seat allotment procedures, and lateral entry rules.'
  },
  {
    id: 'doc-2',
    title: 'Undergraduate Academic Regulations (R-2026)',
    category: 'Academics',
    pages: 64,
    chunksCount: 342,
    lastUpdated: 'Aug 18, 2026',
    status: 'Indexed',
    issuingBody: 'Academic Council & Dean of Academics',
    fileSize: '6.2 MB',
    description: 'Credit structure, minimum attendance mandates, elective enrollment rules, grading schemes, and graduation criteria.'
  },
  {
    id: 'doc-3',
    title: 'Campus Residential Code & Hostel Living Manual',
    category: 'Hostel',
    pages: 24,
    chunksCount: 118,
    lastUpdated: 'Aug 10, 2026',
    status: 'Indexed',
    issuingBody: 'Chief Warden Council',
    fileSize: '2.4 MB',
    description: 'Room allotment policy, mess committee regulations, gate timings, overnight leave authorization, and resident conduct.'
  },
  {
    id: 'doc-4',
    title: 'Examination Bylaws & Evaluation Gazette 2026',
    category: 'Examinations',
    pages: 36,
    chunksCount: 196,
    lastUpdated: 'Aug 15, 2026',
    status: 'Indexed',
    issuingBody: 'Controller of Examinations',
    fileSize: '3.1 MB',
    description: 'Internal assessment weightage, revaluation procedures, supplementary examination rules, and grade moderation bylaws.'
  },
  {
    id: 'doc-5',
    title: 'Student Financial Aid & Merit Scholarship Gazette',
    category: 'Scholarships',
    pages: 22,
    chunksCount: 112,
    lastUpdated: 'Aug 12, 2026',
    status: 'Indexed',
    issuingBody: 'Dean of Student Welfare & Finance Desk',
    fileSize: '1.9 MB',
    description: 'Merit scholarships, government portal integrations, fee waiver renewal thresholds, and family income verification.'
  },
  {
    id: 'doc-6',
    title: 'Corporate Training & Placement Operations Policy',
    category: 'Placements',
    pages: 30,
    chunksCount: 164,
    lastUpdated: 'Aug 20, 2026',
    status: 'Indexed',
    issuingBody: 'Department of Training and Placements (TPO)',
    fileSize: '2.8 MB',
    description: 'Drive eligibility standards, dream offer policies, internship credit conversions, and corporate interview ethics.'
  },
  {
    id: 'doc-7',
    title: 'University Fee Structure & Payment Guidelines 2026–27',
    category: 'Fees',
    pages: 18,
    chunksCount: 94,
    lastUpdated: 'Aug 05, 2026',
    status: 'Indexed',
    issuingBody: 'Chief Finance & Accounts Bureau',
    fileSize: '1.7 MB',
    description: 'Tuition schedule, installment deadlines, late fee penalties, exam fee schedules, and refund policies.'
  },
  {
    id: 'doc-8',
    title: 'Digital Library & Research Repository Guidelines',
    category: 'Library',
    pages: 16,
    chunksCount: 78,
    lastUpdated: 'Jul 28, 2026',
    status: 'Indexed',
    issuingBody: 'University Central Library Directorate',
    fileSize: '1.4 MB',
    description: 'IEEE/ScienceDirect access protocols, book loan quotas, quiet zone bylaws, and inter-library exchange services.'
  },
  {
    id: 'doc-9',
    title: 'Institutional Code of Conduct & Anti-Ragging Manual',
    category: 'Policies',
    pages: 28,
    chunksCount: 136,
    lastUpdated: 'Aug 01, 2026',
    status: 'Indexed',
    issuingBody: 'Disciplinary Committee & Registrar Office',
    fileSize: '2.3 MB',
    description: 'Statutory anti-ragging bylaws, grievance redressal hierarchy, IT network security rules, and campus safety.'
  }
];

export const UNKNOWN_QUESTION_DEMO: { question: string; answer: string; reason: string } = {
  question: 'What will be the exact salary package of every student in the 2027 placement season?',
  answer: 'I couldn\'t find reliable information about the exact 2027 placement packages in the available college documents.',
  reason: 'The placement office documents only provide historical placement statistics up to the 2025–26 academic year and eligibility guidelines for recruitment drives. Future individual salary packages are determined dynamically by visiting companies during live campus placement drives.'
};
