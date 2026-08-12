// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest'
import { getInitialLocale, resolveLocale, updateSeo } from './seo'

function prepareHead() {
  document.head.innerHTML = `
    <meta name="description" content="">
    <meta property="og:locale" content="">
    <meta property="og:title" content="">
    <meta property="og:description" content="">
    <meta property="og:url" content="">
    <meta property="og:image" content="">
    <meta property="og:image:alt" content="">
    <meta name="twitter:title" content="">
    <meta name="twitter:description" content="">
    <meta name="twitter:image" content="">
    <meta name="twitter:image:alt" content="">
    <script type="application/ld+json" id="seo-structured-data">{}</script>
  `
}

describe('localized SEO metadata', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
    prepareHead()
  })

  it('uses English as the default crawlable version', () => {
    expect(getInitialLocale()).toBe('en')
    updateSeo('en')

    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toContain('Invisible Unicode')
    expect(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe('http://localhost:3000/')
    expect(document.querySelector<HTMLLinkElement>('link[hreflang="zh-CN"]')?.href).toBe('http://localhost:3000/?lang=zh')
  })

  it('detects Chinese from the browser language when the URL has no override', () => {
    expect(resolveLocale('', ['zh-CN', 'en-US'])).toBe('zh')
    expect(resolveLocale('', ['zh-Hant-TW'])).toBe('zh')
    expect(resolveLocale('', ['en-US', 'fr-FR'])).toBe('en')
  })

  it('gives an explicit URL language priority over the browser', () => {
    expect(resolveLocale('?lang=en', ['zh-CN'])).toBe('en')
    expect(resolveLocale('?lang=zh', ['en-US'])).toBe('zh')
  })

  it('publishes a distinct Chinese canonical and schema language', () => {
    window.history.replaceState({}, '', '/?lang=zh')
    expect(getInitialLocale()).toBe('zh')
    updateSeo('zh')

    expect(document.documentElement.lang).toBe('zh-CN')
    expect(document.title).toContain('隐形水印检测器')
    expect(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe('http://localhost:3000/?lang=zh')
    const schema = JSON.parse(document.querySelector('#seo-structured-data')?.textContent || '{}')
    expect(schema['@graph'].map((item: { '@type': string }) => item['@type'])).toEqual(['WebSite', 'WebApplication'])
    expect(schema['@graph'][1].inLanguage).toBe('zh-CN')
  })
})
