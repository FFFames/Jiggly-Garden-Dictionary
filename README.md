# 🌱 Jiggly Garden Dictionary

A bilingual English-Thai personal dictionary web application with flashcards and quizzes.

## 📝 About

Jiggly Garden Dictionary is a personal learning tool designed for anyone studying English or Thai. It combines dictionary lookup with active learning features like flashcards and quizzes to help you build and retain vocabulary effectively.

### How It Works

1. **Look up words** - Search for English words and get definitions with Thai translations
2. **Save to categories** - Organize words into custom lists (e.g., "Business Terms", "Daily Conversation")
3. **Study with flashcards** - Review your saved words with spaced repetition-style flashcards
4. **Test yourself** - Take quizzes to reinforce your learning

## Features

- **📖 Bilingual Dictionary** - Look up English words with definitions and examples in both English and Thai
- **📁 Custom Categories** - Organize words into personalized lists
- **🎴 Flashcards** - Study with interactive flashcard decks
- **🎯 Quizzes** - Test your knowledge with multiple choice quizzes

## Tech Stack

- **Framework**: Next.js 14+ with App Router
- **UI Components**: shadcn/ui
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Icons**: Lucide React

## Setup Instructions

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd dict
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to your project settings → API
3. Copy your project URL and anon key

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 5. Set up the database schema

1. Go to your Supabase project → SQL Editor
2. Copy the contents of `supabase/schema.sql`
3. Run the SQL to create the tables and RLS policies

### 6. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Database Schema

The app uses the following tables:

- `categories` - Custom word lists
- `words` - Saved words with definitions
- `word_categories` - Many-to-many relationship
- `flashcard_progress` - Track learning progress
- `quiz_sessions` - Quiz history

## API References

- [Dictionary API.dev](https://dictionaryapi.dev/) - English dictionary
- [Longdo Dictionary](https://dict.longdo.com/page/api) - Thai-English dictionary
- [Supabase Docs](https://supabase.com/docs) - Backend/auth/database

## 🎯 Roadmap

- [ ] Add spaced repetition algorithm for flashcards
- [ ] Voice pronunciation for English and Thai words
- [ ] Offline mode with Progressive Web App (PWA)
- [ ] Export/import word lists
- [ ] Dark mode support

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👤 Author

Created by [@FFFames](https://github.com/FFFames)

---

Made with ❤️ for language learners
