'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { supabaseQueries } from '@/lib/supabase/queries'
import type { WordWithCategories, Category } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { Book, Trash2, Filter, FolderPlus, FolderOpen } from 'lucide-react'

function MyWordsContent() {
  const searchParams = useSearchParams()
  const categoryParam = searchParams.get('category')
  const [words, setWords] = useState<WordWithCategories[]>([])
  const [filteredWords, setFilteredWords] = useState<WordWithCategories[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam || 'all')
  const [searchQuery, setSearchQuery] = useState('')
  const [manageCategoryWord, setManageCategoryWord] = useState<WordWithCategories | null>(null)
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set())

  const fetchData = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [wordsData, categoriesData] = await Promise.all([
        supabaseQueries.getWords(user.id),
        supabaseQueries.getCategories(user.id),
      ])

      setWords(wordsData)
      setFilteredWords(wordsData)
      setCategories(categoriesData)
    } catch {
      toast.error('Failed to load words')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    let filtered = words

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((word) =>
        word.categories?.some((cat) => cat.id === selectedCategory)
      )
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (word) =>
          word.english_word.toLowerCase().includes(searchQuery.toLowerCase()) ||
          word.english_definition?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          word.thai_definition?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    setFilteredWords(filtered)
  }, [selectedCategory, searchQuery, words])

  const handleDeleteWord = async (wordId: string, word: string) => {
    if (!confirm(`Delete "${word}"?`)) return

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      await supabaseQueries.deleteWord(wordId, user.id)
      toast.success('Word deleted')
      await fetchData()
    } catch {
      toast.error('Failed to delete word')
    }
  }

  const openCategoryDialog = (word: WordWithCategories) => {
    setManageCategoryWord(word)
    // Initialize selected categories with word's current categories
    const currentCategories = new Set(word.categories?.map(c => c.id) || [])
    setSelectedCategories(currentCategories)
  }

  const handleToggleCategory = (categoryId: string) => {
    const newSelected = new Set(selectedCategories)
    if (newSelected.has(categoryId)) {
      newSelected.delete(categoryId)
    } else {
      newSelected.add(categoryId)
    }
    setSelectedCategories(newSelected)
  }

  const handleSaveCategories = async () => {
    if (!manageCategoryWord) return

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const currentCategoryIds = new Set(manageCategoryWord.categories?.map(c => c.id) || [])

      // Add to new categories
      for (const categoryId of selectedCategories) {
        if (!currentCategoryIds.has(categoryId)) {
          await supabaseQueries.addWordToCategory(manageCategoryWord.id, categoryId)
        }
      }

      // Remove from deselected categories
      for (const categoryId of currentCategoryIds) {
        if (!selectedCategories.has(categoryId)) {
          await supabaseQueries.removeWordFromCategory(manageCategoryWord.id, categoryId)
        }
      }

      toast.success('Categories updated')
      setManageCategoryWord(null)
      await fetchData()
    } catch {
      toast.error('Failed to update categories')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">My Words</h1>
        <p className="text-muted-foreground">
          {words.length} {words.length === 1 ? 'word' : 'words'} saved
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search words..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value ?? 'all')}>
          <SelectTrigger className="sm:w-[200px]">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : filteredWords.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Book className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No words found</h3>
            <p className="text-sm text-muted-foreground">
              {words.length === 0
                ? 'Start by looking up words in the dictionary'
                : 'Try adjusting your filters'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWords.map((word) => (
            <Card key={word.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl">{word.english_word}</CardTitle>
                    {word.phonetic && (
                      <CardDescription className="text-xs">
                        /{word.phonetic}/{' '}
                        {word.part_of_speech && (
                          <Badge variant="outline" className="ml-2">
                            {word.part_of_speech}
                          </Badge>
                        )}
                      </CardDescription>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Dialog
                      open={manageCategoryWord?.id === word.id}
                      onOpenChange={(open) => {
                        if (!open) setManageCategoryWord(null)
                      }}
                    >
                      <DialogTrigger
                        onClick={() => openCategoryDialog(word)}
                        render={
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                          />
                        }
                      >
                        <FolderOpen className="h-4 w-4" />
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Manage Categories</DialogTitle>
                          <DialogDescription>
                            Add or remove categories for "{word.english_word}"
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3 py-4">
                          {categories.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                              No categories yet. Create one in the Categories page first.
                            </p>
                          ) : (
                            categories.map((category) => (
                              <div key={category.id} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`cat-${category.id}`}
                                  checked={selectedCategories.has(category.id)}
                                  onCheckedChange={() => handleToggleCategory(category.id)}
                                />
                                <Label
                                  htmlFor={`cat-${category.id}`}
                                  className="flex-1 cursor-pointer"
                                >
                                  {category.name}
                                </Label>
                                {category.color && (
                                  <div
                                    className="w-4 h-4 rounded"
                                    style={{ backgroundColor: category.color }}
                                  />
                                )}
                              </div>
                            ))
                          )}
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setManageCategoryWord(null)}>
                            Cancel
                          </Button>
                          <Button onClick={handleSaveCategories} disabled={categories.length === 0}>
                            Save Changes
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteWord(word.id, word.english_word)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm">{word.english_definition}</p>
                  {word.english_example && (
                    <p className="text-xs text-muted-foreground mt-1 italic">
                      "{word.english_example}"
                    </p>
                  )}
                </div>

                {word.thai_definition && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm">{word.thai_definition}</p>
                      {word.thai_example && (
                        <p className="text-xs text-muted-foreground mt-1 italic">
                          "{word.thai_example}"
                        </p>
                      )}
                    </div>
                  </>
                )}

                {word.categories && word.categories.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {word.categories.map((cat) => (
                      <Badge key={cat.id} variant="secondary" className="text-xs">
                        {cat.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default function MyWordsPage() {
  return (
    <Suspense fallback={
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Words</h1>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <MyWordsContent />
    </Suspense>
  )
}
