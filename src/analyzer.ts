export type FindingCategory =
  | 'invisible'
  | 'space'
  | 'script'
  | 'bidi'
  | 'variation'
  | 'tag'
  | 'combining'
  | 'normalization'

export type Severity = 'high' | 'medium' | 'low'

export interface Finding {
  id: string
  index: number
  character: string
  codePoint: string
  name: string
  category: FindingCategory
  severity: Severity
  script?: string
  context: string
}

export interface PayloadResult {
  symbols: [string, string]
  bits: string
  groupedBits: string
  decoded: string
  confidence: number
}

export interface AnalysisResult {
  findings: Finding[]
  hiddenCount: number
  unusualSpaceCount: number
  mixedScriptCount: number
  normalizationCount: number
  bidiCount: number
  riskScore: number
  risk: 'clear' | 'low' | 'suspicious' | 'high'
  scripts: string[]
  payload: PayloadResult | null
  cleanedText: string
  codePointCount: number
  wordCount: number
  normalizationForms: Record<'NFC' | 'NFD' | 'NFKC' | 'NFKD', boolean>
}

const namedCodePoints = new Map<number, { name: string; category: FindingCategory; severity: Severity }>([
  [0x00ad, { name: 'SOFT HYPHEN', category: 'invisible', severity: 'high' }],
  [0x034f, { name: 'COMBINING GRAPHEME JOINER', category: 'invisible', severity: 'medium' }],
  [0x061c, { name: 'ARABIC LETTER MARK', category: 'bidi', severity: 'high' }],
  [0x180e, { name: 'MONGOLIAN VOWEL SEPARATOR', category: 'invisible', severity: 'high' }],
  [0x200b, { name: 'ZERO WIDTH SPACE', category: 'invisible', severity: 'high' }],
  [0x200c, { name: 'ZERO WIDTH NON-JOINER', category: 'invisible', severity: 'medium' }],
  [0x200d, { name: 'ZERO WIDTH JOINER', category: 'invisible', severity: 'medium' }],
  [0x200e, { name: 'LEFT-TO-RIGHT MARK', category: 'bidi', severity: 'high' }],
  [0x200f, { name: 'RIGHT-TO-LEFT MARK', category: 'bidi', severity: 'high' }],
  [0x202a, { name: 'LEFT-TO-RIGHT EMBEDDING', category: 'bidi', severity: 'high' }],
  [0x202b, { name: 'RIGHT-TO-LEFT EMBEDDING', category: 'bidi', severity: 'high' }],
  [0x202c, { name: 'POP DIRECTIONAL FORMATTING', category: 'bidi', severity: 'high' }],
  [0x202d, { name: 'LEFT-TO-RIGHT OVERRIDE', category: 'bidi', severity: 'high' }],
  [0x202e, { name: 'RIGHT-TO-LEFT OVERRIDE', category: 'bidi', severity: 'high' }],
  [0x2060, { name: 'WORD JOINER', category: 'invisible', severity: 'high' }],
  [0x2061, { name: 'FUNCTION APPLICATION', category: 'invisible', severity: 'medium' }],
  [0x2062, { name: 'INVISIBLE TIMES', category: 'invisible', severity: 'medium' }],
  [0x2063, { name: 'INVISIBLE SEPARATOR', category: 'invisible', severity: 'high' }],
  [0x2064, { name: 'INVISIBLE PLUS', category: 'invisible', severity: 'medium' }],
  [0x2066, { name: 'LEFT-TO-RIGHT ISOLATE', category: 'bidi', severity: 'high' }],
  [0x2067, { name: 'RIGHT-TO-LEFT ISOLATE', category: 'bidi', severity: 'high' }],
  [0x2068, { name: 'FIRST STRONG ISOLATE', category: 'bidi', severity: 'high' }],
  [0x2069, { name: 'POP DIRECTIONAL ISOLATE', category: 'bidi', severity: 'high' }],
  [0x206a, { name: 'INHIBIT SYMMETRIC SWAPPING', category: 'bidi', severity: 'high' }],
  [0x206b, { name: 'ACTIVATE SYMMETRIC SWAPPING', category: 'bidi', severity: 'high' }],
  [0x206c, { name: 'INHIBIT ARABIC FORM SHAPING', category: 'bidi', severity: 'high' }],
  [0x206d, { name: 'ACTIVATE ARABIC FORM SHAPING', category: 'bidi', severity: 'high' }],
  [0x206e, { name: 'NATIONAL DIGIT SHAPES', category: 'bidi', severity: 'high' }],
  [0x206f, { name: 'NOMINAL DIGIT SHAPES', category: 'bidi', severity: 'high' }],
  [0xfeff, { name: 'ZERO WIDTH NO-BREAK SPACE / BOM', category: 'invisible', severity: 'high' }],
])

const unusualSpaces = new Map<number, string>([
  [0x00a0, 'NO-BREAK SPACE'],
  [0x1680, 'OGHAM SPACE MARK'],
  [0x2000, 'EN QUAD'],
  [0x2001, 'EM QUAD'],
  [0x2002, 'EN SPACE'],
  [0x2003, 'EM SPACE'],
  [0x2004, 'THREE-PER-EM SPACE'],
  [0x2005, 'FOUR-PER-EM SPACE'],
  [0x2006, 'SIX-PER-EM SPACE'],
  [0x2007, 'FIGURE SPACE'],
  [0x2008, 'PUNCTUATION SPACE'],
  [0x2009, 'THIN SPACE'],
  [0x200a, 'HAIR SPACE'],
  [0x202f, 'NARROW NO-BREAK SPACE'],
  [0x205f, 'MEDIUM MATHEMATICAL SPACE'],
  [0x3000, 'IDEOGRAPHIC SPACE'],
])

function codePointLabel(cp: number) {
  return `U+${cp.toString(16).toUpperCase().padStart(cp > 0xffff ? 6 : 4, '0')}`
}

function scriptOf(char: string): string | null {
  const scripts: [string, RegExp][] = [
    ['Latin', /\p{Script=Latin}/u],
    ['Cyrillic', /\p{Script=Cyrillic}/u],
    ['Greek', /\p{Script=Greek}/u],
    ['Han', /\p{Script=Han}/u],
    ['Hiragana', /\p{Script=Hiragana}/u],
    ['Katakana', /\p{Script=Katakana}/u],
    ['Hangul', /\p{Script=Hangul}/u],
    ['Arabic', /\p{Script=Arabic}/u],
    ['Hebrew', /\p{Script=Hebrew}/u],
    ['Devanagari', /\p{Script=Devanagari}/u],
  ]
  return scripts.find(([, regex]) => regex.test(char))?.[0] ?? null
}

function contextAt(text: string, index: number, width = 12) {
  const left = Math.max(0, index - width)
  const right = Math.min(text.length, index + width)
  return `${left > 0 ? '…' : ''}${text.slice(left, right)}${right < text.length ? '…' : ''}`
}

function findingForCodePoint(cp: number) {
  const named = namedCodePoints.get(cp)
  if (named) return named
  const space = unusualSpaces.get(cp)
  if (space) return { name: space, category: 'space' as const, severity: 'medium' as const }
  if (cp >= 0xfe00 && cp <= 0xfe0f) {
    return { name: `VARIATION SELECTOR-${cp - 0xfe00 + 1}`, category: 'variation' as const, severity: 'low' as const }
  }
  if (cp >= 0xe0100 && cp <= 0xe01ef) {
    return { name: 'VARIATION SELECTOR SUPPLEMENT', category: 'variation' as const, severity: 'medium' as const }
  }
  if (cp >= 0xe0000 && cp <= 0xe007f) {
    return { name: cp === 0xe007f ? 'CANCEL TAG' : 'UNICODE TAG CHARACTER', category: 'tag' as const, severity: 'high' as const }
  }
  return null
}

function decodeZeroWidthPayload(text: string): PayloadResult | null {
  const symbols = Array.from(text).filter((char) => char === '\u200b' || char === '\u200c')
  if (symbols.length < 8) return null

  const candidates = [
    { zero: '\u200b', one: '\u200c' },
    { zero: '\u200c', one: '\u200b' },
  ].map(({ zero, one }) => {
    const bits = symbols.map((symbol) => (symbol === zero ? '0' : '1')).join('')
    const usable = bits.slice(0, Math.floor(bits.length / 8) * 8)
    const bytes = usable.match(/.{8}/g)?.map((byte) => Number.parseInt(byte, 2)) ?? []
    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes))
    const printable = Array.from(decoded).filter((char) => /[\x20-\x7E\n\r\t]/.test(char)).length
    const ratio = decoded.length ? printable / decoded.length : 0
    return { zero, one, bits, decoded, ratio }
  })

  const best = candidates.sort((a, b) => b.ratio - a.ratio)[0]
  const readable = best.ratio >= 0.65
  return {
    symbols: [codePointLabel(best.zero.codePointAt(0)!), codePointLabel(best.one.codePointAt(0)!)],
    bits: best.bits,
    groupedBits: best.bits.match(/.{1,8}/g)?.join(' ') ?? best.bits,
    decoded: readable ? best.decoded : 'Binary data (not readable UTF-8)',
    confidence: Math.round(Math.min(98, 58 + best.ratio * 35 + Math.min(5, symbols.length / 16))),
  }
}

function sanitize(text: string) {
  let output = ''
  for (const char of text) {
    const cp = char.codePointAt(0)!
    const known = findingForCodePoint(cp)
    const remove =
      known?.category === 'invisible' ||
      known?.category === 'bidi' ||
      known?.category === 'tag' ||
      known?.category === 'space'
    output += remove ? (known.category === 'space' ? ' ' : '') : char
  }
  return output.normalize('NFC')
}

export function analyzeText(text: string): AnalysisResult {
  const findings: Finding[] = []
  const scripts = new Set<string>()
  let utf16Index = 0
  let sequence = 0

  for (const char of text) {
    const cp = char.codePointAt(0)!
    const known = findingForCodePoint(cp)
    const script = scriptOf(char)
    if (script) scripts.add(script)

    if (known) {
      findings.push({
        id: `cp-${sequence++}`,
        index: utf16Index,
        character: char,
        codePoint: codePointLabel(cp),
        name: known.name,
        category: known.category,
        severity: known.severity,
        script: script ?? undefined,
        context: contextAt(text, utf16Index),
      })
    } else if (/\p{Mark}/u.test(char)) {
      findings.push({
        id: `mark-${sequence++}`,
        index: utf16Index,
        character: char,
        codePoint: codePointLabel(cp),
        name: 'COMBINING MARK',
        category: 'combining',
        severity: 'low',
        context: contextAt(text, utf16Index),
      })
    }
    utf16Index += char.length
  }

  const mixedFindings: Finding[] = []
  const wordRegex = /[\p{L}\p{M}]+/gu
  for (const match of text.matchAll(wordRegex)) {
    const word = match[0]
    const wordScripts = new Set(Array.from(word).map(scriptOf).filter(Boolean) as string[])
    const confusableMix =
      wordScripts.size > 1 &&
      (wordScripts.has('Latin') || wordScripts.has('Cyrillic') || wordScripts.has('Greek')) &&
      (wordScripts.has('Cyrillic') || wordScripts.has('Greek'))
    if (!confusableMix) continue
    Array.from(word).forEach((char, offset) => {
      const charScript = scriptOf(char)
      if (charScript === 'Cyrillic' || charScript === 'Greek') {
        const localOffset = Array.from(word).slice(0, offset).join('').length
        const index = (match.index ?? 0) + localOffset
        mixedFindings.push({
          id: `script-${sequence++}`,
          index,
          character: char,
          codePoint: codePointLabel(char.codePointAt(0)!),
          name: `${charScript.toUpperCase()} LETTER IN MIXED-SCRIPT WORD`,
          category: 'script',
          severity: 'high',
          script: charScript,
          context: contextAt(text, index),
        })
      }
    })
  }
  findings.push(...mixedFindings)
  findings.sort((a, b) => a.index - b.index || a.id.localeCompare(b.id))

  const normalizationForms = {
    NFC: text !== text.normalize('NFC'),
    NFD: text !== text.normalize('NFD'),
    NFKC: text !== text.normalize('NFKC'),
    NFKD: text !== text.normalize('NFKD'),
  }
  const normalizationCount = Number(normalizationForms.NFC) + Number(normalizationForms.NFKC)
  const hiddenCount = findings.filter((item) => ['invisible', 'variation', 'tag'].includes(item.category)).length
  const unusualSpaceCount = findings.filter((item) => item.category === 'space').length
  const mixedScriptCount = findings.filter((item) => item.category === 'script').length
  const bidiCount = findings.filter((item) => item.category === 'bidi').length
  const payload = decodeZeroWidthPayload(text)
  const score = Math.min(
    100,
    hiddenCount * 9 + unusualSpaceCount * 4 + mixedScriptCount * 14 + bidiCount * 16 + normalizationCount * 5 + (payload ? 24 : 0),
  )
  const risk = score >= 70 ? 'high' : score >= 26 ? 'suspicious' : score > 0 ? 'low' : 'clear'

  return {
    findings,
    hiddenCount,
    unusualSpaceCount,
    mixedScriptCount,
    normalizationCount,
    bidiCount,
    riskScore: score,
    risk,
    scripts: Array.from(scripts),
    payload,
    cleanedText: sanitize(text),
    codePointCount: Array.from(text).length,
    wordCount: text.trim() ? text.trim().split(/\s+/u).length : 0,
    normalizationForms,
  }
}

export function makeDemoText() {
  const bits = Array.from(new TextEncoder().encode('proof'))
    .map((byte) => byte.toString(2).padStart(8, '0'))
    .join('')
  const hidden = bits.replaceAll('0', '\u200b').replaceAll('1', '\u200c')
  return `The report looks ordinary, but carries a hidden signature${hidden}. A mixed-script exаmple and a narrow\u202fspace are included.`
}
