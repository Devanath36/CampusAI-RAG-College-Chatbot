import { CAMPUS_CATEGORIES, CATEGORY_DETAILS, normalizeCategory } from '../constants/categories.js';
import type { CampusCategory } from '../constants/categories.js';

export { CAMPUS_CATEGORIES, CATEGORY_DETAILS, normalizeCategory };
export type { CampusCategory };

/**
 * Intelligently detect the most relevant category from a user's natural language question.
 * Returns null if the question is generic or spans across multiple topics.
 */
export function detectQueryCategory(
  query: string,
  explicitCategory?: string | null
): { category: CampusCategory | null; confidence: number; detectedFromKeywords: string[] } {
  // If the user explicitly selected a category from UI chips/dropdown
  if (explicitCategory && explicitCategory !== 'All' && explicitCategory.trim().length > 0) {
    return {
      category: normalizeCategory(explicitCategory),
      confidence: 1.0,
      detectedFromKeywords: ['user_selected'],
    };
  }

  if (!query || query.trim().length === 0) {
    return { category: null, confidence: 0, detectedFromKeywords: [] };
  }

  const cleanQuery = query.toLowerCase();
  const words = cleanQuery.split(/[\s,?.!;:()\[\]"'/\\-]+/).filter((w) => w.length > 1);

  const scores: Record<CampusCategory, { score: number; matchedKeywords: string[] }> = {
    'Admissions': { score: 0, matchedKeywords: [] },
    'Academic & Exams': { score: 0, matchedKeywords: [] },
    'Fees & Scholarships': { score: 0, matchedKeywords: [] },
    'Hostel & Facilities': { score: 0, matchedKeywords: [] },
    'Library': { score: 0, matchedKeywords: [] },
    'Placement & Internship': { score: 0, matchedKeywords: [] },
    'Student Policies': { score: 0, matchedKeywords: [] },
    'Clubs & Events': { score: 0, matchedKeywords: [] },
  };

  for (const cat of CAMPUS_CATEGORIES) {
    const meta = CATEGORY_DETAILS[cat];
    for (const kw of meta.keywords) {
      if (kw.includes(' ')) {
        // Multi-word phrase check (e.g. "lateral entry", "cut off", "anti ragging")
        if (cleanQuery.includes(kw)) {
          scores[cat].score += 3.5;
          scores[cat].matchedKeywords.push(kw);
        }
      } else {
        // Single word check
        if (words.includes(kw)) {
          scores[cat].score += 2.0;
          scores[cat].matchedKeywords.push(kw);
        } else if (words.some((w) => w.startsWith(kw) || kw.startsWith(w))) {
          scores[cat].score += 1.0;
          scores[cat].matchedKeywords.push(kw);
        }
      }
    }
  }

  // Find category with highest score
  let bestCategory: CampusCategory | null = null;
  let highestScore = 0;
  let matchedKeywords: string[] = [];

  for (const cat of CAMPUS_CATEGORIES) {
    if (scores[cat].score > highestScore) {
      highestScore = scores[cat].score;
      bestCategory = cat;
      matchedKeywords = scores[cat].matchedKeywords;
    }
  }

  if (highestScore >= 1.5 && bestCategory) {
    const confidence = Math.min(0.98, Math.max(0.65, highestScore / 4.0));
    return {
      category: bestCategory,
      confidence,
      detectedFromKeywords: matchedKeywords,
    };
  }

  return {
    category: null,
    confidence: 0,
    detectedFromKeywords: [],
  };
}
