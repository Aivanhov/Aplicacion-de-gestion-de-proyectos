# Kanban Board - Vibe Coding Project Manager

A beautiful, interactive Kanban board application built with Next.js, TypeScript, and Tailwind CSS. Perfect for managing your coding projects with AI-powered prompt generation.

## Features

- **Drag & Drop**: Smooth, animated card dragging between columns
- **Customizable Columns**: Start with TODO, In Progress, and Completed, then add more as needed
- **Card Management**: Add, edit, and delete cards with titles and notes
- **AI Integration**: Generate detailed coding prompts from task titles using OpenAI
- **Local Storage**: All data is persisted locally in your browser
- **Beautiful UI**: Modern, clean design with smooth animations
- **Responsive**: Works on desktop and tablet devices

## Getting Started

### Prerequisites

- Node.js 18+ installed
- An OpenAI API key (for AI prompt generation feature)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file in the root directory:
```bash
cp .env.local.example .env.local
```

3. Add your OpenAI API key to `.env.local`:
```
OPENAI_API_KEY=your_openai_api_key_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## How to Use

### Managing Columns

- Click "Add Column" to create new columns
- Delete columns by clicking the X icon (requires at least 2 columns)
- Columns persist across sessions

### Managing Cards

- Click "Add Card" in any column to create a new task
- Drag cards between columns to update their status
- Click the edit icon to modify card title and notes
- Click the trash icon to delete a card

### AI Prompt Generation

1. Click the sparkle icon (✨) on any card
2. The AI will generate a detailed, actionable prompt based on the card title
3. Copy the prompt to your clipboard
4. Use it with Claude Code or other AI coding assistants

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS v3** - Utility-first styling
- **dnd-kit** - Drag and drop functionality
- **Framer Motion** - Smooth animations
- **OpenAI API** - AI prompt generation
- **Local Storage** - Data persistence

## Project Structure

```
kanban-app/
├── app/
│   ├── api/
│   │   └── generate-prompt/
│   │       └── route.ts          # OpenAI API integration
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── components/
│   ├── KanbanBoard.tsx           # Main board component
│   ├── KanbanColumn.tsx          # Column component
│   └── KanbanCard.tsx            # Card component
├── lib/
│   └── storage.ts                # Local storage utilities
├── types/
│   └── kanban.ts                 # TypeScript types
└── package.json
```

## Customization

### Adding New Features

The codebase is modular and easy to extend. Some ideas:

- Add card priorities or tags
- Implement card due dates
- Add card assignees
- Export/import board data
- Add keyboard shortcuts
- Implement card search/filter

### Styling

All styles use Tailwind CSS. Customize colors and themes in `tailwind.config.ts`.

## License

MIT

## Contributing

Pull requests are welcome! For major changes, please open an issue first.
