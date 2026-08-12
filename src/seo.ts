export type SeoLocale = 'en' | 'zh'

const seoCopy = {
  en: {
    title: 'Invisible Unicode & Hidden Text Detector | GlyphTrace',
    description: 'Detect invisible Unicode, hidden text, homoglyphs, unusual spaces, bidi controls and embedded payloads. Free, private analysis runs entirely in your browser.',
    socialDescription: 'Reveal invisible Unicode, deceptive homoglyphs, unusual spacing, bidi controls and hidden payloads without uploading your text.',
    imageAlt: 'GlyphTrace hidden text detector with an orange event horizon',
    locale: 'en_US',
    language: 'en',
    alternateName: 'Hidden Text Inspector',
    features: ['Invisible Unicode detection', 'Homoglyph and mixed-script analysis', 'Bidirectional control detection', 'Unusual whitespace analysis', 'Unicode normalization comparison', 'Zero-width payload decoding'],
  },
  zh: {
    title: '隐形水印检测器与隐藏文字分析工具 | GlyphTrace',
    description: '免费检测文字中的隐形 Unicode、零宽字符、同形混淆字、异常空格、双向控制符和隐藏载荷。全部分析在浏览器本地完成，不上传文本。',
    socialDescription: '检测隐形 Unicode、零宽字符、混淆字、异常空格、双向控制符与隐藏载荷，文本无需上传。',
    imageAlt: 'GlyphTrace 橙色事件视界风格的隐藏文字检测器',
    locale: 'zh_CN',
    language: 'zh-CN',
    alternateName: '隐形水印与隐藏文字分析工具',
    features: ['不可见 Unicode 检测', '同形混淆字与混合文字分析', '双向控制符检测', '异常空格分析', 'Unicode 规范化比较', '零宽字符载荷解码'],
  },
} as const

function setMeta(selector: string, content: string) {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content)
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`
  let link = document.querySelector<HTMLLinkElement>(selector)
  if (!link) {
    link = document.createElement('link')
    link.rel = rel
    if (hreflang) link.hreflang = hreflang
    document.head.append(link)
  }
  link.href = href
}

export function resolveLocale(search: string, languages: readonly string[]): SeoLocale {
  const requestedLocale = new URLSearchParams(search).get('lang')?.toLowerCase()
  if (requestedLocale === 'zh') return 'zh'
  if (requestedLocale === 'en') return 'en'
  return languages.some((language) => /^zh(?:-|$)/i.test(language)) ? 'zh' : 'en'
}

export function getInitialLocale(): SeoLocale {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
  return resolveLocale(window.location.search, languages)
}

export function updateSeo(locale: SeoLocale) {
  const seo = seoCopy[locale]
  const pageUrl = new URL(window.location.pathname, window.location.origin)
  const englishUrl = pageUrl.toString()
  const chineseUrl = new URL(pageUrl)
  chineseUrl.searchParams.set('lang', 'zh')
  const canonicalUrl = locale === 'zh' ? chineseUrl.toString() : englishUrl
  const imageUrl = new URL(`${import.meta.env.BASE_URL}og-card.png`, window.location.origin).toString()

  document.documentElement.lang = seo.language
  document.title = seo.title
  setMeta('meta[name="description"]', seo.description)
  setMeta('meta[property="og:locale"]', seo.locale)
  setMeta('meta[property="og:title"]', seo.title)
  setMeta('meta[property="og:description"]', seo.socialDescription)
  setMeta('meta[property="og:url"]', canonicalUrl)
  setMeta('meta[property="og:image"]', imageUrl)
  setMeta('meta[property="og:image:alt"]', seo.imageAlt)
  setMeta('meta[name="twitter:title"]', seo.title)
  setMeta('meta[name="twitter:description"]', seo.socialDescription)
  setMeta('meta[name="twitter:image"]', imageUrl)
  setMeta('meta[name="twitter:image:alt"]', seo.imageAlt)
  setLink('canonical', canonicalUrl)
  setLink('alternate', englishUrl, 'en')
  setLink('alternate', chineseUrl.toString(), 'zh-CN')
  setLink('alternate', englishUrl, 'x-default')

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${englishUrl}#website`,
        name: 'GlyphTrace',
        url: englishUrl,
        description: seo.description,
        inLanguage: seo.language,
      },
      {
        '@type': 'WebApplication',
        '@id': `${canonicalUrl}#app`,
        name: 'GlyphTrace',
        alternateName: seo.alternateName,
        url: canonicalUrl,
        image: imageUrl,
        description: seo.description,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript and an HTML5-compatible browser.',
        isAccessibleForFree: true,
        inLanguage: seo.language,
        featureList: seo.features,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
    ],
  }
  const script = document.getElementById('seo-structured-data')
  if (script) script.textContent = JSON.stringify(structuredData)
}
