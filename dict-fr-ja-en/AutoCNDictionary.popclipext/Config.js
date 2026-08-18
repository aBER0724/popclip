// #popclip
// name: Auto Dict
// identifier: com.example.popclip.extension.auto-cn-dictionary
// description: Detect Japanese, English, or French text and open the appropriate dictionary result.
// icon: icon.svg
// popclipVersion: 4151
// regex: (?s)^.{1,120}$

const JAPANESE_URL = "https://jisho.org/search/";
const ENGLISH_URL = "https://dict.youdao.com/result?word=***&lang=en";
const FRENCH_URL = "https://www.frdic.com/dicts/fr/";

const FRENCH_HINTS = [
  "a", "ai", "au", "aux", "avec", "avoir", "bonjour", "bonsoir", "c", "ca",
  "car", "ce", "ces", "chez", "comme", "comment", "dans", "de", "des", "du",
  "elle", "elles", "en", "est", "et", "etre", "être", "il", "ils", "je", "la",
  "le", "les", "leur", "lui", "ma", "mais", "me", "merci", "mes", "moi", "mon",
  "ne", "non", "nous", "notre", "on", "ou", "où", "oui", "par", "pas", "plus",
  "pour", "que", "quel", "quelle", "qui", "quoi", "sa", "se", "ses", "son",
  "sont", "sur", "te", "toi", "ton", "tous", "tout", "tres", "très", "tu",
  "une", "vous", "votre", "y"
];

const ENGLISH_TECH_SUFFIXES = [
  "tion", "tions", "ing", "ings", "ness", "less", "ship", "ment", "ments",
  "able", "ible", "izer", "izers", "ization", "izations"
];
const ENGLISH_TECH_WORDS = new Set([
  "action", "actions", "completion", "completions", "instruction", "instructions",
  "function", "functions", "parameter", "parameters", "option", "options",
  "request", "requests", "response", "responses", "message", "messages",
  "prompt", "prompts", "token", "tokens", "string", "strings",
  "config", "configs", "plugin", "plugins", "script", "scripts"
]);

const FRENCH_STARTS = /^(l|d|j|qu|n|m|s|t|c)'/i;
const FRENCH_ENDINGS = /(eau|eaux|eux|ette|ettes|ique|iques|isme|able|ables|oir|oire|oires|ance|ances|ence|ences|euse|euses|ateur|ateurs|atrice|atrices|logie|logue|iste|istes|aison|issons|aient)$/i;
const FRENCH_DIGRAPHS = /(eau|oeu|oi|ou|gn|ill|eil|ueil|eux)/i;

function isJapanese(text) {
  return /[\u3005\u3006\u3040-\u30ff\u31f0-\u31ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u.test(text);
}

function looksFrench(text) {
  if (/[àâæçéèêëîïôœùûüÿ]/iu.test(text)) {
    return true;
  }

  const normalized = text
    .toLowerCase()
    .replace(/[^a-zA-ZÀ-ÿ' -]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (normalized.length === 0) {
    return false;
  }

  if (normalized.length === 1) {
    const word = normalized[0];
    if (ENGLISH_TECH_WORDS.has(word)) {
      return false;
    }
    if (ENGLISH_TECH_SUFFIXES.some((suffix) => word.endsWith(suffix))) {
      return false;
    }
  }

  let score = 0;
  for (const word of normalized) {
    if (FRENCH_HINTS.includes(word)) {
      score += 3;
    }
    if (FRENCH_STARTS.test(word)) {
      score += 2;
    }
    if (FRENCH_ENDINGS.test(word)) {
      score += 2;
    }
    if (FRENCH_DIGRAPHS.test(word)) {
      score += 1;
    }
  }

  if (normalized.length === 1) {
    return score >= 3;
  }

  return score >= 3;
}

exports.action = (input) => {
  const text = input.text.trim();
  const encoded = encodeURIComponent(text);

  if (isJapanese(text)) {
    popclip.openUrl(JAPANESE_URL + encoded);
    return;
  }

  if (looksFrench(text)) {
    popclip.openUrl(FRENCH_URL + encoded);
    return;
  }

  popclip.openUrl(ENGLISH_URL.replace("***", encoded));
};
