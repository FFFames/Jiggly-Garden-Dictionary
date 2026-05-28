'use client'

import { useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PronunciationButtonProps {
  word: string
  audioUrls?: string[]
  language?: 'en' | 'th'
  className?: string
}

export function PronunciationButton({
  word,
  audioUrls = [],
  language = 'en',
  className = '',
}: PronunciationButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasError, setHasError] = useState(false)

  const handlePlay = () => {
    if (hasError) {
      speakWithWebSpeech()
      return
    }

    // Try playing audio files first
    if (audioUrls.length > 0) {
      playAudioFile(audioUrls[0])
    } else {
      speakWithWebSpeech()
    }
  }

  const playAudioFile = (url: string) => {
    setIsPlaying(true)
    setHasError(false)

    const audio = new Audio(url)

    audio.onplay = () => setIsPlaying(true)
    audio.onended = () => setIsPlaying(false)
    audio.onerror = () => {
      setIsPlaying(false)
      setHasError(true)
      // Fall back to Web Speech API
      speakWithWebSpeech()
    }

    audio.play().catch(() => {
      setIsPlaying(false)
      setHasError(true)
      speakWithWebSpeech()
    })
  }

  const speakWithWebSpeech = () => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(word)
      utterance.lang = language === 'th' ? 'th-TH' : 'en-US'
      utterance.rate = 0.9

      utterance.onstart = () => setIsPlaying(true)
      utterance.onend = () => setIsPlaying(false)
      utterance.onerror = () => setIsPlaying(false)

      speechSynthesis.speak(utterance)
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handlePlay}
      disabled={isPlaying}
      className={`h-8 w-8 p-0 ${className}`}
      title={`Listen to pronunciation (${language === 'th' ? 'Thai' : 'English'})`}
    >
      {isPlaying ? (
        <Volume2 className="h-4 w-4 animate-pulse" />
      ) : hasError || audioUrls.length === 0 ? (
        <Volume2 className="h-4 w-4" />
      ) : (
        <Volume2 className="h-4 w-4" />
      )}
    </Button>
  )
}
