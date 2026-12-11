import { GoogleGenAI } from "@google/genai";
import { StoredDocument } from "./types.js";
import { processAndIndexDocument } from "./ragEngine.js";
import { globalVectorStore } from "./vectorStore.js";

export interface SeedDocumentDefinition {
  id: string;
  title: string;
  category: string;
  department: string;
  issuingBody: string;
  pageCount: number;
  fileSize: string;
  description: string;
  pages: { pageNumber: number; text: string }[];
}

export const SEED_CAMPUS_DOCUMENTS: SeedDocumentDefinition[] = [
  {
    id: "doc-adm-2026",
    title: "2026–27 Admission Handbook & Prospectus",
    category: "Admissions",
    department: "Admissions & Counseling",
    issuingBody: "Office of University Admissions & Counseling",
    pageCount: 48,
    fileSize: "4.8 MB",
    description: "Official eligibility criteria for B.Tech CSE and other engineering programs, entrance merit rank mapping, reservation quotas, and lateral entry rules.",
    pages: [
      {
        pageNumber: 1,
        text: `2026–27 ADMISSION HANDBOOK & GENERAL PROSPECTUS
Office of University Admissions & Counseling
Institutional Bylaw SEC-ADM-1.0

GENERAL OVERVIEW:
This handbook provides the statutory admission regulations, seat matrices, qualifying examination requirements, and counseling guidelines for undergraduate (B.Tech) and postgraduate degree programs for the academic year 2026–2027. All admissions are conducted strictly on merit through authorized centralized counseling portals.`
      },
      {
        pageNumber: 4,
        text: `SECTION 4.1: B.TECH DEGREE PROGRAM ELIGIBILITY CRITERIA (CSE, ECE, ME, CE, IT)
Regulation Code: SEC-ADM-4.1

1. Academic Qualification for First-Year B.Tech Admissions:
Candidates seeking admission to undergraduate engineering programs, including B.Tech Computer Science and Engineering (CSE), must have passed 10+2 (Higher Secondary) or equivalent examination from a recognized State or Central Board with a minimum aggregate of 60% marks in Physics, Mathematics, and Chemistry/Computer Science as compulsory subjects.

2. Minimum Subject-Wise Qualifying Scores:
- Physics: Minimum 55%
- Mathematics: Minimum 60%
- Chemistry / Computer Science / Information Technology / Biotechnology: Minimum 50%
- SC/ST/PwD candidates are eligible for a 5% relaxation in aggregate marks (minimum 55% aggregate).

3. Entrance Exam Merit & Allocation:
All admissions for open merit seats are allocated through the State Centralized Engineering Entrance Examination or normalized JEE Main Percentile rank mapped via the institutional counseling allocation portal.`
      },
      {
        pageNumber: 8,
        text: `SECTION 4.2: LATERAL ENTRY ADMISSIONS (DIRECT SECOND YEAR B.TECH)
Regulation Code: SEC-ADM-4.2

1. Eligibility for Diploma & B.Sc Degree Holders:
Candidates who have passed a 3-year State Board recognized Engineering Diploma with at least 65% aggregate marks (60% for reserved categories) are eligible for direct admission to the 3rd semester (2nd Year) of the corresponding B.Tech branch.

2. Supernumerary Quota:
Lateral entry seats are strictly capped at 10% of the sanctioned first-year intake of the respective branch (e.g., 18 supernumerary seats in B.Tech CSE). Selection is based on state lateral entrance merit ranking.

3. Bridge Course Requirements:
Lateral entry students must clear non-credit bridge courses in Calculus, Engineering Graphics, and Discrete Mathematics during their 3rd and 4th semesters.`
      },
      {
        pageNumber: 12,
        text: `SECTION 4.3: PHYSICAL DOCUMENT VERIFICATION CHECKLIST
Regulation Code: SEC-ADM-4.3

Admitted candidates must report to the Central Admissions Cell with the following original documents along with 3 self-attested photocopies:
1. 10th Standard / SSC Certificate (Proof of Date of Birth).
2. 10+2 / Intermediate Marks Statement and Pass Certificate.
3. Entrance Examination Score Card & Seat Allotment Letter.
4. Transfer Certificate (TC) & Conduct/Character Certificate from the institution last attended.
5. Migration Certificate (for boards other than State Board).
6. Community / Caste / Income Certificate (if applicable for quota/fee concession).
7. Anti-Ragging Affidavit signed by student and parent/guardian.`
      }
    ]
  },
  {
    id: "doc-acad-reg-2026",
    title: "Undergraduate Academic Regulations (R-2026)",
    category: "Academics",
    department: "Academic Affairs",
    issuingBody: "Academic Council & Dean of Academics",
    pageCount: 64,
    fileSize: "6.2 MB",
    description: "Credit framework, graduation credit requirements, attendance minima and condonation rules, grading scale, and degree classification.",
    pages: [
      {
        pageNumber: 8,
        text: `UNDERGRADUATE ACADEMIC REGULATIONS (R-2026)
Dean of Academics & Academic Council
Bylaw Code: UG-REG-2026

SECTION 2.1: CREDIT REQUIREMENT FOR GRADUATION
A candidate must successfully earn a minimum of 160 credits across eight semesters to qualify for the award of the B.Tech Degree in Computer Science and Engineering (CSE).

Credit Distribution Breakdown (B.Tech CSE - 160 Credits):
1. Basic Sciences & Mathematics (BSM): 24 Credits
2. Engineering Sciences (ESC): 18 Credits
3. Professional Core Courses (PCC): 62 Credits
4. Professional Electives (PEC): 18 Credits
5. Open Electives / Interdisciplinary (OEC): 12 Credits
6. Humanities, Social Sciences & Management (HSMC): 10 Credits
7. Project Work, Industrial Internship & Capstone: 16 Credits
Total Required for Degree: 160 Credits

B.Tech with Honours / Minor Specialization:
Students with CGPA >= 8.00 and zero backlog history at the end of the 4th semester may enroll to earn an additional 18 specialized credits (Total: 178 credits) to receive B.Tech (Honours).`
      },
      {
        pageNumber: 15,
        text: `SECTION 3.2: ATTENDANCE MANDATES & CONDONATION RULES
Regulation Code: UG-REG-3.2

1. Minimum Attendance Requirement:
Every student must secure a minimum attendance of 75% in aggregate across all lectures, tutorials, and practical sessions in each registered course to be eligible to appear for the End-Semester Examinations.

2. Attendance Condonation (65% to 74%):
Condonation of shortage of attendance between 65% and 74% may be granted by the Dean of Academics strictly on:
a) Valid medical grounds (supported by a registered medical practitioner certificate submitted to the department within 3 working days of absence).
b) Official college deputation (participation in inter-collegiate sports, academic conferences, NCC/NSS camps, or technical symposiums with prior HOD approval).
c) Payment of prescribed condonation fee of ₹1,500 per subject.

3. Strict Disqualification (< 65% Attendance):
Students having less than 65% attendance are strictly non-eligible for condonation under any circumstances. Such students will be detained in that course and must re-register for the course in the subsequent summer term or regular semester.`
      },
      {
        pageNumber: 22,
        text: `SECTION 4.1: 10-POINT GRADING SCALE & CGPA CALCULATION
Regulation Code: UG-REG-4.1

Letter Grade | Grade Points | Marks Range (%) | Description
O            | 10           | 90 - 100        | Outstanding
A+           | 9            | 80 - 89         | Excellent
A            | 8            | 70 - 79         | Very Good
B+           | 7            | 60 - 69         | Good
B            | 6            | 55 - 59         | Above Average
C            | 5            | 50 - 54         | Average / Pass
F            | 0            | < 50            | Fail / Re-appear
AB           | 0            | Absent          | Absent

Formula for Cumulative Grade Point Average (CGPA):
CGPA = Sum of (Course Credits * Grade Points Earned) / Sum of (Course Credits Registered)`
      }
    ]
  },
  {
    id: "doc-hostel-manual-2026",
    title: "Campus Residential Code & Hostel Living Manual",
    category: "Hostel",
    department: "Hostel Administration",
    issuingBody: "Chief Warden & Residential Estate Council",
    pageCount: 24,
    fileSize: "2.4 MB",
    description: "Itemized hostel fee structure, caution deposit, room allotment, gate curfew timings, overnight leave pass protocol, and mess regulations.",
    pages: [
      {
        pageNumber: 3,
        text: `CAMPUS RESIDENTIAL CODE & HOSTEL LIVING MANUAL 2026–27
Office of the Chief Warden & Residential Welfare Board
Regulation Code: HOSTEL-TARIFF-26

SECTION 1.1: HOSTEL FEE STRUCTURE FOR RESIDENT SCHOLARS
The annual residential charges for first-year and continuing students for the academic year 2026–27 are structured as follows:

1. Refundable Caution Deposit: ₹10,000 (one-time payable during hostel room admission, refunded upon course completion).
2. Room Rent & Maintenance (Annual):
   - 3-Sharing Room (Standard): ₹42,000 per academic year
   - 2-Sharing Room (Attached Bathroom): ₹58,000 per academic year
   - Single Occupancy (Final Year only): ₹72,000 per academic year
3. Mess Dining Charges: ₹38,500 per academic year (includes 4 daily meals: breakfast, lunch, evening tea/snacks, and dinner with vegetarian and non-vegetarian choices).
4. Electricity, Water & High-Speed Wi-Fi Amenity Fee: ₹4,500 per academic year.

Total Standard Hostel Fee (3-Sharing): ₹95,000 per academic year (inclusive of caution deposit). Fees can be paid in two equal semester installments via the Student Fee ERP portal.`
      },
      {
        pageNumber: 6,
        text: `SECTION 2.1: HOSTEL TIMINGS, GATE CURFEW & OVERNIGHT LEAVE RULES
Regulation Code: HOSTEL-GATE-21

1. Gate Curfew Timings:
- Sunday to Thursday: 21:00 hrs (9:00 PM) sharp.
- Friday & Saturday: 21:30 hrs (9:30 PM).
Residents entering after curfew hours must record their entry in the late register with security, and repetitive late entries result in residential conduct notices.

2. Overnight Leave & Outstation Pass Protocol:
Residents wishing to leave the hostel overnight or visit their hometown must apply for a Digital Outstation Pass through the Campus Residential Portal at least 24 hours prior to departure.
The pass requires digital OTP verification from the registered parent/guardian mobile number before the Assistant Warden approves the gate pass.

3. Visitor & Guest Policy:
Parents and authorized guardians may visit residents in the central hostel visitor lobby between 16:00 and 19:00 hrs on weekdays, and 10:00 to 18:00 hrs on weekends.`
      }
    ]
  },
  {
    id: "doc-exam-bylaws-2026",
    title: "Examination Bylaws & Evaluation Gazette 2026",
    category: "Examinations",
    department: "Examination Cell",
    issuingBody: "Controller of Examinations",
    pageCount: 36,
    fileSize: "3.1 MB",
    description: "Internal assessment weightage, end-semester evaluation, answer sheet photocopy and revaluation procedures, supplementary examination rules.",
    pages: [
      {
        pageNumber: 4,
        text: `EXAMINATION BYLAWS & EVALUATION GAZETTE 2026
Office of the Controller of Examinations
Gazette Code: EXAM-REV-2026

SECTION 2.1: ASSESSMENT WEIGHTAGE & PASSING CRITERIA
1. Evaluation Scheme:
- Continuous Internal Assessment (CIA): 40% Weightage (2 Mid-term tests, Quizzes, Assignments, and Practical Lab assessments).
- End-Semester University Examination (ESE): 60% Weightage (3-hour comprehensive theory paper).

2. Passing Standards:
A student must secure a minimum of 40% in the End-Semester Examination (24 out of 60 marks) and an overall combined score of 50% (50 out of 100 marks) to pass a course and earn course credits.`
      },
      {
        pageNumber: 7,
        text: `SECTION 3.2: ANSWER SHEET PHOTOCOPY & REVALUATION BYLAWS
Regulation Code: EXAM-REV-3.2

1. Application for Evaluated Answer Script Photocopy:
Students who wish to inspect their evaluated answer scripts must apply through the Exam Portal within 7 working days of grade publication with a fee of ₹500 per subject. Softcopy will be uploaded to student portal within 3 days.

2. Application for Grade Revaluation:
Students may apply for official revaluation within 10 working days of result declaration upon payment of ₹1,000 per theory course.
If the revaluation mark differs by more than 15% from the original score, the answer sheet is evaluated by a third independent external examiner, and the average of the two highest scores will be finalized.

3. Supplementary Examinations:
Supplementary examinations for failed theory subjects are held within 45 days after the publication of regular semester examination results, enabling students to clear backlogs without losing an academic year.`
      }
    ]
  },
  {
    id: "doc-scholarship-policy-2026",
    title: "Student Financial Aid & Merit Scholarship Gazette",
    category: "Scholarships",
    department: "Student Welfare",
    issuingBody: "Dean of Student Welfare & Finance Desk",
    pageCount: 22,
    fileSize: "1.9 MB",
    description: "Institutional merit scholarships, 50% tuition waiver criteria, Merit-cum-Means assistance, family income caps, and annual renewal guidelines.",
    pages: [
      {
        pageNumber: 3,
        text: `STUDENT FINANCIAL AID & MERIT SCHOLARSHIP POLICY 2026–27
Dean of Student Welfare & Financial Aid Cell
Policy Code: SCHOL-MERIT-50

SECTION 1.1: INSTITUTIONAL MERIT SCHOLARSHIPS
1. Top Rankers Merit Award:
Students ranking in the top 5% of their respective academic branch based on annual SGPA receive a 50% tuition fee waiver for the subsequent academic year.
Students securing 1st rank across all branches receive a 100% tuition fee waiver and Chancellor's Gold Medal commendation.

2. Annual Scholarship Renewal Conditions:
To continue receiving the Institutional Merit Scholarship, the student must:
- Maintain a minimum CGPA of 8.50 with no backlogs in any semester.
- Maintain minimum 80% aggregate attendance across all courses.
- Maintain a clean residential and campus disciplinary record with no disciplinary warnings.`
      },
      {
        pageNumber: 6,
        text: `SECTION 2.1: MERIT-CUM-MEANS (MCM) FINANCIAL AID
Regulation Code: MCM-AID-75

1. Eligibility & Income Threshold:
Undergraduate students whose annual family household income from all sources is less than ₹3,50,000 (Rupees Three Lakhs Fifty Thousand) per annum are eligible to apply for MCM tuition assistance up to 75% fee concession.

2. Document Verification Requirements:
Applicants must upload authorized Revenue Authority Income Certificate, latest Income Tax Returns / Form 16, and previous semester grade sheets to the Student Aid Portal before August 31st each academic year.

3. Government Scholarship Portal (NSP) Processing:
State and Central Post-Matric Scholarships (SC/ST/OBC/Minority schemes) are validated by the Institutional Nodal Officer within 14 working days of online student submission.`
      }
    ]
  },
  {
    id: "doc-placement-policy-2026",
    title: "Corporate Training & Placement Operations Policy",
    category: "Placements",
    department: "Training & Placement Cell (TPO)",
    issuingBody: "Department of Training and Placements (TPO)",
    pageCount: 30,
    fileSize: "2.8 MB",
    description: "Campus recruitment eligibility standards, CGPA cutoffs, Dream Offer and Super Dream guidelines, internship NOC, and corporate ethics.",
    pages: [
      {
        pageNumber: 4,
        text: `CORPORATE TRAINING & PLACEMENT OPERATIONS POLICY 2026–27
Department of Training and Placements (TPO)
Bylaw Code: TPO-DRIVE-7.0

SECTION 1.1: CAMPUS RECRUITMENT ELIGIBILITY CRITERIA
1. Minimum Academic Benchmark:
To be eligible to register for campus placement drives, students must maintain a minimum CGPA of 7.00 (or as specified by the visiting recruiter) with no standing/active backlogs at the time of the recruitment drive.

2. Dream Offer Policy:
- Core / Regular Offer: Companies offering CTC up to ₹8.0 LPA.
- Dream Offer: Companies offering CTC between ₹8.0 LPA and ₹18.0 LPA.
- Super Dream Offer: Companies offering CTC of ₹18.0 LPA and above.
A student who secures a Regular Offer is eligible to participate in up to two Dream Offer drives. Once a student secures a Dream Offer, they are only eligible for Super Dream category recruitments.`
      },
      {
        pageNumber: 9,
        text: `SECTION 2.2: 8TH SEMESTER INDUSTRIAL INTERNSHIP & NOC
Regulation Code: TPO-INTERN-NOC

1. Full-Semester Industry Internship:
Final year (8th Semester) B.Tech students who secure a full-time corporate internship through TPO with a minimum monthly stipend of ₹25,000 are eligible for Fast-Track Academic Credit Transfer.

2. No Objection Certificate (NOC) Issuance:
The TPO issues the official institutional NOC upon verification of the corporate offer letter. Students complete their Capstone Project under joint mentorship of a faculty guide and industry supervisor.`
      }
    ]
  },
  {
    id: "doc-fee-structure-2026",
    title: "University Fee Structure & Payment Guidelines 2026–27",
    category: "Fees",
    department: "Finance & Accounts",
    issuingBody: "Chief Finance & Accounts Bureau",
    pageCount: 18,
    fileSize: "1.7 MB",
    description: "Tuition fee breakdown, semester payment deadlines, late payment fines, fee refund policy under UGC regulations.",
    pages: [
      {
        pageNumber: 2,
        text: `UNIVERSITY FEE STRUCTURE & PAYMENT GUIDELINES 2026–27
Chief Finance & Accounts Bureau
Policy Code: FEE-TUIT-2026

SECTION 1.1: SEMESTER TUITION & AMENITY FEE BREAKDOWN
1. B.Tech Engineering Programs:
- Tuition Fee: ₹85,000 per semester (₹1,70,000 per academic year).
- Laboratory, Computing & Workshop Fee: ₹12,000 per semester.
- University Examination Fee: ₹2,500 per semester.
- Library & Digital Repository Fee: ₹3,000 per academic year.
- Student Insurance & Medical Clinic Coverage: ₹1,500 per academic year.

2. Payment Modes & Installment Schedule:
Semester fees must be paid within 15 calendar days of semester registration through the online Payment ERP gateway (Net Banking, UPI, Credit Card, NEFT).`
      },
      {
        pageNumber: 5,
        text: `SECTION 2.1: LATE FEES & UGC REFUND MANDATES
Regulation Code: REFUND-UGC-26

1. Late Payment Penalty:
Payments made after the due date incur a late fine of ₹100 per day up to 15 days. Beyond 15 days, student portal access is temporarily frozen until dues are settled.

2. Official Fee Refund Schedule (Adhering to UGC Guidelines):
- 100% Refund (less ₹1,000 processing fee): If withdrawal request is received 15 days or more before the formally notified last date of admission.
- 90% Refund: Less than 15 days before the last date of admission.
- 80% Refund: Up to 15 days after the last date of admission.
- 50% Refund: Between 16 and 30 days after the last date of admission.
- 0% Refund: More than 30 days after the formally notified last date of admission.`
      }
    ]
  },
  {
    id: "doc-library-guidelines-2026",
    title: "Digital Library & Research Repository Guidelines",
    category: "Library",
    department: "University Central Library Directorate",
    issuingBody: "University Central Library Directorate",
    pageCount: 16,
    fileSize: "1.4 MB",
    description: "Book borrowing limits, renewal rules, IEEE Xplore, ScienceDirect, ACM Digital Library off-campus access protocols, and quiet study zone regulations.",
    pages: [
      {
        pageNumber: 3,
        text: `DIGITAL LIBRARY & RESEARCH REPOSITORY GUIDELINES
Central Library Directorate
Policy Code: LIB-BORROW-4

SECTION 1.1: BOOK BORROWING QUOTAS & LOAN PERIODS
1. Undergraduate Students (B.Tech):
- Maximum 4 physical books can be borrowed simultaneously on student Smart ID card.
- Loan period: 14 calendar days per book.
- Online Renewals: Books can be renewed twice online via the OPAC portal provided no reservation hold exists.
- Overdue Fine: ₹5 per day per overdue book.

2. Postgraduate & Research Scholars:
- Maximum 6 physical books for 30 calendar days.

3. Operating Hours:
- Monday to Saturday: 08:00 hrs to 22:00 hrs.
- Sunday & Holidays: 09:00 hrs to 17:00 hrs.
- Exam Period: 24/7 Extended Reading Hall Open.`
      },
      {
        pageNumber: 5,
        text: `SECTION 2.1: DIGITAL REPOSITORIES & OFF-CAMPUS ACCESS (IEEE / ACM / ELSEVIER)
Regulation Code: IEEE-SSO-24

1. Institutional Subscriptions:
The central library subscribes to full-text databases including IEEE Xplore Digital Library, ScienceDirect (Elsevier), ACM Digital Library, SpringerLink, and ASME Journals.

2. Off-Campus Remote Access:
Students can access digital repositories 24/7 from anywhere via the OpenAthens Institutional Single-Sign-On (SSO) gateway using their official @campus.edu email credentials.`
      }
    ]
  },
  {
    id: "doc-conduct-antiragging-2026",
    title: "Institutional Code of Conduct & Anti-Ragging Manual",
    category: "Policies",
    department: "Student Affairs & Registrar",
    issuingBody: "Disciplinary Committee & Registrar Office",
    pageCount: 28,
    fileSize: "2.3 MB",
    description: "Statutory anti-ragging bylaws, Supreme Court directives, 24/7 helpline, disciplinary inquiry process, and campus ethics.",
    pages: [
      {
        pageNumber: 2,
        text: `INSTITUTIONAL CODE OF CONDUCT & ANTI-RAGGING MANUAL 2026–27
Disciplinary Committee & Office of the Registrar
Manual Code: POLICY-ANTIRAG-26

SECTION 1.1: ZERO-TOLERANCE ANTI-RAGGING STATUTE
1. Statutory Mandate:
In strict compliance with the Hon'ble Supreme Court of India directives and UGC Regulations on Curbing the Menace of Ragging in Higher Educational Institutions, the campus enforces a ZERO-TOLERANCE policy against ragging in any form.

2. Definitions of Ragging:
Any conduct by words spoken or written or by an act having the effect of teasing, treating or handling with rudeness, disorderly conduct, physical assault, extortion, forced absenteeism, or visual humiliation constitutes punishable ragging.`
      },
      {
        pageNumber: 6,
        text: `SECTION 2.1: 24/7 ANTI-RAGGING HELPLINE & DISCIPLINARY ACTIONS
Regulation Code: ANTIRAG-PENALTY-2026

1. Reporting Channels:
- National Anti-Ragging Toll-Free Helpline: 1800-180-5522 (24/7)
- Campus Anti-Ragging Squad Hotline: 080-2841-5500
- Anonymous complaint boxes at library, hostel blocks, and student cafeteria.
- Email: antiragging@campus.edu

2. Penal Consequences:
Depending on the gravity of the offense, the Anti-Ragging Committee will enforce:
a) Immediate suspension from attending classes and academic privileges.
b) Expulsion and rustication from hostel and institution.
c) Cancellation of admission and withholding examination results.
d) Mandatory lodging of First Information Report (FIR) with the local police station within 24 hours.`
      }
    ]
  },
  {
    id: "doc-events-clubs-2026",
    title: "Campus Life, Clubs & Technical Event Guidelines",
    category: "Events",
    department: "Student Affairs",
    issuingBody: "Office of Student Affairs & Cultural Council",
    pageCount: 20,
    fileSize: "1.8 MB",
    description: "Student clubs registration, hackathons, annual cultural festival norms, auditorium booking procedures, and faculty advisorship.",
    pages: [
      {
        pageNumber: 3,
        text: `CAMPUS LIFE, CLUBS & TECHNICAL EVENT GUIDELINES 2026–27
Office of Student Affairs & Cultural Council
Code: CLUB-EVENT-2026

SECTION 1.1: STUDENT CLUBS & TECHNICAL CHAPTERS
1. Active Chapters:
The campus hosts 25+ student-driven technical and socio-cultural clubs including:
- Google Developer Student Club (GDSC) & Campus Coding Guild
- Robotics & Autonomous Systems Club
- AI & Machine Learning Research Society
- Literary & Debating Society
- Music & Performing Arts Guild
- NSS & Social Service Outreach Cell

2. Joining & Membership:
Club recruitment drives take place during the first two weeks of the odd semester (August). Every student can actively join up to 3 clubs.`
      },
      {
        pageNumber: 7,
        text: `SECTION 2.1: TECHNICAL SYMPOSIUMS & VENUE SANCTIONS
Regulation Code: EVENT-SANCTION-2026

1. Event Sanction Procedure:
All club activities, technical hackathons, guest lectures, and workshops require:
- Formal proposal submitted to the Faculty Club Advisor at least 15 days in advance.
- Approval from Dean of Student Affairs and campus security clearance.
- Venue booking (Auditorium, Seminar Halls, Open Air Amphitheatre) conducted via the Student Affairs ERP portal.`
      }
    ]
  }
];

/**
 * Initialize default campus knowledge base in memory and vector database on server startup
 */
export async function initializeDefaultKnowledgeBase(
  documentsList: StoredDocument[],
  aiClient: GoogleGenAI | null
): Promise<number> {
  // If documents already exist, do not re-index
  if (documentsList.length > 0 && globalVectorStore.size() > 0) {
    return documentsList.length;
  }

  console.log(`[Seed KB] Initializing default campus knowledge base (${SEED_CAMPUS_DOCUMENTS.length} institutional documents)...`);

  let loadedCount = 0;

  for (const seed of SEED_CAMPUS_DOCUMENTS) {
    try {
      // Build raw content string
      const rawContent = seed.pages.map((p) => `--- Page ${p.pageNumber} ---\n${p.text}`).join("\n\n");

      const doc: StoredDocument = {
        id: seed.id,
        originalName: `${seed.id}.pdf`,
        title: seed.title,
        storedName: `${seed.id}.pdf`,
        mimeType: "application/pdf",
        fileType: "application/pdf",
        fileSize: seed.fileSize,
        sizeBytes: 1024 * 1024 * 2,
        uploadedBy: "system@campus.edu",
        department: seed.department,
        category: seed.category,
        issuingBody: seed.issuingBody,
        description: seed.description,
        status: "uploaded",
        pageCount: seed.pageCount,
        chunkCount: 0,
        rawContent,
        extractedPages: seed.pages,
        chunks: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastUpdated: "Aug 26, 2026",
      };

      // Process and index document into vector store
      const indexedDoc = await processAndIndexDocument(doc, aiClient);
      documentsList.push(indexedDoc);
      loadedCount++;
    } catch (err: any) {
      console.error(`[Seed KB] Error indexing document ${seed.id}:`, err?.message || err);
    }
  }

  console.log(`[Seed KB] Successfully indexed ${loadedCount} documents with ${globalVectorStore.size()} vectors into Qdrant vector store.`);
  return loadedCount;
}
