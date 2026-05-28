export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          description: string | null
          color: string | null
          user_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          color?: string | null
          user_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          color?: string | null
          user_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      words: {
        Row: {
          id: string
          english_word: string
          english_definition: string | null
          english_example: string | null
          thai_definition: string | null
          thai_example: string | null
          phonetic: string | null
          part_of_speech: string | null
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          english_word: string
          english_definition?: string | null
          english_example?: string | null
          thai_definition?: string | null
          thai_example?: string | null
          phonetic?: string | null
          part_of_speech?: string | null
          user_id: string
          created_at?: string
        }
        Update: {
          id?: string
          english_word?: string
          english_definition?: string | null
          english_example?: string | null
          thai_definition?: string | null
          thai_example?: string | null
          phonetic?: string | null
          part_of_speech?: string | null
          user_id?: string
          created_at?: string
        }
      }
      word_categories: {
        Row: {
          word_id: string
          category_id: string
          added_at: string
        }
        Insert: {
          word_id: string
          category_id: string
          added_at?: string
        }
        Update: {
          word_id?: string
          category_id?: string
          added_at?: string
        }
      }
      flashcard_progress: {
        Row: {
          id: string
          word_id: string
          user_id: string
          status: 'learning' | 'review' | 'mastered'
          next_review: string | null
          ease_factor: number
          interval_days: number
        }
        Insert: {
          id?: string
          word_id: string
          user_id: string
          status?: 'learning' | 'review' | 'mastered'
          next_review?: string | null
          ease_factor?: number
          interval_days?: number
        }
        Update: {
          id?: string
          word_id?: string
          user_id?: string
          status?: 'learning' | 'review' | 'mastered'
          next_review?: string | null
          ease_factor?: number
          interval_days?: number
        }
      }
      quiz_sessions: {
        Row: {
          id: string
          category_id: string | null
          user_id: string
          total_questions: number
          correct_answers: number
          completed_at: string
        }
        Insert: {
          id?: string
          category_id?: string | null
          user_id: string
          total_questions: number
          correct_answers: number
          completed_at?: string
        }
        Update: {
          id?: string
          category_id?: string | null
          user_id?: string
          total_questions?: number
          correct_answers?: number
          completed_at?: string
        }
      }
    }
  }
}

export type Category = Database['public']['Tables']['categories']['Row']
export type Word = Database['public']['Tables']['words']['Row']
export type WordCategory = Database['public']['Tables']['word_categories']['Row']
export type FlashcardProgress = Database['public']['Tables']['flashcard_progress']['Row']
export type QuizSession = Database['public']['Tables']['quiz_sessions']['Row']

export type WordWithCategories = Word & {
  categories: Array<{ id: string; name: string; color: string | null }>
}

export type CategoryWithWordCount = Category & {
  word_count: number
}
