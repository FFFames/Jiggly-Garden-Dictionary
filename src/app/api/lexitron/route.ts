import { NextRequest, NextResponse } from 'next/server'

interface AlignedMeaning {
  partOfSpeech: string
  englishDefinition: string
  thaiDefinition: string
  englishExample?: string
  thaiExample?: string
}

interface LexitronResult {
  word: string
  phonetic: string | null
  audioUrls: string[]
  meanings: AlignedMeaning[]
  source: 'hope' | 'nontri' | 'lexitron'
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const word = searchParams.get('word')

  if (!word) {
    return NextResponse.json({ error: 'Word parameter is required' }, { status: 400 })
  }

  try {
    const url = `https://dict.longdo.com/mobile.php?search=${encodeURIComponent(word)}`
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    })

    if (!response.ok) {
      throw new Error(`Longdo API error: ${response.status}`)
    }

    const html = await response.text()

    // Try Hope Dictionary first
    const hopeResult = parseHopeDictionary(html, word)
    if (hopeResult && hopeResult.meanings.length > 0) {
      return NextResponse.json(hopeResult)
    }

    // Try Nontri Dictionary
    const nontriResult = parseNontriDictionary(html, word)
    if (nontriResult && nontriResult.meanings.length > 0) {
      return NextResponse.json(nontriResult)
    }

    // Try NECTEC LEXiTRON
    const lexitronResult = parseLexitronDictionary(html, word)
    if (lexitronResult && lexitronResult.meanings.length > 0) {
      return NextResponse.json(lexitronResult)
    }

    return NextResponse.json({ word, phonetic: null, audioUrls: [], meanings: [], source: 'hope' })
  } catch (error) {
    console.error('LEXiTRON API error:', error)
    return NextResponse.json({ error: 'Failed to fetch dictionary data' }, { status: 500 })
  }
}

// Parse Hope Dictionary
// HTML: <b>Hope Dictionary</b><table class='result-table'><tr><td>...</td><td>(บิว'ทิฟูล) adj. สวยงาม, ดี, เลิศ, Syn. pretty, Ant. ugly</td></tr></table>
function parseHopeDictionary(html: string, word: string): LexitronResult | null {
  const hopeMatch = html.match(/<b>Hope Dictionary<\/b><table[^>]*>([\s\S]*?)<\/table>/)
  if (!hopeMatch) return null

  const tableContent = hopeMatch[1]
  const meanings: AlignedMeaning[] = []
  let phonetic: string | null = null

  // Find all <td> elements with definitions
  // Format: (phonetic) pos. thai_definition, Syn. ... Ant. ...
  const defMatch = tableContent.match(/<td[^>]*>\(([^)]+)\)\s+([a-z]+\.)\s+([^<]+)(?:<b>Syn\.<\/b>\s+[^<]+)?(?:\s*<b>Ant\.<\/b>\s+[^<]+)?<\/td>/i)

  if (defMatch) {
    phonetic = defMatch[1]
    const pos = defMatch[2]
    let thaiDef = defMatch[3].trim()

    // Clean up Thai definition
    thaiDef = thaiDef.replace(/,\s*$/, '').trim()

    const posMap: Record<string, string> = {
      'n.': 'noun',
      'v.': 'verb',
      'adj.': 'adjective',
      'adv.': 'adverb',
      'prep.': 'preposition',
      'conj.': 'conjunction',
      'interj.': 'interjection',
      'pron.': 'pronoun',
      'art.': 'article',
    }

    const cleanPos = posMap[pos] || pos.replace('.', '')

    meanings.push({
      partOfSpeech: cleanPos,
      englishDefinition: '', // No English definition in Hope
      thaiDefinition: thaiDef,
    })
  }

  if (meanings.length === 0) return null

  return {
    word,
    phonetic,
    audioUrls: [],
    meanings,
    source: 'hope',
  }
}

// Parse Nontri Dictionary
// HTML: <b>Nontri Dictionary</b><table class='result-table'><tr><td>...</td><td>(adj) สวยงาม, งาม, สวย, ดี, เลิศ</td></tr></table>
function parseNontriDictionary(html: string, word: string): LexitronResult | null {
  const nontriMatch = html.match(/<b>Nontri Dictionary<\/b><table[^>]*>([\s\S]*?)<\/table>/)
  if (!nontriMatch) return null

  const tableContent = nontriMatch[1]
  const meanings: AlignedMeaning[] = []

  // Format: (pos) thai_definition
  const defMatch = tableContent.match(/<td[^>]*>\(([^)]+)\)\s+([^<]+)<\/td>/i)

  if (defMatch) {
    const pos = defMatch[1]
    const thaiDef = defMatch[2].trim()

    const posMap: Record<string, string> = {
      'n': 'noun',
      'v': 'verb',
      'adj': 'adjective',
      'adv': 'adverb',
      'prep': 'preposition',
      'conj': 'conjunction',
      'interj': 'interjection',
    }

    const cleanPos = posMap[pos] || pos

    meanings.push({
      partOfSpeech: cleanPos,
      englishDefinition: '',
      thaiDefinition: thaiDef,
    })
  }

  if (meanings.length === 0) return null

  return {
    word,
    phonetic: null,
    audioUrls: [],
    meanings,
    source: 'nontri',
  }
}

// Parse NECTEC LEXiTRON
// HTML: <b>NECTEC Lexitron Dictionary EN-TH</b><table>...<tr><td>beautiful</td><td>(adj) สวยงาม, See also: ...</td></tr>...</table>
function parseLexitronDictionary(html: string, word: string): LexitronResult | null {
  const lexitronMatch = html.match(/<b>NECTEC Lexitron Dictionary EN-TH<\/b><table[^>]*>([\s\S]*?)<\/table>/)
  if (!lexitronMatch) return null

  const tableContent = lexitronMatch[1]
  const meanings: AlignedMeaning[] = []

  // Find all rows with the target word
  const rows = tableContent.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || []

  for (const row of rows) {
    if (!row.includes(word)) continue

    // Format: <td>beautiful</td><td>(adj) สวยงาม,
    const defMatch = row.match(/<td[^>]*>\([^<]+<\/td><td[^>]*>\(([^)]+)\)\s+([^,]+)/i)
    if (!defMatch) continue

    const pos = defMatch[1]
    const thaiDef = defMatch[2].trim()

    const posMap: Record<string, string> = {
      'adj': 'adjective',
      'n': 'noun',
      'v': 'verb',
      'adv': 'adverb',
      'prep': 'preposition',
      'conj': 'conjunction',
      'interj': 'interjection',
    }

    const cleanPos = posMap[pos] || pos

    meanings.push({
      partOfSpeech: cleanPos,
      englishDefinition: '',
      thaiDefinition: thaiDef,
    })
  }

  if (meanings.length === 0) return null

  return {
    word,
    phonetic: null,
    audioUrls: [],
    meanings,
    source: 'lexitron',
  }
}
