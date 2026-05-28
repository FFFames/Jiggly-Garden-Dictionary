'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function HomePage() {
  const router = useRouter()
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            🌱 Jiggly Garden
          </h1>
          <p className="text-xl text-muted-foreground">
            Your bilingual English-Thai personal dictionary
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Welcome! 👋</CardTitle>
            <CardDescription>
              A beautiful way to learn vocabulary with flashcards and quizzes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <span className="text-2xl">📖</span>
                <div>
                  <h3 className="font-semibold">Bilingual Dictionary</h3>
                  <p className="text-sm text-muted-foreground">
                    Get definitions and examples in both English and Thai
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">📚</span>
                <div>
                  <h3 className="font-semibold">Custom Categories</h3>
                  <p className="text-sm text-muted-foreground">
                    Organize words into personalized lists
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">🎴</span>
                <div>
                  <h3 className="font-semibold">Flashcards</h3>
                  <p className="text-sm text-muted-foreground">
                    Study with interactive flashcard decks
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">🎯</span>
                <div>
                  <h3 className="font-semibold">Quizzes</h3>
                  <p className="text-sm text-muted-foreground">
                    Test your knowledge with multiple choice quizzes
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button className="w-full" size="lg" onClick={() => router.push('/dictionary')}>
                Start Learning
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
