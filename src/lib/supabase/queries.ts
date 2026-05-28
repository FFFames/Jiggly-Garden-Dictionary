import { createClient } from './client'
import type {
  Category,
  Word,
  WordCategory,
  FlashcardProgress,
  QuizSession,
  WordWithCategories,
  CategoryWithWordCount,
} from '../types'

export const supabaseQueries = {
  // Categories
  async getCategories(userId: string): Promise<Category[]> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  async getCategoriesWithWordCount(userId: string): Promise<CategoryWithWordCount[]> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('categories')
      .select('*, word_categories(count)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data.map((cat: any) => ({
      ...cat,
      word_count: cat.word_categories?.[0]?.count || 0,
    }))
  },

  async createCategory(
    userId: string,
    category: Omit<Category, 'id' | 'user_id' | 'created_at' | 'updated_at'>
  ): Promise<Category> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('categories')
      .insert({ ...category, user_id: userId })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async updateCategory(
    categoryId: string,
    userId: string,
    updates: Partial<Omit<Category, 'id' | 'user_id' | 'created_at'>>
  ): Promise<Category> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('categories')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', categoryId)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async deleteCategory(categoryId: string, userId: string): Promise<void> {
    const supabase = createClient()
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', categoryId)
      .eq('user_id', userId)

    if (error) throw error
  },

  // Words
  async getWords(userId: string): Promise<WordWithCategories[]> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('words')
      .select('*, categories(id, name, color)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as WordWithCategories[]
  },

  async getWordsByCategory(categoryId: string): Promise<Word[]> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('word_categories')
      .select('words(*)')
      .eq('category_id', categoryId)

    if (error) throw error
    return data?.map((wc: any) => wc.words).filter(Boolean) || []
  },

  async getWordById(wordId: string): Promise<Word | null> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('words')
      .select('*')
      .eq('id', wordId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') return null
      throw error
    }
    return data
  },

  async getWordByEnglishWord(userId: string, englishWord: string): Promise<Word | null> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('words')
      .select('*')
      .eq('user_id', userId)
      .eq('english_word', englishWord.toLowerCase())
      .single()

    if (error) {
      if (error.code === 'PGRST116') return null
      throw error
    }
    return data
  },

  async createWord(
    userId: string,
    word: Omit<Word, 'id' | 'user_id' | 'created_at'>
  ): Promise<Word> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('words')
      .insert({ ...word, user_id: userId, english_word: word.english_word.toLowerCase() })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async updateWord(
    wordId: string,
    userId: string,
    updates: Partial<Omit<Word, 'id' | 'user_id' | 'created_at'>>
  ): Promise<Word> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('words')
      .update(updates)
      .eq('id', wordId)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async deleteWord(wordId: string, userId: string): Promise<void> {
    const supabase = createClient()
    const { error } = await supabase.from('words').delete().eq('id', wordId).eq('user_id', userId)

    if (error) throw error
  },

  // Word-Category relationships
  async addWordToCategory(wordId: string, categoryId: string): Promise<WordCategory> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('word_categories')
      .insert({ word_id: wordId, category_id: categoryId })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async removeWordFromCategory(wordId: string, categoryId: string): Promise<void> {
    const supabase = createClient()
    const { error } = await supabase
      .from('word_categories')
      .delete()
      .eq('word_id', wordId)
      .eq('category_id', categoryId)

    if (error) throw error
  },

  // Flashcard Progress
  async getFlashcardProgress(userId: string, wordId: string): Promise<FlashcardProgress | null> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('flashcard_progress')
      .select('*')
      .eq('user_id', userId)
      .eq('word_id', wordId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') return null
      throw error
    }
    return data
  },

  async upsertFlashcardProgress(
    userId: string,
    progress: Omit<FlashcardProgress, 'id' | 'user_id'>
  ): Promise<FlashcardProgress> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('flashcard_progress')
      .upsert({ ...progress, user_id: userId })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async getFlashcardsForReview(userId: string): Promise<Array<Word & FlashcardProgress>> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('flashcard_progress')
      .select('*, words(*)')
      .eq('user_id', userId)
      .lte('next_review', new Date().toISOString())
      .order('next_review', { ascending: true })

    if (error) throw error
    return data?.map((fp: any) => ({ ...fp.words, ...fp })) || []
  },

  // Quiz Sessions
  async createQuizSession(
    userId: string,
    session: Omit<QuizSession, 'id' | 'user_id' | 'completed_at'>
  ): Promise<QuizSession> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('quiz_sessions')
      .insert({ ...session, user_id: userId })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async getQuizSessions(userId: string, limit = 10): Promise<QuizSession[]> {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('quiz_sessions')
      .select('*, categories(name)')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data
  },
}
