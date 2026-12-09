// Language registry. To add a language, create content/<code>.js with the same
// exports as en.js and register it here. Languages with available:false appear
// in the language switcher as "coming soon".
import * as en from './en.js';

const comingSoon = (code, name, native) => ({
  meta: { code, name, native, ttsLang: code, available: false },
  levels: en.levels, skills: en.skills, resources: [], placement: [], writingPrompts: {}, lessons: [],
});

export const languages = {
  en,
  it: comingSoon('it', 'Italian', 'Italiano'),
  es: comingSoon('es', 'Spanish', 'Español'),
  fr: comingSoon('fr', 'French', 'Français'),
};

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
