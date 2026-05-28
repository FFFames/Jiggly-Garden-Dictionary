// Free Dictionary API - https://dictionaryapi.dev/

export interface Phonetic {
  text?: string
  audio?: string
}

export interface EnglishDefinition {
  word: string
  phonetic?: string
  phonetics?: Phonetic[]
  meanings: Array<{
    partOfSpeech: string
    definitions: Array<{
      definition: string
      example?: string
      synonyms?: string[]
      antonyms?: string[]
    }>
  }>
}

// Aligned bilingual meaning (English + Thai correspond)
export interface AlignedMeaning {
  partOfSpeech: string
  englishDefinition: string
  thaiDefinition: string
  englishExample?: string
  thaiExample?: string
}

export interface MeaningDefinition {
  partOfSpeech: string
  englishDefinition: string
  englishExample: string | null
}

export interface DictionaryResult {
  word: string
  phonetic: string | null
  audioUrls: string[]
  meanings: MeaningDefinition[]
}

// Aligned dictionary result from LEXiTRON
export interface AlignedDictionaryResult {
  word: string
  phonetic: string | null
  audioUrls: string[]
  meanings: AlignedMeaning[]
  source: 'hope' | 'nontri' | 'lexitron' | string
}

export async function lookupEnglish(word: string): Promise<DictionaryResult[]> {
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)

    if (!response.ok) {
      if (response.status === 404) {
        return []
      }
      throw new Error(`Dictionary API error: ${response.status}`)
    }

    const data: EnglishDefinition[] = await response.json()

    // Group by word and phonetic, combining all meanings
    const grouped = new Map<string, DictionaryResult>()

    for (const entry of data) {
      const phonetic = entry.phonetic || entry.phonetics?.find((p) => p.text)?.text || null
      const key = `${entry.word}|${phonetic}`

      // Extract all available audio URLs
      const audioUrls = entry.phonetics
        ?.map((p) => p.audio)
        .filter((audio): audio is string => !!audio) || []

      const existing = grouped.get(key)
      const meanings = entry.meanings.map((meaning) => ({
        partOfSpeech: meaning.partOfSpeech,
        englishDefinition: meaning.definitions[0]?.definition || '',
        englishExample: meaning.definitions[0]?.example || null,
      }))

      if (existing) {
        existing.meanings.push(...meanings)
        // Merge audio URLs
        for (const url of audioUrls) {
          if (!existing.audioUrls.includes(url)) {
            existing.audioUrls.push(url)
          }
        }
      } else {
        grouped.set(key, {
          word: entry.word,
          phonetic,
          audioUrls,
          meanings,
        })
      }
    }

    return Array.from(grouped.values())
  } catch (error) {
    console.error('Error looking up English word:', error)
    throw error
  }
}
