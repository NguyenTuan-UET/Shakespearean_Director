# 🎭 Shakespearean Director

A modern AI-powered theatrical script generator that transforms your ideas into Elizabethan-style plays using Google's Gemini AI.


## ✨ Features

- 📝 Interactive dialogue editor
- 🎭 Character personality & emotion management
- 🤖 AI-powered Shakespearean script generation
- 📚 History tracking of generated scripts
- 🎨 Beautiful parchment-themed UI
- ⚡ Real-time preview

## 🏗️ Project Structure

```
Shakespearean/
├── components/              # React components
│   ├── CharacterSelect.tsx  # Character dropdown selector
│   ├── CharacterManager.tsx # Character list management
│   ├── DialogueInputPanel.tsx # Dialogue editor (left panel)
│   ├── ContextPanel.tsx     # Scene context editor (right panel)
│   ├── ScriptOutput.tsx     # Script display (center)
│   ├── HistoryDrawer.tsx    # History sidebar
│   └── index.ts            # Component exports
├── hooks/                   # Custom React hooks
│   ├── useDialogues.ts     # Dialogue state management
│   ├── useDirectorContext.ts # Context state management
│   ├── useHistory.ts       # History state management
│   └── index.ts            # Hook exports
├── services/               # Business logic
│   └── geminiService.ts    # Gemini API integration
├── utils/                  # Utility functions
│   └── helpers.ts          # Helper functions
├── types.ts               # TypeScript definitions
├── constants.ts           # App constants
└── App.tsx                # Main application component
```

## 🚀 Run Locally

**Prerequisites:** Node.js 16+

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

## 🛠️ Tech Stack

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **AI:** Google Gemini 2.5 Flash
- **Styling:** Tailwind CSS
- **State Management:** Custom React Hooks

## 📚 Documentation

- **[REFACTORING_SUMMARY.md](./REFACTORING_SUMMARY.md)** - Overview of code refactoring
- **[REFACTOR_GUIDE.md](./REFACTOR_GUIDE.md)** - Detailed architecture guide

## 🧩 Component Architecture

### Custom Hooks

- `useDialogues()` - Manages dialogue lines state and operations
- `useDirectorContext()` - Manages scene context and characters
- `useHistory()` - Manages script generation history

### Key Components

- `DialogueInputPanel` - Left panel for entering character dialogues
- `ScriptOutput` - Center panel displaying generated script
- `ContextPanel` - Right panel for scene setup and character management
- `HistoryDrawer` - Collapsible sidebar for viewing past generations

## 🤝 Contributing

This project uses a modular architecture. When adding features:

1. Create new components in `components/`
2. Add custom hooks in `hooks/` for complex logic
3. Update types in `types.ts`
4. Export components/hooks in respective `index.ts` files

## 📄 License

This project is part of Devtamin.
