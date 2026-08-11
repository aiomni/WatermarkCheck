import { describe, expect, it } from 'vitest'
import { analyzeText, makeDemoText } from './analyzer'

describe('analyzeText', () => {
  it('returns a clear result for ordinary text', () => {
    const result = analyzeText('This is an ordinary sentence.')
    expect(result.risk).toBe('clear')
    expect(result.findings).toHaveLength(0)
  })

  it('detects invisible, unusual space and mixed-script signals', () => {
    const result = analyzeText('paypаl\u200b uses\u202fspace')
    expect(result.hiddenCount).toBe(1)
    expect(result.unusualSpaceCount).toBe(1)
    expect(result.mixedScriptCount).toBe(1)
    expect(result.cleanedText).toBe('paypаl uses space')
  })

  it('decodes the bundled zero-width sample', () => {
    const result = analyzeText(makeDemoText())
    expect(result.payload?.decoded).toBe('proof')
    expect(result.payload?.confidence).toBeGreaterThan(80)
  })

  it('detects bidirectional override controls', () => {
    const result = analyzeText('invoice\u202Etxt.exe')
    expect(result.bidiCount).toBe(1)
    expect(result.risk).not.toBe('clear')
  })
})
