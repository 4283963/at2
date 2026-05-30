import { GripVertical } from 'lucide-react';
import { useEditorStore } from '@/store/useEditorStore';
import { ParagraphBlock } from './ParagraphBlock';
import { ImageBlock } from './ImageBlock';
import type { NoteBlock } from '@/types/note';
import { cn } from '@/lib/utils';

interface ContentBlockProps {
  block: NoteBlock;
  index: number;
}

export const ContentBlock = ({ block, index }: ContentBlockProps) => {
  const { selectedBlockId, selectBlock } = useEditorStore();
  const isSelected = selectedBlockId === block.id;

  return (
    <div className="group relative flex items-start gap-2 py-1">
      <div
        className={cn(
          'flex items-center gap-1 pt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-grab active:cursor-grabbing',
          isSelected && 'opacity-100'
        )}
        onMouseDown={() => selectBlock(block.id)}
      >
        <div className="flex items-center justify-center w-6 h-6 rounded hover:bg-gray-100">
          <GripVertical size={14} className="text-gray-300" />
        </div>
        <span className="text-xs text-gray-300 font-mono">{index + 1}</span>
      </div>

      <div className="flex-1 min-w-0">
        {block.type === 'paragraph' && (
          <ParagraphBlock block={block} isSelected={isSelected} />
        )}
        {block.type === 'image' && (
          <ImageBlock block={block} isSelected={isSelected} />
        )}
      </div>
    </div>
  );
};
