'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { supabaseQueries } from '@/lib/supabase/queries'
import type { Word, Category } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { Trophy, RotateCw, Play, X } from 'lucide-react'

type QuizQuestion = {
  word: Word
  options: string[]
  correctAnswer: string
}

type QuizMode = 'word-to-definition' | 'definition-to-word'

export default function QuizPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [questionCount, setQuestionCount] = useState(5)
  const [quizMode, setQuizMode] = useState<QuizMode>('word-to-definition')

  const [quizStarted, setQuizStarted] = useState(false)
  const [quizComplete, setQuizComplete] = useState(false)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [wrongAnswers, setWrongAnswers] = useState<Array<{ question: string; correct: string; yourAnswer: string }>>([])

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

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  const generateQuestions = async () => {
    let allWords: Word[] = []

    if (selectedCategory) {
      allWords = await supabaseQueries.getWordsByCategory(selectedCategory)
    } else {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      allWords = await supabaseQueries.getWords(user.id)
    }

    if (allWords.length < 4) {
      toast.error('Need at least 4 words to create a quiz')
      return
    }

    // Select random words for questions
    const selectedWords = shuffleArray(allWords).slice(0, Math.min(questionCount, allWords.length))

    const quizQuestions: QuizQuestion[] = selectedWords.map((word) => {
      // Get 3 random wrong answers
      const otherWords = allWords.filter((w) => w.id !== word.id)
      const wrongOptions = shuffleArray(otherWords).slice(0, 3)

      let options: string[]
      let correctAnswer: string

      if (quizMode === 'word-to-definition') {
        // Question: What is the definition of "word"?
        // Fallback to Thai definition if English is missing
        const getDefinition = (w: Word) => w.english_definition || w.thai_definition || ''

        options = shuffleArray([
          getDefinition(word),
          ...wrongOptions.map((w) => getDefinition(w)),
        ])
        correctAnswer = getDefinition(word)
      } else {
        // Question: Which word means "definition"?
        options = shuffleArray([word.english_word, ...wrongOptions.map((w) => w.english_word)])
        correctAnswer = word.english_word
      }

      return {
        word,
        options,
        correctAnswer,
      }
    })

    setQuestions(quizQuestions)
    setQuizStarted(true)
    setCurrentQuestion(0)
    setScore(0)
    setWrongAnswers([])
  }

  const handleAnswer = (answer: string) => {
    if (showResult) return

    setSelectedAnswer(answer)
    setShowResult(true)

    const question = questions[currentQuestion]
    const isCorrect = answer === question.correctAnswer

    if (isCorrect) {
      setScore(score + 1)
    } else {
      setWrongAnswers([
        ...wrongAnswers,
        {
          question: quizMode === 'word-to-definition' ? question.word.english_word : question.correctAnswer,
          correct: question.correctAnswer,
          yourAnswer: answer,
        },
      ])
    }
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
      setShowResult(false)
    } else {
      setQuizComplete(true)
      saveQuizScore()
    }
  }

  const saveQuizScore = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      await supabaseQueries.createQuizSession(user.id, {
        category_id: selectedCategory,
        total_questions: questions.length,
        correct_answers: score,
      })
    } catch {
      // Ignore error saving score
    }
  }

  const handleReset = () => {
    setQuizComplete(false)
    setQuizStarted(false)
    setCurrentQuestion(0)
    setScore(0)
    setWrongAnswers([])
    setSelectedAnswer(null)
    setShowResult(false)
  }

  const currentQ = questions[currentQuestion]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Quiz</h1>
        <p className="text-muted-foreground">Test your knowledge with multiple choice questions</p>
      </div>

      {!quizStarted ? (
        <Card className="max-w-md mx-auto">
          <div className="p-6 space-y-4">
            <h2 className="text-xl font-semibold">Start a Quiz</h2>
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
            <div>
              <label className="text-sm font-medium mb-2 block">Questions</label>
              <Select value={String(questionCount)} onValueChange={(v) => setQuestionCount(Number(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 questions</SelectItem>
                  <SelectItem value="10">10 questions</SelectItem>
                  <SelectItem value="15">15 questions</SelectItem>
                  <SelectItem value="20">20 questions</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Mode</label>
              <Select value={quizMode} onValueChange={(v: any) => setQuizMode(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="word-to-definition">Word → Definition</SelectItem>
                  <SelectItem value="definition-to-word">Definition → Word</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={generateQuestions} className="w-full" disabled={categories.length === 0}>
              <Play className="h-4 w-4 mr-2" />
              Start Quiz
            </Button>
          </div>
        </Card>
      ) : quizComplete ? (
        <Card className="max-w-md mx-auto text-center">
          <div className="p-6 space-y-4">
            <div className="text-4xl">🏆</div>
            <h2 className="text-2xl font-bold">Quiz Complete!</h2>
            <div className="text-4xl font-bold">
              {score}/{questions.length}
            </div>
            <p className="text-muted-foreground">
              {score === questions.length
                ? 'Perfect score! Amazing work!'
                : score >= questions.length * 0.7
                ? 'Great job! Keep practicing!'
                : "Keep studying, you'll get better!"}
            </p>
            {wrongAnswers.length > 0 && (
              <div className="text-left space-y-2">
                <h3 className="font-semibold">Review:</h3>
                {wrongAnswers.map((item, i) => (
                  <div key={i} className="text-sm bg-red-50 p-2 rounded">
                    <p><strong>{item.question}</strong></p>
                    <p className="text-green-600">✓ {item.correct}</p>
                    <p className="text-red-600">✗ Your answer: {item.yourAnswer}</p>
                  </div>
                ))}
              </div>
            )}
            <Button onClick={handleReset} className="w-full">
              <RotateCw className="h-4 w-4 mr-2" />
              New Quiz
            </Button>
          </div>
        </Card>
      ) : (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <Badge variant="outline">
              Score: {score}/{currentQuestion + (showResult ? 1 : 0)}
            </Badge>
          </div>
          <Progress value={((currentQuestion + (showResult ? 1 : 0)) / questions.length) * 100} />

          <Card>
            <div className="p-6 space-y-6">
              <h2 className="text-xl font-semibold text-center">
                {quizMode === 'word-to-definition' ? (
                  <>What is the definition of <strong>"{currentQ?.word.english_word}"</strong>?</>
                ) : (
                  <>Which word means: <strong>"{currentQ?.word.english_definition || currentQ?.word.thai_definition}"</strong>?</>
                )}
              </h2>

              <div className="grid grid-cols-1 gap-3">
                {currentQ?.options.map((option, idx) => {
                  const isSelected = selectedAnswer === option
                  const isCorrect = option === currentQ.correctAnswer

                  let variant: 'default' | 'outline' | 'destructive' = 'outline'
                  let extraClass = ''

                  if (showResult) {
                    if (isCorrect) {
                      variant = 'default'
                      extraClass = 'bg-green-600 text-white hover:bg-green-700 border-green-600'
                    } else if (isSelected && !isCorrect) {
                      variant = 'destructive'
                    }
                  } else if (isSelected) {
                    variant = 'default'
                  }

                  return (
                    <Button
                      key={idx}
                      variant={variant}
                      className={`justify-start text-left h-auto py-3 px-4 ${extraClass}`}
                      onClick={() => handleAnswer(option)}
                      disabled={showResult}
                    >
                      <span className="mr-3 font-bold">{String.fromCharCode(65 + idx)}.</span>
                      <span>{option}</span>
                    </Button>
                  )
                })}
              </div>

              {showResult && (
                <div className="text-center">
                  <p className="text-lg font-semibold mb-4">
                    {selectedAnswer === currentQ?.correctAnswer ? (
                      <span className="text-green-600">✓ Correct!</span>
                    ) : (
                      <span className="text-red-600">✗ Incorrect</span>
                    )}
                  </p>
                  <Button onClick={handleNext}>
                    {currentQuestion < questions.length - 1 ? 'Next Question' : 'See Results'}
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
