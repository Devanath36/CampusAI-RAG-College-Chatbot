export const CAMPUS_CATEGORIES = [
  'Admissions',
  'Academic & Exams',
  'Fees & Scholarships',
  'Hostel & Facilities',
  'Library',
  'Placement & Internship',
  'Student Policies',
  'Clubs & Events',
] as const;

export type CampusCategory = typeof CAMPUS_CATEGORIES[number];

export interface CategoryMetadata {
  name: CampusCategory;
  shortName: string;
  description: string;
  sampleQuestions: string[];
  suggestedPrompt: string;
  keywords: string[];
}

export const CATEGORY_DETAILS: Record<CampusCategory, CategoryMetadata> = {
  'Admissions': {
    name: 'Admissions',
    shortName: 'Admissions',
    description: 'Eligibility criteria, application deadlines, cutoffs, seat intake, lateral entry, and enrollment procedures.',
    suggestedPrompt: 'How can I apply for admission and what are the eligibility requirements?',
    sampleQuestions: [
      'How can I apply for admission?',
      'What are the eligibility criteria for B.Tech CSE?',
      'What are the application deadlines and cutoffs?',
      'What is the procedure for lateral entry admissions?'
    ],
    keywords: ['admission', 'apply', 'eligibility', 'cutoff', 'cut-off', 'application', 'entrance', 'seat', 'intake', 'lateral entry', 'prospectus', 'enroll', 'counseling', 'rank', 'quota']
  },
  'Academic & Exams': {
    name: 'Academic & Exams',
    shortName: 'Academics & Exams',
    description: 'Attendance requirements, grading systems, examination rules, revaluation, credit requirements, and academic calendar.',
    suggestedPrompt: 'What are the minimum attendance requirements and exam rules?',
    sampleQuestions: [
      'What are the attendance requirements to sit for exams?',
      'How does the GPA and CGPA credit system work?',
      'What is the rule for exam revaluation and back papers?',
      'What are the passing marks for internal assessments?'
    ],
    keywords: ['attendance', 'exam', 'examination', 'grade', 'gpa', 'cgpa', 'semester', 'syllabus', 'curriculum', 'credit', 'credits', 'back paper', 'backlog', 'revaluation', 'marks', 'academic calendar', 'lecture', 'assessment']
  },
  'Fees & Scholarships': {
    name: 'Fees & Scholarships',
    shortName: 'Fees & Scholarships',
    description: 'Tuition fees, payment schedules, installments, merit and need-based scholarships, fee waivers, and refunds.',
    suggestedPrompt: 'How do I apply for scholarships and what are the fee payment schedules?',
    sampleQuestions: [
      'How do I apply for a merit scholarship?',
      'What is the annual tuition and hostel fee structure?',
      'What are the installment deadlines for semester fee payments?',
      'What are the guidelines for fee concessions or refunds?'
    ],
    keywords: ['fee', 'tuition', 'scholarship', 'financial aid', 'concession', 'installment', 'dues', 'payment', 'waiver', 'stipend', 'refund', 'challan', 'merit', 'need-based', 'bursary']
  },
  'Hostel & Facilities': {
    name: 'Hostel & Facilities',
    shortName: 'Hostel & Campus Facilities',
    description: 'Hostel allotment, mess and dining timings, curfews, warden contacts, sports complex, gym, and campus transport.',
    suggestedPrompt: 'What are the hostel rules, curfews, and mess timings?',
    sampleQuestions: [
      'What are the hostel rules and nightly curfew timings?',
      'How does hostel room allocation and mess billing work?',
      'What sports and gymnasium facilities are available on campus?',
      'What are the campus bus and transportation routes?'
    ],
    keywords: ['hostel', 'room', 'mess', 'dining', 'curfew', 'warden', 'accommodation', 'laundry', 'gym', 'sports', 'transport', 'bus', 'cafeteria', 'canteen', 'facility', 'dormitory']
  },
  'Library': {
    name: 'Library',
    shortName: 'Library & Digital Resources',
    description: 'Book borrowing limits, renewal rules, overdue fines, digital databases (IEEE, ScienceDirect), and reading room hours.',
    suggestedPrompt: 'What is the library borrowing policy and digital resource access guide?',
    sampleQuestions: [
      'What is the library borrowing policy and how many books can I issue?',
      'How do I access IEEE and online digital journals off-campus?',
      'What are the reading room and library opening hours?',
      'What are the late return book fine policies?'
    ],
    keywords: ['library', 'book', 'borrow', 'renew', 'digital library', 'ieee', 'sciencedirect', 'journal', 'catalog', 'fine', 'reading room', 'opac', 'repository', 'overdue']
  },
  'Placement & Internship': {
    name: 'Placement & Internship',
    shortName: 'Placement & Career',
    description: 'Campus placement eligibility, participating recruiters, summer internships, CTC packages, training sessions, and resume policies.',
    suggestedPrompt: 'Tell me about placement opportunities, recruiter criteria, and internships.',
    sampleQuestions: [
      'Tell me about placement opportunities and top recruiting companies.',
      'What is the minimum CGPA eligibility for campus placements?',
      'How do I register for mandatory summer internships?',
      'What training and resume building workshops are provided?'
    ],
    keywords: ['placement', 'internship', 'recruit', 'recruiter', 'package', 'ctc', 'job', 'training', 'career', 'resume', 'hire', 'company', 'interview', 'salary', 'stipend', 't&p']
  },
  'Student Policies': {
    name: 'Student Policies',
    shortName: 'Student Policies & Conduct',
    description: 'Code of conduct, anti-ragging bylaws, disciplinary actions, dress codes, ID card mandates, and grievance redressal.',
    suggestedPrompt: 'What are the campus code of conduct, anti-ragging, and student policies?',
    sampleQuestions: [
      'What is the official anti-ragging policy and helpline?',
      'What is the student dress code and campus ID card regulation?',
      'What is the formal procedure for filing a student grievance?',
      'What are the disciplinary penalties for campus misconduct?'
    ],
    keywords: ['policy', 'rule', 'ragging', 'anti-ragging', 'code of conduct', 'dress code', 'disciplinary', 'grievance', 'id card', 'complaint', 'misconduct', 'penalty', 'leave', 'harassment']
  },
  'Clubs & Events': {
    name: 'Clubs & Events',
    shortName: 'Clubs & Campus Events',
    description: 'Student clubs, technical societies, cultural fests, hackathons, sports tournaments, and extracurricular activities.',
    suggestedPrompt: 'What clubs, technical societies, and cultural fests are active on campus?',
    sampleQuestions: [
      'What technical and cultural clubs can I join on campus?',
      'When is the annual college cultural and tech fest organized?',
      'How do students register a new club or organize an event?',
      'What hackathons and inter-college competitions are hosted?'
    ],
    keywords: ['club', 'event', 'fest', 'cultural', 'hackathon', 'tech fest', 'sports meet', 'committee', 'society', 'annual day', 'workshop', 'seminar', 'extracurricular', 'music', 'dance', 'robotics']
  },
};

/**
 * Normalizes any category string into one of the 8 canonical categories
 */
export function normalizeCategory(categoryName?: string | null): CampusCategory {
  if (!categoryName) return 'Student Policies';
  
  const lower = categoryName.trim().toLowerCase();
  
  if (lower.includes('admiss')) return 'Admissions';
  if (lower.includes('exam') || lower.includes('academ') || lower.includes('grade') || lower.includes('curriculum')) return 'Academic & Exams';
  if (lower.includes('fee') || lower.includes('scholar') || lower.includes('tuition') || lower.includes('financial')) return 'Fees & Scholarships';
  if (lower.includes('hostel') || lower.includes('mess') || lower.includes('facilit') || lower.includes('room') || lower.includes('transport')) return 'Hostel & Facilities';
  if (lower.includes('library') || lower.includes('book') || lower.includes('journal')) return 'Library';
  if (lower.includes('place') || lower.includes('intern') || lower.includes('career') || lower.includes('recruit') || lower.includes('job')) return 'Placement & Internship';
  if (lower.includes('polic') || lower.includes('conduct') || lower.includes('ragging') || lower.includes('discipline') || lower.includes('grievance')) return 'Student Policies';
  if (lower.includes('club') || lower.includes('event') || lower.includes('fest') || lower.includes('cultural') || lower.includes('activity')) return 'Clubs & Events';
  
  return 'Academic & Exams';
}
