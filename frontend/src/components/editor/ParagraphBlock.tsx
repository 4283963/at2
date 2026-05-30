import { useEffect, useRef } from 'react';
import { useEditorStore } from '@/store/useEditorStore';
import type { ParagraphBlock as ParagraphBlockType } from '@/types/note';
import { cn } from '@/lib/utils';

interface ParagraphBlockProps {
  block: ParagraphBlockType;
  isSelected: boolean;
}

export const ParagraphBlock = ({
  block,
  isSelected,
}: ParagraphBlockProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { updateBlockContent, selectBlock } = useEditorStore();

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [block.content]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateBlockContent(block.id, e.target.value);
  };

  const handleFocus = () => {
    selectBlock(block.id);
  };

  const getTextStyle = (): React.CSSProperties => {
    const style: React.CSSProperties = {};
    if (block.style.fontWeight === 'bold') {
      style.fontWeight = 700;
    }
    if (block.style.fontStyle === 'italic') {
      style.fontStyle = 'italic';
    }
    if (block.style.fontSize) {
      style.fontSize = `${block.style.fontSize}px`;
    }
    if (block.style.lineHeight) {
      style.lineHeight = block.style.lineHeight;
    }
    if (block.style.letterSpacing) {
      style.letterSpacing = `${block.style.letterSpacing}px`;
    }
    if (block.style.color) {
      style.color = block.style.color;
    }
    switch (block.style.alignment) {
      case 'center':
        style.textAlign = 'center';
        break;
      case 'right':
        style.textAlign = 'right';
        break;
      case 'left':
      default:
        style.textAlign = 'left';
    }
    return style;
  };

  return (
    <div
      className={cn(
        'group relative rounded-xl transition-all duration-200',
        isSelected
          ? 'ring-2 ring-red-500/30 bg-red-50/30'
          : 'hover:bg-gray-50'
      )}
    >
      <textarea
        ref={textareaRef}
        value={block.content}
        onChange={handleChange}
        onFocus={handleFocus}
        placeholder="在这里输入内容..."
        style={getTextStyle()}
        className="w-full px-4 py-3 bg-transparent border-none outline-none resize-none placeholder:text-gray-300"
      />
      {!block.content && (
        <div className="absolute left-4 top-3 text-gray-300 pointer-events-none text-base">
          在这里输入内容...
        </div>
      )}
    </div>
  );
};
