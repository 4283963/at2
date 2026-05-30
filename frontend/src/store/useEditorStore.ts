import { create } from 'zustand';
import type {
  NoteData,
  NoteBlock,
  ParagraphBlock,
  ImageBlock,
  ParagraphStyle,
  ImageStyle,
  Alignment,
} from '@/types/note';
import {
  isLongTextWithoutBreaks,
  createBeautifiedBlocks,
  type BeautifyOptions,
  DEFAULT_BEAUTIFY_OPTIONS,
} from '@/utils/textBeautifier';

interface EditorState {
  noteData: NoteData;
  selectedBlockId: string | null;
  setTitle: (title: string) => void;
  addParagraphBlock: (afterBlockId?: string) => void;
  addImageBlock: (url: string, afterBlockId?: string) => void;
  updateBlockContent: (blockId: string, content: string) => void;
  updateParagraphStyle: (
    blockId: string,
    style: Partial<ParagraphStyle>
  ) => void;
  updateImageStyle: (blockId: string, style: Partial<ImageStyle>) => void;
  updateImageUrl: (blockId: string, url: string) => void;
  deleteBlock: (blockId: string) => void;
  moveBlock: (blockId: string, direction: 'up' | 'down') => void;
  selectBlock: (blockId: string | null) => void;
  resetEditor: () => void;
  beautifyBlock: (blockId: string, options?: BeautifyOptions) => void;
  beautifyAllBlocks: (options?: BeautifyOptions) => void;
}

const generateId = (): string => {
  return `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

const createDefaultParagraphBlock = (order: number): ParagraphBlock => ({
  id: generateId(),
  type: 'paragraph',
  order,
  content: '',
  style: {
    fontWeight: 'normal',
    fontStyle: 'normal',
    fontSize: 16,
    alignment: 'left',
    lineHeight: 1.75,
    letterSpacing: 0,
    color: '#333333',
  },
});

const createImageBlock = (
  url: string,
  order: number
): ImageBlock => ({
  id: generateId(),
  type: 'image',
  order,
  url,
  alt: '',
  style: {
    alignment: 'center',
    width: 100,
    borderRadius: 8,
    shadow: true,
  },
});

const initialNoteData: NoteData = {
  title: '',
  blocks: [createDefaultParagraphBlock(0)],
};

export const useEditorStore = create<EditorState>((set, get) => ({
  noteData: initialNoteData,
  selectedBlockId: null,

  setTitle: (title: string) =>
    set((state) => ({
      noteData: {
        ...state.noteData,
        title,
      },
    })),

  addParagraphBlock: (afterBlockId?: string) =>
    set((state) => {
      const blocks = [...state.noteData.blocks];
      let newOrder = blocks.length;

      if (afterBlockId) {
        const index = blocks.findIndex((b) => b.id === afterBlockId);
        if (index !== -1) {
          newOrder = blocks[index].order + 1;
          for (let i = index + 1; i < blocks.length; i++) {
            blocks[i] = { ...blocks[i], order: blocks[i].order + 1 };
          }
        }
      }

      const newBlock = createDefaultParagraphBlock(newOrder);
      blocks.push(newBlock);

      return {
        noteData: {
          ...state.noteData,
          blocks: blocks.sort((a, b) => a.order - b.order),
        },
        selectedBlockId: newBlock.id,
      };
    }),

  addImageBlock: (url: string, afterBlockId?: string) =>
    set((state) => {
      const blocks = [...state.noteData.blocks];
      let newOrder = blocks.length;

      if (afterBlockId) {
        const index = blocks.findIndex((b) => b.id === afterBlockId);
        if (index !== -1) {
          newOrder = blocks[index].order + 1;
          for (let i = index + 1; i < blocks.length; i++) {
            blocks[i] = { ...blocks[i], order: blocks[i].order + 1 };
          }
        }
      }

      const newBlock = createImageBlock(url, newOrder);
      blocks.push(newBlock);

      return {
        noteData: {
          ...state.noteData,
          blocks: blocks.sort((a, b) => a.order - b.order),
        },
        selectedBlockId: newBlock.id,
      };
    }),

  updateBlockContent: (blockId: string, content: string) =>
    set((state) => ({
      noteData: {
        ...state.noteData,
        blocks: state.noteData.blocks.map((block) =>
          block.id === blockId && block.type === 'paragraph'
            ? { ...block, content }
            : block
        ),
      },
    })),

  updateParagraphStyle: (
    blockId: string,
    style: Partial<ParagraphStyle>
  ) =>
    set((state) => ({
      noteData: {
        ...state.noteData,
        blocks: state.noteData.blocks.map((block) =>
          block.id === blockId && block.type === 'paragraph'
            ? {
                ...block,
                style: { ...block.style, ...style },
              }
            : block
        ),
      },
    })),

  updateImageStyle: (blockId: string, style: Partial<ImageStyle>) =>
    set((state) => ({
      noteData: {
        ...state.noteData,
        blocks: state.noteData.blocks.map((block) =>
          block.id === blockId && block.type === 'image'
            ? {
                ...block,
                style: { ...block.style, ...style },
              }
            : block
        ),
      },
    })),

  updateImageUrl: (blockId: string, url: string) =>
    set((state) => ({
      noteData: {
        ...state.noteData,
        blocks: state.noteData.blocks.map((block) =>
          block.id === blockId && block.type === 'image'
            ? { ...block, url }
            : block
        ),
      },
    })),

  deleteBlock: (blockId: string) =>
    set((state) => {
      const blocks = state.noteData.blocks.filter((b) => b.id !== blockId);
      const reorderedBlocks = blocks.map((block, index) => ({
        ...block,
        order: index,
      }));

      if (reorderedBlocks.length === 0) {
        reorderedBlocks.push(createDefaultParagraphBlock(0));
      }

      return {
        noteData: {
          ...state.noteData,
          blocks: reorderedBlocks,
        },
        selectedBlockId:
          state.selectedBlockId === blockId
            ? null
            : state.selectedBlockId,
      };
    }),

  moveBlock: (blockId: string, direction: 'up' | 'down') =>
    set((state) => {
      const blocks = [...state.noteData.blocks].sort(
        (a, b) => a.order - b.order
      );
      const index = blocks.findIndex((b) => b.id === blockId);

      if (index === -1) return state;
      if (direction === 'up' && index === 0) return state;
      if (direction === 'down' && index === blocks.length - 1) return state;

      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      const tempOrder = blocks[index].order;
      blocks[index] = { ...blocks[index], order: blocks[swapIndex].order };
      blocks[swapIndex] = { ...blocks[swapIndex], order: tempOrder };

      return {
        noteData: {
          ...state.noteData,
          blocks: blocks.sort((a, b) => a.order - b.order),
        },
      };
    }),

  selectBlock: (blockId: string | null) =>
    set({ selectedBlockId: blockId }),

  resetEditor: () =>
    set({
      noteData: initialNoteData,
      selectedBlockId: null,
    }),

  beautifyBlock: (blockId: string, options: BeautifyOptions = DEFAULT_BEAUTIFY_OPTIONS) =>
    set((state) => {
      const blocks = [...state.noteData.blocks].sort((a, b) => a.order - b.order);
      const targetIndex = blocks.findIndex((b) => b.id === blockId);

      if (targetIndex === -1) return state;
      const targetBlock = blocks[targetIndex];
      if (targetBlock.type !== 'paragraph' || !targetBlock.content.trim()) return state;

      const content = (targetBlock as ParagraphBlock).content;
      if (!isLongTextWithoutBreaks(content)) return state;

      const beautified = createBeautifiedBlocks(content, (targetBlock as ParagraphBlock).style, options);
      if (beautified.length <= 1) return state;

      const newBlocks: NoteBlock[] = [];
      for (let i = 0; i < targetIndex; i++) {
        newBlocks.push(blocks[i]);
      }

      for (const item of beautified) {
        newBlocks.push({
          id: generateId(),
          type: 'paragraph',
          order: 0,
          content: item.text,
          style: item.style as ParagraphStyle,
        } as ParagraphBlock);
      }

      for (let i = targetIndex + 1; i < blocks.length; i++) {
        newBlocks.push(blocks[i]);
      }

      const reordered = newBlocks.map((block, index) => ({
        ...block,
        order: index,
      }));

      return {
        noteData: {
          ...state.noteData,
          blocks: reordered,
        },
      };
    }),

  beautifyAllBlocks: (options: BeautifyOptions = DEFAULT_BEAUTIFY_OPTIONS) =>
    set((state) => {
      const blocks = [...state.noteData.blocks].sort((a, b) => a.order - b.order);

      const hasLongText = blocks.some(
        (b) => b.type === 'paragraph' && isLongTextWithoutBreaks((b as ParagraphBlock).content)
      );
      if (!hasLongText) return state;

      const newBlocks: NoteBlock[] = [];

      for (const block of blocks) {
        if (block.type === 'paragraph') {
          const pBlock = block as ParagraphBlock;
          if (isLongTextWithoutBreaks(pBlock.content)) {
            const beautified = createBeautifiedBlocks(pBlock.content, pBlock.style, options);
            for (const item of beautified) {
              newBlocks.push({
                id: generateId(),
                type: 'paragraph',
                order: 0,
                content: item.text,
                style: item.style as ParagraphStyle,
              } as ParagraphBlock);
            }
          } else {
            newBlocks.push(block);
          }
        } else {
          newBlocks.push(block);
        }
      }

      const reordered = newBlocks.map((block, index) => ({
        ...block,
        order: index,
      }));

      return {
        noteData: {
          ...state.noteData,
          blocks: reordered,
        },
      };
    }),
}));

export const useSelectedBlock = (): NoteBlock | null => {
  const { noteData, selectedBlockId } = useEditorStore();
  return (
    noteData.blocks.find((b) => b.id === selectedBlockId) || null
  );
};

export const useCurrentAlignment = (): Alignment => {
  const block = useSelectedBlock();
  if (block && 'style' in block && block.style.alignment) {
    return block.style.alignment;
  }
  return 'left';
};
