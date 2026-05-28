// NECTEC LEXiTRON Dictionary API
// Parses LEXiTRON data from Longdo's mobile page (which includes official NECTEC data)

export interface AlignedMeaning {
  partOfSpeech: string
  englishDefinition: string
  thaiDefinition: string
  englishExample?: string
  thaiExample?: string
}

export interface LexitronResult {
  word: string
  phonetic: string | null
  audioUrls: string[]
  meanings: AlignedMeaning[]
  source: 'lexitron' | 'hope' | 'nontri'
}

export async function lookupLexitron(word: string): Promise<LexitronResult | null> {
  try {
    const url = `/api/lexitron?word=${encodeURIComponent(word)}`
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`LEXiTRON API error: ${response.status}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error looking up LEXiTRON:', error)
    return null
  }
}

// Parse part of speech from Thai definition
function parsePartOfSpeech(thaiDef: string): string {
  const posMap: Record<string, string> = {
    'คำนาม': 'noun',
    'คำสร้อย': 'pronoun',
    'คำกริยา': 'verb',
    'คำคุณศัพท์': 'adjective',
    'คำอุปสรรคคำนาม': 'preposition',
    'คำเชื่อม': 'conjunction',
    'คำอนุญาต': 'interjection',
    'คำนำ': 'article',
    'คำวิเศษณ์': 'adverb',
  }

  for (const [thai, english] of Object.entries(posMap)) {
    if (thaiDef.includes(thai)) {
      return english
    }
  }
  return 'unknown'
}
