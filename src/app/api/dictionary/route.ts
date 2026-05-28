import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const type = searchParams.get('type') || 'longdo'

  try {
    if (type === 'longdo') {
      const word = searchParams.get('word')
      if (!word) {
        return NextResponse.json({ error: 'Word parameter is required' }, { status: 400 })
      }

      // Longdo Dictionary API lookup
      const url = `https://dict.longdo.com/mobile.php?search=${encodeURIComponent(word)}`
      const response = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Mozilla/5.0',
        },
      })

      if (!response.ok) {
        throw new Error(`Longdo API error: ${response.status}`)
      }

      const html = await response.text()

      // Parse the HTML response to extract Thai definitions
      const definitionMatch = html.match(/<td class="search-result-table-meaning">([\s\S]*?)<\/td>/)
      const thaiDefinition = definitionMatch?.[1]
        ?.replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .trim()
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .join('; ') || null

      return NextResponse.json({
        word,
        thaiDefinition,
      })
    }

    if (type === 'translate') {
      // MyMemory Translation API
      const text = searchParams.get('text')
      if (!text) {
        return NextResponse.json({ error: 'Text parameter is required for translation' }, { status: 400 })
      }

      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|th`
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`Translation API error: ${response.status}`)
      }

      const data = await response.json()

      if (data.responseStatus === 200 && data.responseData?.translatedText) {
        return NextResponse.json({
          translatedText: data.responseData.translatedText,
        })
      }

      return NextResponse.json({ translatedText: null })
    }

    return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 })
  } catch (error) {
    console.error('Dictionary API error:', error)
    return NextResponse.json({ error: 'Failed to fetch translation' }, { status: 500 })
  }
}
