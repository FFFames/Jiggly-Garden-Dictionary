'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { supabaseQueries } from '@/lib/supabase/queries'
import type { Word, Category } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { RotateCw, ArrowLeft, ArrowRight, X } from 'lucide-react'

type FlashcardState = 'front' | 'back' | 'none'

export default function FlashcardsPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [words, setWords] = useState<Word[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [cardState, setCardState] = useState<FlashcardState>('none')
  const [sessionStarted, setSessionStarted] = useState(false)
  const [sessionComplete, setSessionComplete] = useState(false)
  const [reviewedCount, setReviewedCount] = useState(0)
  const [knownCount, setKnownCount] = useState(0)

  const currentWord = words[currentIndex]
  const progress = sessionComplete ? 100 : ((currentIndex + (cardState === 'none' ? 0 : 1)) / words.length) * 100

  const fetchCategories = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const data = await supabaseQueries.getCategories(user.id)
      setCategories(data)
    } catch {
      toast.error('Failed to load categories')
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const startSession = async () => {
    if (!selectedCategory) {
      // Get all words
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const allWords = await supabaseQueries.getWords(user.id)
      setWords(allWords)
    } else {
      const categoryWords = await supabaseQueries.getWordsByCategory(selectedCategory)
      setWords(categoryWords)
    }

    if (words.length === 0) {
      toast.error('No words to study in this category')
      return
    }

    setCurrentIndex(0)
    setCardState('front')
    setSessionStarted(true)
    setSessionComplete(false)
    setReviewedCount(0)
    setKnownCount(0)
  }

  const handleFlip = () => {
    if (cardState === 'front') {
      setCardState('back')
    }
  }

  const handleNext = useCallback((known: boolean) => {
    setReviewedCount(reviewedCount + 1)
    if (known) {
      setKnownCount(knownCount + 1)
    }

    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setCardState('front')
    } else {
      setSessionComplete(true)
      setCardState('none')
    }
  }, [currentIndex, words.length, reviewedCount, knownCount])

  const handleReset = () => {
    setCurrentIndex(0)
    setCardState('front')
    setSessionComplete(false)
    setReviewedCount(0)
    setKnownCount(0)
  }

  const handleExit = () => {
    setSessionStarted(false)
    setCardState('none')
    setWords([])
    setCurrentIndex(0)
  }

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!sessionStarted || sessionComplete) return

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      if (cardState === 'front') handleFlip()
    } else if (e.key === 'ArrowRight') {
      if (cardState === 'back') handleNext(true)
    } else if (e.key === 'ArrowLeft') {
      if (cardState === 'back') handleNext(false)
    }
  }, [sessionStarted, sessionComplete, cardState, handleFlip, handleNext])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Flashcards</h1>
        <p className="text-muted-foreground">Study your vocabulary with interactive flashcards</p>
      </div>

      {!sessionStarted ? (
        <Card className="max-w-md mx-auto">
          <div className="p-6 space-y-4">
            <h2 className="text-xl font-semibold">Start a Study Session</h2>
            <p className="text-sm text-muted-foreground">
              Choose a category to study, or review all your words
            </p>
            <div>
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select value={selectedCategory || ''} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="All Words" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Words</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={startSession} className="w-full" disabled={categories.length === 0}>
              Start Session
            </Button>
          </div>
        </Card>
      ) : sessionComplete ? (
        <Card className="max-w-md mx-auto text-center">
          <div className="p-6 space-y-4">
            <div className="text-4xl">🎉</div>
            <h2 className="text-2xl font-bold">Session Complete!</h2>
            <p className="text-muted-foreground">
              You reviewed {reviewedCount} {reviewedCount === 1 ? 'word' : 'words'}
            </p>
            <div className="text-3xl font-bold text-green-600">{knownCount} known</div>
            <div className="flex gap-2">
              <Button onClick={handleReset} variant="outline" className="flex-1">
                <RotateCw className="h-4 w-4 mr-2" />
                Study Again
              </Button>
              <Button onClick={handleExit} variant="outline" className="flex-1">
                <X className="h-4 w-4 mr-2" />
                Exit
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Card {currentIndex + 1} of {words.length}
            </span>
            <Button variant="ghost" size="sm" onClick={handleExit}>
              <X className="h-4 w-4 mr-1" />
              Exit
            </Button>
          </div>
          <Progress value={progress} />

          <div
            className={`relative h-80 cursor-pointer transition-transform duration-500`}
            style={{ perspective: '1000px' }}
            onClick={handleFlip}
          >
            {/* Front card - shows the word */}
            <Card
              className="absolute inset-0 flex items-center justify-center p-8 backface-hidden"
              style={{
                transform: cardState === 'back' ? 'rotateY(180deg)' : 'rotateY(0deg)',
                transition: 'transform 0.5s',
              }}
            >
              <div className="text-center">
                <p className="text-4xl font-bold mb-4">{currentWord?.english_word}</p>
                {currentWord?.phonetic && (
                  <p className="text-muted-foreground">/{currentWord.phonetic}/</p>
                )}
                {cardState === 'front' && (
                  <p className="text-sm text-muted-foreground mt-8">Click or press Space to flip</p>
                )}
              </div>
            </Card>

            {/* Back card - shows the definition */}
            <Card
              className="absolute inset-0 flex items-center justify-center p-8 backface-hidden"
              style={{
                transform: cardState === 'back' ? 'rotateY(0deg)' : 'rotateY(-180deg)',
                transition: 'transform 0.5s',
              }}
            >
              <div className="text-center space-y-4 w-full">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">English</p>
                  <p className="text-lg">{currentWord?.english_definition}</p>
                  {currentWord?.english_example && (
                    <p className="text-sm text-muted-foreground italic mt-2">
                      "{currentWord.english_example}"
                    </p>
                  )}
                </div>
                {currentWord?.thai_definition && (
                  <>
                    <div className="border-t pt-4">
                      <p className="text-sm font-medium text-muted-foreground mb-2">Thai</p>
                      <p className="text-lg">{currentWord.thai_definition}</p>
                    </div>
                  </>
                )}
              </div>
            </Card>
          </div>

          {cardState === 'back' && (
            <div className="flex justify-center gap-4">
              <Button
                onClick={() => handleNext(false)}
                variant="outline"
                className="flex-1 max-w-xs"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Still Learning
              </Button>
              <Button
                onClick={() => handleNext(true)}
                className="flex-1 max-w-xs"
              >
                <ArrowRight className="h-4 w-4 mr-2" />
                I Know This
              </Button>
            </div>
          )}

          <style jsx>{`
            .backface-hidden {
              backface-visibility: hidden;
              -webkit-backface-visibility: hidden;
            }
            .rotate-y-180 {
              transform: rotateY(180deg);
            }
          `}</style>
        </div>
      )}
    </div>
  )
}
