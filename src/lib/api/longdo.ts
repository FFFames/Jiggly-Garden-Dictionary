// Longdo Dictionary API - Thai-English dictionary
// Using our API route as a proxy to avoid CORS issues

export interface LongdoResult {
  word: string
  thaiDefinition: string
  thaiExample?: string
}

export async function lookupLongdo(englishWord: string): Promise<LongdoResult | null> {
  try {
    const url = `/api/dictionary?word=${encodeURIComponent(englishWord)}&type=longdo`
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`Longdo API error: ${response.status}`)
    }

    const data = await response.json()

    if (data.thaiDefinition) {
      return {
        word: englishWord,
        thaiDefinition: data.thaiDefinition,
      }
    }

    return null
  } catch (error) {
    console.error('Error looking up Longdo:', error)
    return null
  }
}

// Fallback: Use translation API via our proxy
export async function translateToThai(text: string): Promise<string | null> {
  try {
    const url = `/api/dictionary?text=${encodeURIComponent(text)}&type=translate`
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`Translation API error: ${response.status}`)
    }

    const data = await response.json()
    return data.translatedText || null
  } catch (error) {
    console.error('Error translating to Thai:', error)
    return null
  }
}
