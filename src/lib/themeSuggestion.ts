import type { Theme } from './types';

// Lightweight local heuristic: scores each theme by keyword overlap with the thought text.
// This is intentionally simple and transparent (not a black box), and runs entirely on-device.

const THEME_KEYWORDS: Record<string, string[]> = {
  'relationship ocd': [
    'partner', 'boyfriend', 'girlfriend', 'husband', 'wife', 'spouse', 'relationship',
    'love', 'cheat', 'cheating', 'attracted', 'attraction', 'breakup', 'marry', 'marriage',
    'dating', 'crush', 'feelings for', 'do i love', 'do i really love',
  ],
  'career uncertainty': [
    'job', 'work', 'career', 'boss', 'fired', 'quit', 'promotion', 'interview',
    'colleague', 'coworker', 'salary', 'resign', 'application', 'employer', 'workplace',
  ],
  'health anxiety': [
    'sick', 'illness', 'disease', 'cancer', 'symptom', 'pain', 'doctor', 'hospital',
    'heart', 'tumour', 'tumor', 'dying', 'health', 'infection', 'virus', 'diagnosis',
  ],
};

function normalise(text: string): string {
  return text.toLowerCase();
}

export function suggestTheme(thoughtText: string, availableThemes: Theme[]): Theme | null {
  const text = normalise(thoughtText);
  let bestTheme: Theme | null = null;
  let bestScore = 0;

  for (const theme of availableThemes) {
    if (theme.mergedInto) continue;
    const key = theme.label.toLowerCase();
    let score = 0;

    // direct keyword bank match (only defined for default themes)
    const keywords = THEME_KEYWORDS[key];
    if (keywords) {
      for (const kw of keywords) {
        if (text.includes(kw)) score += 1;
      }
    }

    // also check if the theme's own label words appear in the text (helps custom themes)
    const labelWords = key.split(/\s+/).filter((w) => w.length > 3);
    for (const w of labelWords) {
      if (text.includes(w)) score += 0.5;
    }

    if (score > bestScore) {
      bestScore = score;
      bestTheme = theme;
    }
  }

  return bestScore > 0 ? bestTheme : null;
}
