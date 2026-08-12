import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Binary,
  Braces,
  Check,
  ChevronRight,
  CircleAlert,
  Clipboard,
  Code2,
  Copy,
  Eraser,
  Eye,
  Fingerprint,
  Languages,
  LockKeyhole,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'
import { analyzeText, makeDemoText, type AnalysisResult, type FindingCategory } from './analyzer'
import { getInitialLocale, updateSeo } from './seo'

type Locale = 'en' | 'zh'

const copy = {
  en: {
    navHow: 'How it works', navCoverage: 'Coverage', navPrivacy: 'Privacy', source: 'Method', replay: 'Replay intro', skip: 'Skip intro',
    legalTag: 'EU AI Act · Article 50', legalText: 'Transparency obligations for machine-readable AI content marks apply from 2 August 2026.', legalLink: 'Official guidance',
    eyebrow: 'Private, browser-based text forensics', titleA: 'See what your text', titleB: 'is hiding.',
    subtitle: 'Inspect invisible Unicode, deceptive homoglyphs, unusual spacing, bidirectional controls and embedded payloads — without uploading a word.',
    local: '100% local analysis', instant: 'Instant results', explainable: 'Explainable findings',
    inputLabel: 'Text input', paste: 'Paste text here to inspect its hidden structure…', demo: 'Try an encoded sample', clear: 'Clear', analyze: 'Analyze text', scanning: 'Scanning code-point matrix…',
    chars: 'characters', words: 'words', ready: 'Ready when you are', readyText: 'Your text is processed entirely on this device.',
    results: 'Analysis report', resultSub: 'Only supported, detectable signals are reported.', scanAnother: 'New scan',
    statusClear: 'No supported signals found', statusLow: 'A few anomalies found', statusSuspicious: 'Suspicious patterns found', statusHigh: 'High-risk patterns found',
    confidence: 'risk score', detected: 'Detected signals', supported: 'supported checks',
    hidden: 'Hidden characters', spaces: 'Unusual spaces', mixed: 'Mixed scripts', normalization: 'Normalization shifts',
    overview: 'Signal overview', inspector: 'Character inspector', payload: 'Hidden payload', clean: 'Clean text',
    position: 'Position', character: 'Character', codePoint: 'Code point', finding: 'Finding', context: 'Context',
    invisible: 'invisible', none: 'None', noFindings: 'No supported Unicode or formatting anomalies were found in this text.',
    noGuarantee: 'This does not rule out statistical or provider-specific watermarks.',
    certain: 'Confirmed findings', certainText: 'Directly observable Unicode or formatting signals.', inferred: 'Possible encoding', inferredText: 'Pattern-based inference, not proof of origin.', unavailable: 'Unsupported claims', unavailableText: 'Provider-specific statistical marks require a published detector or key.',
    payloadFound: 'Possible zero-width binary payload', payloadMapping: 'Symbol mapping', binary: 'Binary stream', decoded: 'Decoded as UTF-8', confidenceLabel: 'Pattern confidence',
    noPayload: 'No supported hidden payload pattern found.', noPayloadText: 'The decoder currently tests repeated two-symbol zero-width sequences as binary data.',
    cleanTitle: 'Sanitized copy', cleanText: 'Removes detected invisible controls and replaces unusual spaces, then normalizes to NFC. Review before use.', copyText: 'Copy cleaned text', copied: 'Copied',
    inspectTitle: 'One scan. Six layers of evidence.', inspectSub: 'GlyphTrace separates what can be observed from what can only be inferred.',
    layer1: 'Invisible Unicode', layer1d: 'Zero-width, tag and variation characters.', layer2: 'Homoglyphs', layer2d: 'Mixed Latin, Cyrillic and Greek scripts.', layer3: 'Whitespace', layer3d: 'NBSP, thin, narrow and ideographic spaces.', layer4: 'Bidi controls', layer4d: 'Direction overrides and isolate controls.', layer5: 'Normalization', layer5d: 'NFC and NFKC representation changes.', layer6: 'Payloads', layer6d: 'Experimental zero-width binary decoding.',
    privacyTitle: 'Your text never leaves this tab.', privacyBody: 'The scanner runs entirely in your browser. No account, no server upload, no retention.', noUploads: 'No uploads', noTracking: 'No tracking', noRetention: 'No retention',
    scopeTitle: 'An inspector, not an AI oracle.', scopeBody: 'Machine-readable marks are not necessarily invisible Unicode. A clean scan only means no supported text-layer signal was found.',
    footer: 'Open text forensics, built for clarity.', methodology: 'Methodology', limitations: 'Limitations', signalAcquired: 'SUSPICIOUS SIGNAL ACQUIRED', signalSub: 'Hidden text-layer pattern isolated',
    category: { invisible: 'Invisible', space: 'Whitespace', script: 'Mixed script', bidi: 'Bidi control', variation: 'Variation', tag: 'Tag character', combining: 'Combining mark', normalization: 'Normalization' } as Record<FindingCategory, string>,
  },
  zh: {
    navHow: '工作原理', navCoverage: '检测范围', navPrivacy: '隐私', source: '方法', replay: '重看片头', skip: '跳过片头',
    legalTag: '欧盟《人工智能法案》· 第 50 条', legalText: '生成式 AI 内容的机器可读标记透明度义务已于 2026 年 8 月 2 日起适用。', legalLink: '官方指引',
    eyebrow: '私密的浏览器端文本取证', titleA: '看见文字表面之下的', titleB: '隐藏信息。',
    subtitle: '检测不可见 Unicode、混淆字符、异常空格、双向控制符与隐藏载荷——无需上传任何文字。',
    local: '100% 本地分析', instant: '即时结果', explainable: '可解释发现',
    inputLabel: '输入文字', paste: '粘贴文字，检查它隐藏的底层结构…', demo: '试试编码示例', clear: '清空', analyze: '开始分析', scanning: '正在扫描码点矩阵…',
    chars: '个字符', words: '个词', ready: '随时可以开始', readyText: '所有文字仅在当前设备中处理。',
    results: '分析报告', resultSub: '仅报告本工具支持并且可检测的信号。', scanAnother: '重新检测',
    statusClear: '未发现支持范围内的信号', statusLow: '发现少量异常', statusSuspicious: '发现可疑模式', statusHigh: '发现高风险模式',
    confidence: '风险分数', detected: '检测信号', supported: '项检查',
    hidden: '隐藏字符', spaces: '异常空格', mixed: '混合文字系统', normalization: '规范化差异',
    overview: '信号概览', inspector: '字符检查器', payload: '隐藏载荷', clean: '清理文字',
    position: '位置', character: '字符', codePoint: '码点', finding: '发现', context: '上下文',
    invisible: '不可见', none: '无', noFindings: '这段文字中未发现支持范围内的 Unicode 或格式异常。',
    noGuarantee: '这不代表不存在统计水印或服务商专用水印。',
    certain: '确定性发现', certainText: '可直接观察到的 Unicode 或格式信号。', inferred: '可能的编码', inferredText: '基于模式的推测，不代表来源证明。', unavailable: '不支持的断言', unavailableText: '服务商专用的统计水印需要公开检测器或密钥。',
    payloadFound: '可能存在零宽二进制载荷', payloadMapping: '符号映射', binary: '二进制流', decoded: 'UTF-8 解码', confidenceLabel: '模式置信度',
    noPayload: '未发现支持的隐藏载荷模式。', noPayloadText: '当前解码器会把重复出现的两种零宽字符作为二进制序列进行尝试。',
    cleanTitle: '清理后的副本', cleanText: '移除检测到的不可见控制符、替换异常空格，并规范化为 NFC。使用前请复核。', copyText: '复制清理文本', copied: '已复制',
    inspectTitle: '一次扫描，六层证据。', inspectSub: 'GlyphTrace 把可以确定的发现与只能推测的模式清楚分开。',
    layer1: '不可见 Unicode', layer1d: '零宽字符、标签字符和变体选择符。', layer2: '同形混淆字符', layer2d: '混合使用拉丁、西里尔和希腊字母。', layer3: '异常空白', layer3d: 'NBSP、窄空格、细空格和全角空格。', layer4: '双向控制符', layer4d: '文字方向覆盖与隔离控制字符。', layer5: 'Unicode 规范化', layer5d: 'NFC 与 NFKC 表示变化。', layer6: '隐藏载荷', layer6d: '实验性的零宽二进制自动解码。',
    privacyTitle: '你的文字不会离开当前标签页。', privacyBody: '扫描完全在浏览器中运行，无需账号，不上传服务器，也不保留数据。', noUploads: '不上传', noTracking: '不追踪', noRetention: '不保留',
    scopeTitle: '这是检查器，不是 AI 神谕。', scopeBody: '机器可读标记不一定是不可见 Unicode。结果干净，只表示没有发现本工具支持的文字层信号。',
    footer: '开放、清楚的文本取证工具。', methodology: '方法说明', limitations: '能力边界', signalAcquired: '捕获可疑隐藏信号', signalSub: '已隔离文字层隐藏模式',
    category: { invisible: '不可见字符', space: '异常空格', script: '混合文字', bidi: '双向控制', variation: '变体选择符', tag: '标签字符', combining: '组合字符', normalization: '规范化' } as Record<FindingCategory, string>,
  },
}

function Logo() {
  return <a className="brand" href="#top" aria-label="GlyphTrace home"><span className="brand-mark"><Fingerprint size={19} /></span><span>Glyph<span>Trace</span></span></a>
}

function LanguageToggle({ locale, setLocale }: { locale: Locale; setLocale: (locale: Locale) => void }) {
  const select = (event: React.MouseEvent<HTMLAnchorElement>, next: Locale) => { event.preventDefault(); setLocale(next) }
  const baseUrl = import.meta.env.BASE_URL
  return <div className="language-toggle" aria-label="Language selector"><a href={baseUrl} hrefLang="en" lang="en" aria-current={locale === 'en' ? 'page' : undefined} className={locale === 'en' ? 'active' : ''} onClick={(event) => select(event, 'en')}>EN</a><a href={`${baseUrl}?lang=zh`} hrefLang="zh-CN" lang="zh-CN" aria-current={locale === 'zh' ? 'page' : undefined} className={locale === 'zh' ? 'active' : ''} onClick={(event) => select(event, 'zh')}>中文</a></div>
}

function Header({ locale, setLocale, onReplay }: { locale: Locale; setLocale: (locale: Locale) => void; onReplay: () => void }) {
  const t = copy[locale]
  return <header className="site-header"><div className="header-inner"><Logo /><nav><a href="#how">{t.navHow}</a><a href="#coverage">{t.navCoverage}</a><a href="#privacy">{t.navPrivacy}</a></nav><div className="header-actions"><button className="intro-replay" onClick={onReplay}><Sparkles size={13} />{t.replay}</button><a className="source-link" href="#how"><Code2 size={15} />{t.source}</a><LanguageToggle locale={locale} setLocale={setLocale} /></div></div></header>
}

function InputPanel({ locale, text, setText, onAnalyze, isScanning }: { locale: Locale; text: string; setText: (text: string) => void; onAnalyze: () => void; isScanning: boolean }) {
  const t = copy[locale]
  const codePoints = Array.from(text).length
  const words = text.trim() ? text.trim().split(/\s+/u).length : 0
  return <div className={`input-card ${isScanning ? 'is-scanning' : ''}`}>
    <div className="terminal-chrome"><span /><span /><span /><b>GLYPH ENGINE // LOCAL</b><em><i /> READY</em></div>
    <div className="input-toolbar"><span><Code2 size={16} />{t.inputLabel}</span><div>{text && <button className="text-button" onClick={() => setText('')}><X size={14} />{t.clear}</button>}</div></div>
    <div className="scanner-stage"><textarea aria-label={t.inputLabel} value={text} onChange={(event) => setText(event.target.value)} placeholder={t.paste} spellCheck={false} disabled={isScanning} />{isScanning && <div className="scan-hud" aria-live="polite"><span className="scan-reticle"><i /><i /><i /><i /></span><strong>{t.scanning}</strong><small>UNICODE // SCRIPT // PAYLOAD</small><b><em /></b></div>}</div>
    <div className="input-footer"><div className="input-meta"><span>{codePoints.toLocaleString()} {t.chars}</span><span className="meta-dot" /> <span>{words.toLocaleString()} {t.words}</span></div><button className="demo-button" onClick={() => setText(makeDemoText())}><Sparkles size={15} />{t.demo}</button></div>
    <button className={`analyze-button ${isScanning ? 'running' : ''}`} disabled={!text.trim() || isScanning} onClick={onAnalyze}><ScanSearch size={19} />{isScanning ? t.scanning : t.analyze}<ArrowRight size={18} /></button>
    <div className="local-note"><LockKeyhole size={14} /><span>{t.readyText}</span></div>
  </div>
}

function DataRain() {
  const streams = ['U+200B 001101', 'NFKC::DIFF', '0xE007F TAG', 'CYRILLIC ≠ LATIN', '01010011 01001001', 'BIDI_OVERRIDE', 'ZWSP → 0', 'ZWNJ → 1', 'PAYLOAD::SCAN', 'SCRIPT/MIXED', 'FEFF 2060 200D', 'LOCAL_ONLY']
  return <div className="code-rain" aria-hidden="true">{streams.map((stream, index) => <span key={stream} style={{ '--lane': index, '--speed': `${12 + (index % 5) * 2.7}s`, '--delay': `${-index * 1.9}s` } as React.CSSProperties}>{stream}<br />{stream}<br />{stream}</span>)}</div>
}

function DetectionBoom({ locale, score, onDone }: { locale: Locale; score: number; onDone: () => void }) {
  const t = copy[locale]
  useEffect(() => { const timer = window.setTimeout(onDone, 2350); return () => window.clearTimeout(timer) }, [onDone])
  const particles = Array.from({ length: 44 }, (_, index) => ({
    angle: `${index * (360 / 44) + (index % 3) * 3}deg`,
    distance: `${150 + (index % 7) * 27}px`,
    delay: `${(index % 6) * 0.018}s`,
    size: `${2 + (index % 4)}px`,
    color: index % 3 === 0 ? '#ffb15f' : index % 3 === 1 ? '#f16f32' : '#fff7ed',
  }))
  const shards = ['U+200B', '01', 'PAYLOAD', 'U+200C', 'BIDI', 'NFKC', 'SIGNAL', '0x62']
  return <div className="boom-overlay" role="status" aria-live="assertive">
    <div className="boom-flash" /><div className="shockwave sw-one" /><div className="shockwave sw-two" /><div className="shockwave sw-three" />
    <div className="boom-particles" aria-hidden="true">{particles.map((particle, index) => <i key={index} style={{ '--angle': particle.angle, '--distance': particle.distance, '--delay': particle.delay, '--size': particle.size, '--particle': particle.color } as React.CSSProperties} />)}</div>
    <div className="code-shards" aria-hidden="true">{shards.map((shard, index) => <span key={`${shard}-${index}`} style={{ '--shard-x': `${(index - 3.5) * 54}px`, '--shard-y': `${index % 2 ? -125 - index * 8 : 115 + index * 5}px`, '--shard-delay': `${index * .025}s` } as React.CSSProperties}>{shard}</span>)}</div>
    <div className="boom-core"><div className="boom-target"><Fingerprint size={34} /></div><div className="glitch-title" data-text={t.signalAcquired}>{t.signalAcquired}</div><p>{t.signalSub}</p><div className="boom-score"><span>RISK VECTOR</span><b>{score.toString().padStart(3, '0')}</b><em>/100</em></div></div>
  </div>
}

function CinematicIntro({ locale, onDone }: { locale: Locale; onDone: () => void }) {
  const t = copy[locale]
  const [closing, setClosing] = useState(false)
  const finish = () => { if (closing) return; setClosing(true); window.setTimeout(onDone, 620) }
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(finish, reduced ? 120 : 6200)
    return () => { window.clearTimeout(timer); document.body.style.overflow = previousOverflow }
  // The intro intentionally starts once on mount.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const motes = Array.from({ length: 32 }, (_, index) => ({
    x: `${3 + ((index * 29) % 94)}%`,
    y: `${8 + ((index * 47) % 84)}%`,
    size: `${1 + (index % 3)}px`,
    drift: `${-45 + (index % 9) * 12}px`,
    duration: `${5.5 + (index % 7) * 1.15}s`,
    delay: `${-index * .43}s`,
  }))
  return <div className={`cinematic-intro ${closing ? 'closing' : ''}`} role="dialog" aria-label="GlyphTrace cinematic intro">
    <div className="intro-black" /><div className="intro-haze" /><div className="intro-horizon"><i /><b /></div><div className="intro-grid" /><div className="intro-scanlines" />
    <div className="intro-motes" aria-hidden="true">{motes.map((mote, index) => <i key={index} style={{ '--mote-x': mote.x, '--mote-y': mote.y, '--mote-size': mote.size, '--mote-drift': mote.drift, '--mote-duration': mote.duration, '--mote-delay': mote.delay } as React.CSSProperties} />)}</div>
    <div className="intro-frame" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="intro-meta"><span>GLYPHTRACE // FORENSIC SYSTEM</span><b>LOCAL NODE · 01</b></div>
    <div className="intro-chapter chapter-one"><small>TEXT IS NEVER JUST TEXT</small><div><span>EVERY TEXT</span><strong>LEAVES A TRACE.</strong></div><p>WHAT YOU SEE IS ONLY THE SURFACE.</p></div>
    <div className="intro-chapter chapter-two"><div className="intro-glyph"><Fingerprint size={42} /></div><small>HIDDEN SIGNAL ANALYSIS</small><h1>GLYPH<span>TRACE</span></h1><p>SEE THE INVISIBLE.</p><b>EST. // 2049</b></div>
    <div className="intro-telemetry"><span>UNICODE</span><i /><span>HOMOGLYPH</span><i /><span>PAYLOAD</span><i /><span>BIDI</span></div>
    <div className="intro-progress"><span /></div><div className="intro-wipe" />
    <button className="intro-skip" onClick={finish}>{t.skip}<ArrowRight size={14} /></button>
  </div>
}

function BlackHoleScene() {
  const stars = Array.from({ length: 28 }, (_, index) => ({
    x: `${4 + ((index * 37) % 92)}%`,
    y: `${5 + ((index * 53) % 88)}%`,
    size: `${1 + (index % 3)}px`,
    delay: `${-index * .31}s`,
  }))
  return <div className="black-hole-scene" aria-hidden="true">
    <div className="bh-stars">{stars.map((star, index) => <i key={index} style={{ '--star-x': star.x, '--star-y': star.y, '--star-size': star.size, '--star-delay': star.delay } as React.CSSProperties} />)}</div>
    <div className="bh-lensing lens-one" /><div className="bh-lensing lens-two" /><div className="bh-orbit orbit-outer"><i /></div><div className="bh-orbit orbit-inner"><i /></div>
    <div className="bh-disk disk-back" /><div className="bh-event-horizon"><Fingerprint size={28} /></div><div className="bh-photon-ring" /><div className="bh-disk disk-front" />
    <div className="bh-jet jet-top" /><div className="bh-jet jet-bottom" /><div className="bh-distortion" />
    <span className="bh-label label-a">EVENT HORIZON</span><span className="bh-label label-b">λ 200B.2060</span>
  </div>
}

function RiskVisual({ result, locale }: { result: AnalysisResult; locale: Locale }) {
  const t = copy[locale]
  const status = { clear: t.statusClear, low: t.statusLow, suspicious: t.statusSuspicious, high: t.statusHigh }[result.risk]
  return <div className={`risk-card risk-${result.risk}`}><div className="risk-copy"><span className="risk-kicker"><span className="status-pulse" />{status}</span><strong>{result.riskScore}<small>/100</small></strong><span>{t.confidence}</span></div><div className="risk-rings" style={{ '--score': `${result.riskScore * 3.6}deg` } as React.CSSProperties}><div><ShieldCheck size={35} /></div></div></div>
}

function SummaryCards({ result, locale }: { result: AnalysisResult; locale: Locale }) {
  const t = copy[locale]
  const stats = [
    { label: t.hidden, value: result.hiddenCount, icon: Eye, tone: 'violet' },
    { label: t.spaces, value: result.unusualSpaceCount, icon: Braces, tone: 'blue' },
    { label: t.mixed, value: result.mixedScriptCount, icon: Languages, tone: 'orange' },
    { label: t.normalization, value: result.normalizationCount, icon: Binary, tone: 'green' },
  ]
  return <div className="summary-grid">{stats.map(({ label, value, icon: Icon, tone }) => <div className="summary-card" key={label}><span className={`summary-icon ${tone}`}><Icon size={18} /></span><div><strong>{value}</strong><span>{label}</span></div></div>)}</div>
}

function EvidenceOverview({ result, locale }: { result: AnalysisResult; locale: Locale }) {
  const t = copy[locale]
  return <div className="evidence-grid">
    <div className="evidence-card confirmed"><span><Check size={17} /></span><div><strong>{t.certain}</strong><p>{t.certainText}</p><small>{result.findings.length} {t.detected}</small></div></div>
    <div className="evidence-card inferred"><span><Binary size={17} /></span><div><strong>{t.inferred}</strong><p>{t.inferredText}</p><small>{result.payload ? '1' : '0'} {t.detected}</small></div></div>
    <div className="evidence-card unavailable"><span><CircleAlert size={17} /></span><div><strong>{t.unavailable}</strong><p>{t.unavailableText}</p><small>{t.noGuarantee}</small></div></div>
  </div>
}

function FindingsTable({ result, locale }: { result: AnalysisResult; locale: Locale }) {
  const t = copy[locale]
  if (!result.findings.length) return <div className="empty-state"><span><Check size={24} /></span><strong>{t.noFindings}</strong><p>{t.noGuarantee}</p></div>
  return <div className="table-wrap"><table><thead><tr><th>{t.position}</th><th>{t.character}</th><th>{t.codePoint}</th><th>{t.finding}</th><th>{t.context}</th></tr></thead><tbody>{result.findings.map((item) => <tr key={item.id}><td><span className="position-badge">{item.index}</span></td><td><span className={`char-cell ${item.character.trim() ? '' : 'blank'}`}>{item.character.trim() ? item.character : '·'}</span></td><td><code>{item.codePoint}</code></td><td><div className="finding-cell"><span className={`severity-dot ${item.severity}`} /><div><strong>{t.category[item.category]}</strong><small>{item.name}</small></div></div></td><td><code className="context-cell">{item.context.replace(/[\u200B-\u200F\u2060-\u206F\uFEFF]/g, '▯')}</code></td></tr>)}</tbody></table></div>
}

function PayloadPanel({ result, locale }: { result: AnalysisResult; locale: Locale }) {
  const t = copy[locale]
  if (!result.payload) return <div className="empty-state payload-empty"><span><Binary size={24} /></span><strong>{t.noPayload}</strong><p>{t.noPayloadText}</p></div>
  const payload = result.payload
  return <div className="payload-panel"><div className="payload-heading"><span><Zap size={18} /></span><div><strong>{t.payloadFound}</strong><p>{t.inferredText}</p></div><b>{payload.confidence}%</b></div><div className="payload-grid"><div><small>{t.payloadMapping}</small><div className="symbol-map"><code>{payload.symbols[0]} → 0</code><code>{payload.symbols[1]} → 1</code></div></div><div><small>{t.confidenceLabel}</small><div className="confidence-bar"><span style={{ width: `${payload.confidence}%` }} /></div></div></div><div className="code-block"><small>{t.binary}</small><code>{payload.groupedBits}</code></div><div className="decoded-block"><small>{t.decoded}</small><strong>“{payload.decoded}”</strong></div></div>
}

function CleanPanel({ result, locale }: { result: AnalysisResult; locale: Locale }) {
  const t = copy[locale]
  const [copied, setCopied] = useState(false)
  const doCopy = async () => { await navigator.clipboard.writeText(result.cleanedText); setCopied(true); window.setTimeout(() => setCopied(false), 1600) }
  return <div className="clean-panel"><div className="clean-heading"><span><Eraser size={18} /></span><div><strong>{t.cleanTitle}</strong><p>{t.cleanText}</p></div></div><textarea readOnly value={result.cleanedText} aria-label={t.cleanTitle} /><button className="copy-button" onClick={doCopy}>{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? t.copied : t.copyText}</button></div>
}

function Results({ result, locale, onReset }: { result: AnalysisResult; locale: Locale; onReset: () => void }) {
  const t = copy[locale]
  const [tab, setTab] = useState<'overview' | 'inspector' | 'payload' | 'clean'>('overview')
  return <section className="results-section" id="results"><div className="results-heading"><div><span className="section-kicker">{t.results}</span><h2>{t.statusClear === ({ clear: t.statusClear, low: t.statusLow, suspicious: t.statusSuspicious, high: t.statusHigh }[result.risk]) ? t.statusClear : ({ clear: t.statusClear, low: t.statusLow, suspicious: t.statusSuspicious, high: t.statusHigh }[result.risk])}</h2><p>{t.resultSub}</p></div><button className="secondary-button" onClick={onReset}><Clipboard size={16} />{t.scanAnother}</button></div><div className="results-top"><RiskVisual result={result} locale={locale} /><SummaryCards result={result} locale={locale} /></div><div className="report-card"><div className="report-tabs"><button className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}><ScanSearch size={16} />{t.overview}</button><button className={tab === 'inspector' ? 'active' : ''} onClick={() => setTab('inspector')}><Code2 size={16} />{t.inspector}<span>{result.findings.length}</span></button><button className={tab === 'payload' ? 'active' : ''} onClick={() => setTab('payload')}><Binary size={16} />{t.payload}{result.payload && <i />}</button><button className={tab === 'clean' ? 'active' : ''} onClick={() => setTab('clean')}><Eraser size={16} />{t.clean}</button></div><div className="report-content">{tab === 'overview' && <EvidenceOverview result={result} locale={locale} />}{tab === 'inspector' && <FindingsTable result={result} locale={locale} />}{tab === 'payload' && <PayloadPanel result={result} locale={locale} />}{tab === 'clean' && <CleanPanel result={result} locale={locale} />}</div></div></section>
}

function CapabilitySection({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const layers = [[Eye, t.layer1, t.layer1d, '01'], [Languages, t.layer2, t.layer2d, '02'], [Braces, t.layer3, t.layer3d, '03'], [ArrowDown, t.layer4, t.layer4d, '04'], [Code2, t.layer5, t.layer5d, '05'], [Binary, t.layer6, t.layer6d, '06']] as const
  return <section className="capability-section" id="how"><div className="section-title"><span className="section-kicker">{t.navHow}</span><h2>{t.inspectTitle}</h2><p>{t.inspectSub}</p></div><div className="layer-grid">{layers.map(([Icon, title, body, number]) => <div className="layer-card" key={number}><div className="layer-top"><span><Icon size={19} /></span><small>{number}</small></div><h3>{title}</h3><p>{body}</p><ChevronRight size={17} className="layer-arrow" /></div>)}</div></section>
}

function TrustSection({ locale }: { locale: Locale }) {
  const t = copy[locale]
  return <section className="trust-section" id="privacy"><div className="privacy-card"><div className="privacy-visual"><div className="orbit one" /><div className="orbit two" /><span><LockKeyhole size={34} /></span></div><div><span className="section-kicker light">{t.navPrivacy}</span><h2>{t.privacyTitle}</h2><p>{t.privacyBody}</p><div className="trust-points"><span><Check size={14} />{t.noUploads}</span><span><Check size={14} />{t.noTracking}</span><span><Check size={14} />{t.noRetention}</span></div></div></div><div className="scope-card" id="coverage"><span className="scope-icon"><CircleAlert size={22} /></span><h3>{t.scopeTitle}</h3><p>{t.scopeBody}</p><a href="https://digital-strategy.ec.europa.eu/en/factpages/quick-facts-transparency-rules-ai-systems" target="_blank" rel="noreferrer">{t.legalLink}<ArrowRight size={15} /></a></div></section>
}

function App() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale)
  const [showIntro, setShowIntro] = useState(true)
  const [text, setText] = useState(() => makeDemoText())
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [boom, setBoom] = useState<{ id: number; score: number } | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const scanTimerRef = useRef<number | null>(null)
  const t = copy[locale]
  const badges = useMemo(() => [[LockKeyhole, t.local], [Zap, t.instant], [Eye, t.explainable]] as const, [t])
  useEffect(() => () => { if (scanTimerRef.current !== null) window.clearTimeout(scanTimerRef.current) }, [])
  useEffect(() => {
    const url = new URL(window.location.href)
    if (!url.searchParams.has('lang') && locale === 'zh') {
      url.searchParams.set('lang', 'zh')
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
    }
    updateSeo(locale)
  }, [locale])
  const analyze = () => {
    if (!text.trim() || isScanning) return
    setIsScanning(true)
    setBoom(null)
    scanTimerRef.current = window.setTimeout(() => {
      const nextResult = analyzeText(text)
      setResult(nextResult)
      setIsScanning(false)
      if (nextResult.risk === 'suspicious' || nextResult.risk === 'high') setBoom({ id: Date.now(), score: nextResult.riskScore })
      window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), nextResult.risk === 'suspicious' || nextResult.risk === 'high' ? 1450 : 120)
    }, 1050)
  }
  const reset = () => { if (scanTimerRef.current !== null) window.clearTimeout(scanTimerRef.current); setIsScanning(false); setBoom(null); setResult(null); setText(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const changeLocale = (next: Locale) => {
    const url = new URL(window.location.href)
    if (next === 'zh') url.searchParams.set('lang', 'zh')
    else url.searchParams.set('lang', 'en')
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
    setLocale(next)
  }
  const replayIntro = () => { window.scrollTo({ top: 0, behavior: 'auto' }); setShowIntro(false); window.setTimeout(() => setShowIntro(true), 30) }
  return <div id="top">{showIntro && <CinematicIntro locale={locale} onDone={() => setShowIntro(false)} />}<DataRain />{boom && <DetectionBoom key={boom.id} locale={locale} score={boom.score} onDone={() => setBoom(null)} />}<Header locale={locale} setLocale={changeLocale} onReplay={replayIntro} /><main><div className="legal-banner"><div><span>{t.legalTag}</span><p>{t.legalText}</p><a href="https://digital-strategy.ec.europa.eu/en/factpages/quick-facts-transparency-rules-ai-systems" target="_blank" rel="noreferrer">{t.legalLink}<ArrowRight size={14} /></a></div></div><section className="hero"><div className="hero-glow" /><BlackHoleScene /><div className="hero-copy"><span className="eyebrow"><span /><ScanSearch size={14} />{t.eyebrow}</span><h1>{t.titleA}<br /><em>{t.titleB}</em></h1><p>{t.subtitle}</p><div className="hero-badges">{badges.map(([Icon, label]) => <span key={label}><Icon size={14} />{label}</span>)}</div></div><InputPanel locale={locale} text={text} setText={setText} onAnalyze={analyze} isScanning={isScanning} /></section><div ref={resultRef}>{result && <Results result={result} locale={locale} onReset={reset} />}</div><CapabilitySection locale={locale} /><TrustSection locale={locale} /></main><footer><div><Logo /><p>{t.footer}</p></div><div><a href="#how">{t.methodology}</a><a href="#coverage">{t.limitations}</a><a href="https://digital-strategy.ec.europa.eu/en/factpages/quick-facts-transparency-rules-ai-systems" target="_blank" rel="noreferrer">EU AI Act</a></div></footer></div>
}

export default App
