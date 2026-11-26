/**
 * Utilities for consistent human-readable Narrative identity presentation.
 *
 * Adheres strictly to the TRAJECT Narrative Identity rules:
 * - Technical ID (narrative_id) remains unchanged for keys, URLs, joins.
 * - Human-readable narrative_name summarizes the central idea (3-8 meaningful words).
 * - narrative_summary explains what the narrative represents in 1-3 sentences.
 */

export interface NarrativeIdentitySource {
  narrative_id: string;
  narrative_name?: string | null;
  narrative_summary?: string | null;
  headline_claim?: string;
  promoted_from_topic_id?: string;
}

/**
 * Returns the meaningful human-readable narrative name.
 * Falls back cleanly to sanitized claim keywords or clean ID if name is pending.
 */
export function getNarrativeDisplayName(narrative?: NarrativeIdentitySource | null): string {
  if (!narrative) return '';
  if (narrative.narrative_name && narrative.narrative_name.trim().length > 0) {
    return narrative.narrative_name.replace(/#/g, '').trim();
  }

  // Fallback: derive clean title from headline claim if backend property is absent
  if (narrative.headline_claim) {
    const sanitized = narrative.headline_claim.replace(/#/g, '');
    const claim = sanitized.replace(/^\[[^\]]+\]\s*/, '').trim();
    const sourceClaim = claim.length > 0 ? claim : sanitized.replace(/[[\]]/g, '').trim();
    if (sourceClaim.length > 0) {
      const words = sourceClaim
        .split(/,\s*|\s+/)
        .map((w) => w.replace(/^topic_\d+/i, '').trim())
        .filter((w) => w.length >= 3);
      if (words.length >= 2) {
        const titleWords = words.slice(0, 3).map((w) => w.charAt(0).toUpperCase() + w.slice(1));
        return `${titleWords[0]}–${titleWords.slice(1).join(' ')} Discourse`;
      } else if (words.length === 1) {
        return `${words[0].charAt(0).toUpperCase() + words[0].slice(1)} Discourse`;
      }
    }
  }

  return `Narrative ${narrative.narrative_id}`;
}

/**
 * Returns the short narrative explanation/summary.
 */
export function getNarrativeExplanation(narrative?: NarrativeIdentitySource | null): string {
  if (!narrative) return '';
  if (narrative.narrative_summary && narrative.narrative_summary.trim().length > 0) {
    return narrative.narrative_summary;
  }

  const name = getNarrativeDisplayName(narrative);
  return `This narrative groups observed dispatches reflecting public discourse around ${name.toLowerCase()}.`;
}

export interface StatementCardText {
  headline: string;
  detail: string | null;
}

const NOISE_KEYWORDS = new Set([
  'breaking',
  'actively',
  'least',
  'sells',
  'sco',
  'analyzing',
  'update',
  'news',
  'report',
  'insert',
  'position',
  'aims',
  'attributes',
  'pierluigi',
]);

export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&apos;|&#39;|&#x27;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ');
}

export function cleanProseNoise(text: string): string {
  return decodeHtmlEntities(text)
    .replace(/^\[[^\]]+\]\s*/, '')
    .replace(/Rainbet\.com\s+the\s+Non-KYC\s+Crypto\s+Casino\s*&\s*Sportsbook\s*\+18\.?\s*/gi, '')
    .replace(/Part\s+of\s+OSINTNova\s+online\s+intelligence\s+toolkit[:.\s]*/gi, '')
    .replace(/\(\s*(?:by|via|from)?\s*\)/gi, '')
    .replace(/\s*\|\s*(Subscribe|Read\s+more)\b[^.]*\.?/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isRawKeywordOrRoboticTitle(raw?: string | null): boolean {
  if (!raw) return true;
  const text = raw.replace(/#/g, '').trim();
  if (!text) return true;
  if (/^\[[^\]]+\]/.test(text)) return true;
  if (/[–—]/.test(text) && /\b(discourse|coverage|developments)$/i.test(text)) return true;
  if (/\bgeopwatch\b/i.test(text)) return true;
  // Detect comma-separated keyword bags like "breaking, fraud, papercut, cyber, pierluigi"
  if (text.includes(',')) {
    const parts = text.split(',').map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 3 && parts.every((p) => p.split(/\s+/).length <= 2)) {
      return true;
    }
  }
  return false;
}

function isUsableSentence(raw?: string | null): boolean {
  if (!raw) return false;
  const text = raw.trim();
  if (!text || /^\[[^\]]+\]/.test(text)) return false;
  if (isRawKeywordOrRoboticTitle(text)) return false;
  return text.split(/\s+/).length >= 4;
}

function cleanKeywordPhrase(
  keywords?: Array<{ keyword: string } | string> | null
): string {
  if (!keywords || keywords.length === 0) return '';
  const kws = keywords
    .map((k) => (typeof k === 'string' ? k : k.keyword))
    .map((k) => k.replace(/^#/, '').trim())
    .filter((k) => k.length > 2 && !NOISE_KEYWORDS.has(k.toLowerCase()))
    .slice(0, 3)
    .map((k) => k.charAt(0).toUpperCase() + k.slice(1));

  if (kws.length >= 2) {
    return `${kws.slice(0, -1).join(', ')} & ${kws[kws.length - 1]}`;
  }
  return kws[0] || '';
}

/**
 * Produces a non-redundant, plain-English headline and optional second-sentence context
 * for Trends, Narratives, and Emerging Trends.
 */
export function formatStatementCard(params: {
  rawTitle?: string | null;
  summary?: string | null;
  claim?: string | null;
  keywords?: Array<{ keyword: string } | string> | null;
  phase?: string;
  kind?: 'trend' | 'narrative' | 'emerging';
}): StatementCardText {
  const { rawTitle, summary, claim, keywords, phase, kind } = params;
  const title = (rawTitle || '').replace(/#/g, '').trim();

  // 1. Prefer an actual readable prose summary (or usable non-keyword claim)
  const proseSource = isUsableSentence(summary)
    ? summary!.trim()
    : isUsableSentence(claim)
    ? claim!.trim()
    : null;

  if (proseSource) {
    const cleanedProse = cleanProseNoise(proseSource);
    const normalized = (cleanedProse.split(/\s+/).length >= 4 ? cleanedProse : decodeHtmlEntities(proseSource))
      .replace(/^\[[^\]]+\]\s*/, '')
      .replace(/\s+/g, ' ')
      .trim();
    const sentences = normalized
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const first = sentences[0] || normalized;
    const capitalizedFirst = first.replace(/^[a-z]/, (c) => c.toUpperCase());
    const headline =
      capitalizedFirst.length <= 96
        ? capitalizedFirst.replace(/[.]+$/, '')
        : `${capitalizedFirst.slice(0, 92).replace(/\s+\S*$/, '')}…`;

    const remaining = sentences
      .slice(1)
      .filter((s) => s.toLowerCase() !== first.toLowerCase());
    const restRaw = remaining.join(' ').trim();
    const detail =
      restRaw && restRaw.toLowerCase() !== first.toLowerCase()
        ? restRaw.length <= 180
          ? restRaw
          : `${restRaw.slice(0, 176).replace(/\s+\S*$/, '')}…`
        : null;
    return { headline, detail };
  }

  // 2. If rawTitle is already a genuine human phrase (not robotic/keywords), keep it
  if (title && !isRawKeywordOrRoboticTitle(title)) {
    return {
      headline: title.replace(/\s+Discourse$/i, '').trim(),
      detail: null,
    };
  }

  // 3. Build a natural statement tailored to item kind & momentum
  const kwPhrase = cleanKeywordPhrase(keywords);
  if (kwPhrase) {
    const upperPhase = phase?.toUpperCase();
    if (upperPhase === 'ACCELERATING') {
      return { headline: `Rapidly surging discussion around ${kwPhrase}`, detail: null };
    }
    if (upperPhase === 'GROWING' || kind === 'emerging') {
      return { headline: `Rising conversation about ${kwPhrase}`, detail: null };
    }
    if (kind === 'narrative') {
      return { headline: `Ongoing story involving ${kwPhrase}`, detail: null };
    }
    return { headline: `Active discussion around ${kwPhrase}`, detail: null };
  }

  // 4. Last-resort cleanup of robotic title
  if (title) {
    const stripped = title
      .replace(/^[^–—]+[–—]\s*/, '')
      .replace(/\s+(Discourse|Coverage|Developments)$/i, '')
      .trim();
    if (stripped) {
      return { headline: `Discussion around ${stripped}`, detail: null };
    }
  }

  return {
    headline: kind === 'emerging' ? 'Emerging conversation topic' : 'Monitored discussion topic',
    detail: null,
  };
}

/**
 * Convenience wrapper returning only the clean human-readable headline.
 */
export function formatHumanHeadline(
  rawTitle?: string | null,
  summaryOrClaim?: string | null,
  keywords?: Array<{ keyword: string } | string> | null,
  statementContext?: { phase?: string; kind?: 'trend' | 'narrative' | 'emerging' }
): string {
  return formatStatementCard({
    rawTitle,
    summary: summaryOrClaim,
    keywords,
    phase: statementContext?.phase,
    kind: statementContext?.kind,
  }).headline;
}

const CONSOLE_ROOTS = [
  '/overview',
  '/trends',
  '/emerging-trends',
  '/narratives',
  '/communities',
  '/propagation',
  '/alerts',
  '/explorer',
  '/settings',
];

/**
 * Formats technical narrative IDs (e.g. "narrative_035" or "narrative_043_2")
 * into clean human-readable labels ("Story #35", "Story #43.2").
 */
export function formatStoryLabel(narrativeId?: string | null): string {
  if (!narrativeId) return 'Story';
  const stripped = narrativeId.replace(/^narrative_/i, '').trim();
  const branchMatch = stripped.match(/^0*(\d+)_(\d+)$/);
  if (branchMatch) {
    return `Story #${Number(branchMatch[1])}.${Number(branchMatch[2])}`;
  }
  const num = Number(stripped);
  if (!Number.isNaN(num) && stripped !== '') {
    return `Story #${num}`;
  }
  return `Story #${stripped}`;
}

/**
 * Formats technical topic/trend IDs (e.g. "topic_043" or "trend_043")
 * into clean human-readable labels ("Topic #43").
 */
export function formatTopicLabel(topicId?: string | null): string {
  if (!topicId) return 'Topic';
  const stripped = topicId.replace(/^topic_|^trend_/i, '').trim();
  const num = Number(stripped);
  if (!Number.isNaN(num) && stripped !== '') {
    return `Topic #${num}`;
  }
  return `Topic #${stripped}`;
}

/**
 * Preserves the `/console` route prefix when navigating inside the NTRO Console.
 */
export function resolveAppRoute(targetPath: string, currentPathname: string): string {
  if (!currentPathname.startsWith('/console') || targetPath.startsWith('/console')) {
    return targetPath;
  }
  const matchesConsoleSection = CONSOLE_ROOTS.some(
    (root) => targetPath === root || targetPath.startsWith(`${root}/`) || targetPath.startsWith(`${root}?`)
  );
  return matchesConsoleSection ? `/console${targetPath}` : targetPath;
}
