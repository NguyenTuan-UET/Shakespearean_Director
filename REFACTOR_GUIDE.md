# Cấu trúc code sau refactoring

## 📁 Cấu trúc thư mục

```
Shakespearean/
├── components/              # Các React components
│   ├── index.ts            # Export tập trung
│   ├── CharacterSelect.tsx # Dropdown chọn nhân vật
│   ├── CharacterManager.tsx # Quản lý danh sách nhân vật
│   ├── DialogueInputPanel.tsx # Panel nhập dialogue (left column)
│   ├── ContextPanel.tsx    # Panel context (right column)
│   ├── ScriptOutput.tsx    # Hiển thị script (center column)
│   ├── HistoryDrawer.tsx   # Drawer lịch sử
│   ├── QuillIcon.tsx       # Icon bút lông
│   └── HistoryIcon.tsx     # Icon lịch sử
│
├── hooks/                  # Custom React hooks
│   ├── index.ts           # Export tập trung
│   ├── useDialogues.ts    # Hook quản lý dialogues
│   ├── useDirectorContext.ts # Hook quản lý context
│   └── useHistory.ts      # Hook quản lý history
│
├── services/              # Business logic services
│   └── geminiService.ts   # Service gọi Gemini API
│
├── types.ts              # TypeScript type definitions
├── constants.ts          # Constants và initial data
├── App.tsx               # Main component (orchestration)
└── index.tsx             # Entry point

```

## 🧩 Kiến trúc component

### 1. **App.tsx** (Main Orchestrator)
- Vai trò: Component chính, điều phối logic giữa các component con
- Chỉ chứa: State management, event handlers, và composition
- Không chứa: UI logic phức tạp

### 2. **Components Layer**

#### **DialogueInputPanel** (Left Column)
- Quản lý danh sách dialogue lines
- Sử dụng `DialogueLineItem` để render từng dòng
- Props: dialogues, characters, event handlers

#### **ScriptOutput** (Center Column)
- Hiển thị kết quả script
- Chứa nút Generate với loading state
- Props: scriptOutput, isLoading, onGenerate

#### **ContextPanel** (Right Column)
- Quản lý scene context
- Sử dụng `CharacterManager` để quản lý nhân vật
- Props: context, event handlers

#### **HistoryDrawer** (Overlay)
- Hiển thị lịch sử các script đã tạo
- Props: isOpen, history, onClose, onLoadFromHistory

#### **Reusable Components**
- `CharacterSelect`: Dropdown chọn nhân vật
- `CharacterCard`: Card hiển thị thông tin nhân vật
- `CharacterManager`: Quản lý danh sách nhân vật

### 3. **Hooks Layer**

#### **useDialogues**
```typescript
{
  dialogues: DialogueLine[],
  handleDialogueChange: (id, field, value) => void,
  addDialogueLine: (defaultCharacter) => void,
  removeDialogueLine: (id) => void
}
```

#### **useDirectorContext**
```typescript
{
  context: DirectorContext,
  handleContextChange: (field, value) => void,
  handleCharacterChange: (id, field, value, onNameChange?) => void,
  addCharacter: () => void,
  removeCharacter: (id) => void
}
```

#### **useHistory**
```typescript
{
  history: GeneratedScript[],
  addToHistory: (title, content, preview) => void,
  clearHistory: () => void
}
```

### 4. **Services Layer**

#### **geminiService.ts**
- Xử lý logic gọi Gemini API
- Format prompt
- Handle errors

## 🎯 Lợi ích của cấu trúc mới

### 1. **Separation of Concerns**
- Logic state riêng biệt trong hooks
- UI components tập trung vào presentation
- Business logic trong services

### 2. **Reusability**
- Components có thể tái sử dụng
- Hooks có thể dùng cho nhiều components
- Types được share toàn project

### 3. **Maintainability**
- Dễ tìm và sửa lỗi
- Mỗi file có trách nhiệm rõ ràng
- Code ngắn gọn, dễ đọc

### 4. **Scalability**
- Dễ thêm features mới
- Dễ test từng phần riêng biệt
- Dễ mở rộng với nhiều developers

### 5. **Type Safety**
- TypeScript types tập trung
- Interface rõ ràng giữa components
- Giảm bugs runtime

## 🔧 Cách sử dụng

### Thêm feature mới
1. Tạo component mới trong `components/`
2. Tạo hook nếu cần logic phức tạp trong `hooks/`
3. Export trong file `index.ts` tương ứng
4. Sử dụng trong `App.tsx`

### Debug
1. Kiểm tra component riêng lẻ
2. Kiểm tra hook state
3. Kiểm tra service calls
4. Kiểm tra data flow trong App.tsx

### Testing
- Unit test cho hooks
- Component test cho UI
- Integration test cho services
- E2E test cho flow

## 📝 Best Practices được áp dụng

1. ✅ Single Responsibility Principle
2. ✅ DRY (Don't Repeat Yourself)
3. ✅ Custom Hooks for logic reuse
4. ✅ Props drilling avoidance
5. ✅ Type-safe interfaces
6. ✅ Consistent naming conventions
7. ✅ Component composition over inheritance
8. ✅ Controlled components pattern
