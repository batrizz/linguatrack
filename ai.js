// Automatic correction of writing (and transcribed speaking).
// Uses Claude when credentials are available (ANTHROPIC_API_KEY or `ant auth login`);
// otherwise falls back to a small rule-based checker so the platform still works.
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';

const MODEL = process.env.LT_MODEL || 'claude-opus-5-5';

const Feedback = z.object({
  score: z.number().describe('0-100 overall quality for the learner level'),
  cefr_estimate: z.string().describe('Estimated CEFR level of this text, e.g. B1'),
  summary: z.string().describe('2-3 sentence encouraging overview in simple English'),
  corrected_text: z.string().describe('Full corrected version, keeping the learner\'s ideas and voice'),
  issues: z.array(z.object({
    original: z.string().describe('Exact excerpt from the learner text containing the error'),
    correction: z.string().describe('Corrected excerpt'),
    explanation: z.string().describe('Short, didactic explanation of the rule'),
    category: z.enum(['grammar', 'vocabulary', 'spelling', 'punctuation', 'word order', 'register', 'coherence', 'collocation']),
  })),
  strengths: z.array(z.string()),
  next_steps: z.array(z.string()).describe('2-3 concrete things to practise next'),
  upgrade_suggestions: z.array(z.string()).describe('Ways to make the text sound more natural or move to the next CEFR level'),
});

let client = null;
let aiAvailable = null;

async function getClient() {
  if (aiAvailable === false) return null;
  if (client) return client;
  try {
    client = new Anthropic();
    aiAvailable = true;
    return client;
  } catch {
    aiAvailable = false;
    return null;
  }
}

export function aiStatus() {
  return { model: MODEL, configured: aiAvailable !== false };
}

export async function correctText({ text, level, task, mode = 'writing', language = 'English' }) {
  const c = await getClient();
  if (c) {
    try {
      const system = `You are an experienced ${language} teacher and examiner (Cambridge/IELTS style) giving written feedback to an adult learner whose current CEFR level is ${level}.
Correct every real error. Quote the learner's exact words in "original". Keep explanations short, clear and didactic, in simple ${language} appropriate for a ${level} learner.
Do not rewrite the learner's ideas; the corrected text must keep their content and voice. ${mode === 'speaking' ? 'The text is an automatic speech-to-text transcript: ignore punctuation and capitalisation problems and focus on grammar, vocabulary and naturalness.' : ''}
Be encouraging but honest.`;
      const response = await c.messages.parse({
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: 'low', format: zodOutputFormat(Feedback) },
        system,
        messages: [{ role: 'user', content: `Task: ${task || 'Free writing'}\n\nLearner text:\n"""\n${text}\n"""` }],
      });
      if (response.stop_reason === 'refusal' || !response.parsed_output) throw new Error('No parsed output');
      return { ...response.parsed_output, engine: 'claude' };
    } catch (err) {
      console.warn('[ai] Claude correction failed, using basic checker:', err?.message || err);
      if (err?.status === 401 || /credential|api key|auth/i.test(String(err?.message))) aiAvailable = false;
    }
  }
  return basicCheck(text, level);
}

// ---------------- Rule-based fallback ----------------
// Covers frequent errors of Portuguese speakers. Far less complete than the AI.
const RULES = [
  [/\bI am agree\b/gi, 'I agree', 'grammar', '"Agree" is a verb, so it doesn\'t need "am".'],
  [/\bI have (\d+) years\b/gi, 'I am $1 years old', 'grammar', 'Use "to be" for age in English.'],
  [/\bpeople is\b/gi, 'people are', 'grammar', '"People" is plural.'],
  [/\bmore (better|worse|bigger|smaller|cheaper)\b/gi, '$1', 'grammar', 'Don\'t use "more" with -er comparatives.'],
  [/\bexplain me\b/gi, 'explain to me', 'grammar', 'Explain something TO someone.'],
  [/\bdepends? of\b/gi, 'depends on', 'collocation', 'The preposition is "on": depend on.'],
  [/\bmake a question\b/gi, 'ask a question', 'collocation', 'In English we "ask" a question.'],
  [/\b(I|we|you|they) (live|work|study) here since\b/gi, (_, p, v) => `${p} have ${{ live: 'lived', work: 'worked', study: 'studied' }[v.toLowerCase()]} here since`, 'grammar', 'With "since/for" for an unfinished period, use the present perfect.'],
  [/\bsince (\d+) (years|months|days)\b/gi, 'for $1 $2', 'grammar', 'Use "for" with a period of time and "since" with a starting point.'],
  [/\bdid (\w+)ed\b/gi, 'did $1', 'grammar', 'After "did", use the base form of the verb.'],
  [/\bdid you went\b/gi, 'did you go', 'grammar', 'After "did", use the base form of the verb.'],
  [/\bif (\w+) will\b/gi, 'if $1', 'grammar', 'Don\'t use "will" after "if" in conditional sentences.'],
  [/\bhe (don't|do not)\b/gi, 'he doesn\'t', 'grammar', 'He/she/it → doesn\'t.'],
  [/\bshe (don't|do not)\b/gi, 'she doesn\'t', 'grammar', 'He/she/it → doesn\'t.'],
  [/\bin the (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, 'on $1', 'grammar', 'Use "on" with days of the week.'],
  [/\bwould of\b/gi, 'would have', 'grammar', '"Would of" is a spelling error for "would have".'],
  [/\bdespite of\b/gi, 'despite', 'grammar', '"Despite" takes no "of" (or use "in spite of").'],
  [/\b(a)(\s+)(?=[aeio]\w)/gi, 'an$2', 'grammar', 'Use "an" before a vowel sound.'],
  [/\brealize a meeting\b/gi, 'hold a meeting', 'collocation', '"Realize" means perceive. Meetings are held.'],
  [/\bi\b/g, 'I', 'spelling', 'The pronoun "I" is always capitalised.'],
  [/\s{2,}/g, ' ', 'punctuation', 'Avoid double spaces.'],
];

function basicCheck(text, level) {
  const issues = [];
  let corrected = text;
  for (const [re, rep, category, explanation] of RULES) {
    const matches = text.match(re);
    if (matches) {
      for (const m of new Set(matches)) {
        if (/^\s+$/.test(m)) continue;
        issues.push({ original: m, correction: m.replace(new RegExp(re.source, re.flags.replace('g', '')), rep), explanation, category });
      }
      corrected = corrected.replace(re, rep);
    }
  }
  // Sentence capitalisation
  corrected = corrected.replace(/(^|[.!?]\s+)([a-z])/g, (_, p, ch) => p + ch.toUpperCase());
  if (!/[.!?]\s*$/.test(corrected.trim())) corrected = corrected.trim() + '.';
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const score = Math.max(30, Math.min(95, 90 - issues.length * 8 + Math.min(words, 100) / 20));
  return {
    score: Math.round(score),
    cefr_estimate: level,
    summary: `Basic automatic check found ${issues.length} possible issue(s). For complete, teacher-quality feedback, the administrator should connect the AI correction (see README).`,
    corrected_text: corrected,
    issues,
    strengths: words >= 40 ? ['Good length for the task.'] : [],
    next_steps: ['Re-read your text aloud and check verb tenses.', 'Compare your text with the lesson\'s grammar examples.'],
    upgrade_suggestions: [],
    engine: 'basic',
  };
}
