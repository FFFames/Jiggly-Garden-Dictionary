'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { supabaseQueries } from '@/lib/supabase/queries'
import { lookupEnglish, type AlignedDictionaryResult, type AlignedMeaning } from '@/lib/api/dictionary'
import { lookupLexitron } from '@/lib/api/lexitron'
import type { DictionaryResult } from '@/lib/api/dictionary'
import { Button } from '@/components/ui/button'
import { PronunciationButton } from '@/components/pronunciation-button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { Search, BookmarkPlus, Check } from 'lucide-react'

export default function DictionaryPage() {
  const [searchWord, setSearchWord] = useState('')
  const [results, setResults] = useState<AlignedDictionaryResult | null>(null)
  const [englishResults, setEnglishResults] = useState<DictionaryResult[]>([])
  const [loading, setLoading] = useState(false)
  const [savedMeanings, setSavedMeanings] = useState<Set<string>>(new Set())

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchWord.trim()) return

    setLoading(true)
    setResults(null)
    setEnglishResults([])

    try {
      // Fetch both English definitions and Thai translations in parallel
      const [englishResults, lexitronResult] = await Promise.all([
        lookupEnglish(searchWord.trim()),
        lookupLexitron(searchWord.trim()),
      ])

      // Create a map of Thai translations by part of speech
      const thaiByPos = new Map<string, string>()
      if (lexitronResult?.meanings) {
        for (const meaning of lexitronResult.meanings) {
          const posKey = meaning.partOfSpeech.toLowerCase()
          const existing = thaiByPos.get(posKey) || ''
          thaiByPos.set(posKey, existing + (existing ? '; ' : '') + meaning.thaiDefinition)
        }
      }

      // Combine English definitions with Thai translations
      if (englishResults.length > 0) {
        const combinedMeanings: AlignedMeaning[] = []

        for (const result of englishResults) {
          for (const meaning of result.meanings) {
            const posKey = meaning.partOfSpeech.toLowerCase()
            const thaiDef = thaiByPos.get(posKey) || ''

            combinedMeanings.push({
              partOfSpeech: meaning.partOfSpeech,
              englishDefinition: meaning.englishDefinition,
              englishExample: meaning.englishExample || undefined,
              thaiDefinition: thaiDef,
            })
          }
        }

        // Create combined result
        const combinedResult: AlignedDictionaryResult = {
          word: englishResults[0].word,
          phonetic: englishResults[0].phonetic,
          audioUrls: englishResults[0].audioUrls || [],
          meanings: combinedMeanings,
          source: 'Combined (DictionaryAPI.dev + NECTEC LEXiTRON)',
        }

        setResults(combinedResult)
        // Check if word is already saved
        await checkIfSaved(searchWord.trim().toLowerCase(), combinedMeanings)
      } else if (lexitronResult && lexitronResult.meanings && lexitronResult.meanings.length > 0) {
        // Only Thai translations available (no English definitions)
        setResults(lexitronResult)
        // Check if word is already saved
        await checkIfSaved(searchWord.trim().toLowerCase(), lexitronResult.meanings)
      } else {
        toast.info('Word not found in dictionary')
        return
      }
    } catch {
      toast.error('Failed to look up word. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const checkIfSaved = async (word: string, meanings: AlignedMeaning[]) => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Get all saved words for this user
      const words = await supabaseQueries.getWords(user.id)
      const wordMeanings = words.filter(w => w.english_word === word.toLowerCase())

      // Create a hash of each meaning's key properties for matching
      const savedIds = new Set<string>()
      meanings.forEach((meaning, mIdx) => {
        const meaningKey = getMeaningKey(word.toLowerCase(), meaning)
        const isSaved = wordMeanings.some(w =>
          w.part_of_speech === meaning.partOfSpeech &&
          w.english_definition === meaning.englishDefinition &&
          w.thai_definition === meaning.thaiDefinition
        )
        if (isSaved) {
          savedIds.add(meaningKey)
        }
      })
      setSavedMeanings(savedIds)
    } catch {
      // Ignore errors
    }
  }

  const getMeaningKey = (word: string, meaning: AlignedMeaning): string => {
    // Create a stable unique key for each meaning based on its properties
    const key = `${word}-${meaning.partOfSpeech}-${meaning.englishDefinition}-${meaning.thaiDefinition || ''}`
    // Simple hash to avoid overly long keys
    let hash = 0
    for (let i = 0; i < key.length; i++) {
      hash = ((hash << 5) - hash) + key.charCodeAt(i)
      hash = hash & hash
    }
    return `${word}-${Math.abs(hash)}`
  }

  const handleSaveMeaning = async (
    word: string,
    phonetic: string | null,
    meaning: AlignedMeaning,
    meaningKey: string
  ) => {
    const meaningId = meaningKey
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast.error('You must be logged in to save words')
        return
      }

      const wordToSave = {
        english_word: word,
        phonetic: phonetic ?? null,
        part_of_speech: meaning.partOfSpeech ?? null,
        english_definition: meaning.englishDefinition ?? null,
        english_example: (meaning.englishExample ?? null) as string | null,
        thai_definition: (meaning.thaiDefinition ?? null) as string | null,
        thai_example: (meaning.thaiExample ?? null) as string | null,
      }

      await supabaseQueries.createWord(user.id, wordToSave)
      setSavedMeanings(new Set([...savedMeanings, meaningId]))
      toast.success('Word saved!')
    } catch (error: any) {
      if (error.code === '23505') {
        toast.error('This meaning is already saved')
      } else {
        toast.error('Failed to save word')
      }
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dictionary</h1>
        <p className="text-muted-foreground">Look up English words with Thai translations</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Enter an English word..."
            value={searchWord}
            onChange={(e) => setSearchWord(e.target.value)}
            className="pl-10"
            disabled={loading}
          />
        </div>
        <Button type="submit" disabled={loading || !searchWord.trim()}>
          {loading ? 'Searching...' : 'Search'}
        </Button>
      </form>

      {results && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Results for "{results.word}"</h2>
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="text-2xl">{results.word}</CardTitle>
                {results.phonetic && (
                  <CardDescription className="text-sm mt-1 flex items-center gap-2">
                    /{results.phonetic}/
                    <PronunciationButton
                      word={results.word}
                      audioUrls={results.audioUrls}
                      language="en"
                    />
                  </CardDescription>
                )}
                <Badge variant="outline" className="mt-2">
                  Source: {results.source}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {results.meanings.map((meaning, mIdx) => {
                const meaningKey = getMeaningKey(results.word.toLowerCase(), meaning)
                const isSaved = savedMeanings.has(meaningKey)
                return (
                <div key={mIdx} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge>{meaning.partOfSpeech}</Badge>
                      <Button
                        variant={isSaved ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => handleSaveMeaning(results.word, results.phonetic, meaning, meaningKey)}
                        disabled={isSaved}
                      >
                        {isSaved ? (
                          <>
                            <Check className="h-4 w-4 mr-1" /> Saved
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="h-4 w-4 mr-1" /> Save
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-4">
                    <div>
                      <h4 className="font-semibold text-sm text-muted-foreground mb-1">English</h4>
                      <p className="text-lg">{meaning.englishDefinition}</p>
                      {meaning.englishExample && (
                        <p className="text-sm text-muted-foreground italic mt-1">
                          Example: {meaning.englishExample}
                        </p>
                      )}
                    </div>
                    <div className="border-l-2 border-border pl-4">
                      <h4 className="font-semibold text-sm text-muted-foreground mb-1 flex items-center gap-2">
                        Thai
                        {meaning.thaiDefinition && (
                          <PronunciationButton
                            word={meaning.thaiDefinition.split(',')[0].trim()}
                            language="th"
                          />
                        )}
                      </h4>
                      <p className="text-lg">{meaning.thaiDefinition}</p>
                      {meaning.thaiExample && (
                        <p className="text-sm text-muted-foreground italic mt-1">
                          ตัวอย่าง: {meaning.thaiExample}
                        </p>
                      )}
                    </div>
                  </div>
                  {mIdx < results.meanings.length - 1 && <Separator className="mt-6" />}
                </div>
                )
              })}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Fallback for English-only results */}
      {!results && englishResults.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Results for "{englishResults[0].word}"</h2>
          {englishResults.map((result, idx) => (
              <Card key={idx}>
                <CardHeader>
                  <div>
                    <CardTitle className="text-2xl">{result.word}</CardTitle>
                    {result.phonetic && (
                      <CardDescription className="text-sm mt-1 flex items-center gap-2">
                        /{result.phonetic}/
                        <PronunciationButton
                          word={result.word}
                          audioUrls={result.audioUrls || []}
                          language="en"
                        />
                      </CardDescription>
                    )}
                    <Badge variant="outline" className="mt-2">
                      Source: Free Dictionary API
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.meanings.map((meaning, mIdx) => {
                    const meaningKey = getMeaningKey(result.word.toLowerCase(), meaning as AlignedMeaning)
                    const isSaved = savedMeanings.has(meaningKey)
                    return (
                    <div key={mIdx} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">{meaning.partOfSpeech}</Badge>
                          <Button
                            variant={isSaved ? "secondary" : "outline"}
                            size="sm"
                            onClick={() => handleSaveMeaning(result.word, result.phonetic, meaning as AlignedMeaning, meaningKey)}
                            disabled={isSaved}
                          >
                            {isSaved ? (
                              <>
                                <Check className="h-4 w-4 mr-1" /> Saved
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="h-4 w-4 mr-1" /> Save
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                      <div>
                        <p className="text-lg mb-1">{meaning.englishDefinition}</p>
                        {meaning.englishExample && (
                          <p className="text-sm text-muted-foreground italic">
                            Example: {meaning.englishExample}
                          </p>
                        )}
                      </div>
                    </div>
                    )
                  })}
                </CardContent>
              </Card>
            )
          )}
        </div>
      )}
    </div>
  )
}
