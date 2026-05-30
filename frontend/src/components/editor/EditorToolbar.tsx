import { useState } from 'react';
import {
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Plus,
  Image,
  ChevronUp,
  ChevronDown,
  Trash2,
  Type,
  Sparkles,
  X,
} from 'lucide-react';
import { useEditorStore, useSelectedBlock } from '@/store/useEditorStore';
import type { Alignment, FontWeight, FontStyle } from '@/types/note';
import type { BeautifyOptions } from '@/utils/textBeautifier';
import { DEFAULT_BEAUTIFY_OPTIONS } from '@/utils/textBeautifier';
import { cn } from '@/lib/utils';

export const EditorToolbar = () => {
  const selectedBlock = useSelectedBlock();
  const {
    addParagraphBlock,
    addImageBlock,
    updateParagraphStyle,
    updateImageStyle,
    deleteBlock,
    moveBlock,
    selectedBlockId,
    beautifyBlock,
    beautifyAllBlocks,
  } = useEditorStore();

  const [showImageDialog, setShowImageDialog] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [showBeautifyDialog, setShowBeautifyDialog] = useState(false);
  const [beautifyOptions, setBeautifyOptions] = useState<BeautifyOptions>({
    ...DEFAULT_BEAUTIFY_OPTIONS,
  });

  const isParagraphSelected = selectedBlock?.type === 'paragraph';
  const isImageSelected = selectedBlock?.type === 'image';

  const handleToggleBold = () => {
    if (!selectedBlockId || !isParagraphSelected) return;
    const currentWeight =
      (selectedBlock as { style: { fontWeight?: FontWeight } }).style
        .fontWeight || 'normal';
    updateParagraphStyle(selectedBlockId, {
      fontWeight: currentWeight === 'bold' ? 'normal' : 'bold',
    });
  };

  const handleToggleItalic = () => {
    if (!selectedBlockId || !isParagraphSelected) return;
    const currentStyle =
      (selectedBlock as { style: { fontStyle?: FontStyle } }).style
        .fontStyle || 'normal';
    updateParagraphStyle(selectedBlockId, {
      fontStyle: currentStyle === 'italic' ? 'normal' : 'italic',
    });
  };

  const handleSetAlignment = (alignment: Alignment) => {
    if (!selectedBlockId) return;
    if (isParagraphSelected) {
      updateParagraphStyle(selectedBlockId, { alignment });
    } else if (isImageSelected) {
      updateImageStyle(selectedBlockId, { alignment });
    }
  };

  const handleAddParagraph = () => {
    addParagraphBlock(selectedBlockId || undefined);
  };

  const handleAddImage = () => {
    setShowImageDialog(true);
  };

  const handleConfirmImage = () => {
    if (imageUrl.trim()) {
      addImageBlock(imageUrl.trim(), selectedBlockId || undefined);
      setImageUrl('');
      setShowImageDialog(false);
    }
  };

  const handleDelete = () => {
    if (selectedBlockId) {
      deleteBlock(selectedBlockId);
    }
  };

  const handleMoveUp = () => {
    if (selectedBlockId) {
      moveBlock(selectedBlockId, 'up');
    }
  };

  const handleMoveDown = () => {
    if (selectedBlockId) {
      moveBlock(selectedBlockId, 'down');
    }
  };

  const handleBeautifySelected = () => {
    if (selectedBlockId) {
      beautifyBlock(selectedBlockId, beautifyOptions);
    }
    setShowBeautifyDialog(false);
  };

  const handleBeautifyAll = () => {
    beautifyAllBlocks(beautifyOptions);
    setShowBeautifyDialog(false);
  };

  const currentAlignment = selectedBlock?.style?.alignment || 'left';

  return (
    <div className="w-full bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-1 pr-3 border-r border-gray-200">
              <button
                onClick={handleAddParagraph}
                className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 text-gray-600 hover:text-gray-900"
                title="添加段落"
              >
                <Plus size={18} />
              </button>
              <button
                onClick={handleAddImage}
                className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 text-gray-600 hover:text-gray-900"
                title="添加图片"
              >
                <Image size={18} />
              </button>
              <button
                onClick={() => setShowBeautifyDialog(true)}
                className="p-2 rounded-lg hover:bg-amber-50 transition-all duration-200 text-amber-500 hover:text-amber-600"
                title="智能排版"
              >
                <Sparkles size={18} />
              </button>
            </div>

            {isParagraphSelected && (
              <div className="flex items-center gap-1 px-3 border-r border-gray-200">
                <button
                  onClick={handleToggleBold}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    (selectedBlock as { style: { fontWeight?: FontWeight } })
                      .style.fontWeight === 'bold'
                      ? 'bg-red-50 text-red-500'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                  title="加粗"
                >
                  <Bold size={18} />
                </button>
                <button
                  onClick={handleToggleItalic}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    (selectedBlock as { style: { fontStyle?: FontStyle } })
                      .style.fontStyle === 'italic'
                      ? 'bg-red-50 text-red-500'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                  title="斜体"
                >
                  <Italic size={18} />
                </button>
              </div>
            )}

            {selectedBlock && (
              <div className="flex items-center gap-1 px-3 border-r border-gray-200">
                <button
                  onClick={() => handleSetAlignment('left')}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    currentAlignment === 'left'
                      ? 'bg-red-50 text-red-500'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                  title="左对齐"
                >
                  <AlignLeft size={18} />
                </button>
                <button
                  onClick={() => handleSetAlignment('center')}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    currentAlignment === 'center'
                      ? 'bg-red-50 text-red-500'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                  title="居中对齐"
                >
                  <AlignCenter size={18} />
                </button>
                <button
                  onClick={() => handleSetAlignment('right')}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    currentAlignment === 'right'
                      ? 'bg-red-50 text-red-500'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                  title="右对齐"
                >
                  <AlignRight size={18} />
                </button>
              </div>
            )}

            {selectedBlock && (
              <div className="flex items-center gap-1 pl-3">
                <button
                  onClick={handleMoveUp}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 text-gray-600 hover:text-gray-900"
                  title="上移"
                >
                  <ChevronUp size={18} />
                </button>
                <button
                  onClick={handleMoveDown}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 text-gray-600 hover:text-gray-900"
                  title="下移"
                >
                  <ChevronDown size={18} />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-2 rounded-lg hover:bg-red-50 transition-all duration-200 text-gray-600 hover:text-red-500"
                  title="删除"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Type size={14} />
            <span>
              {isParagraphSelected
                ? '段落编辑模式'
                : isImageSelected
                  ? '图片编辑模式'
                  : '请选择内容块进行编辑'}
            </span>
          </div>
        </div>
      </div>

      {showImageDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              添加图片
            </h3>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="请输入图片 URL"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500 transition-all mb-4"
              onKeyDown={(e) =>
                e.key === 'Enter' && handleConfirmImage()
              }
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowImageDialog(false);
                  setImageUrl('');
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleConfirmImage}
                className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 text-white hover:from-red-600 hover:to-rose-600 transition-all shadow-lg shadow-red-500/25"
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}

      {showBeautifyDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-[440px] shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Sparkles size={20} className="text-amber-500" />
                <h3 className="text-lg font-semibold text-gray-900">
                  智能排版
                </h3>
              </div>
              <button
                onClick={() => setShowBeautifyDialog(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X size={16} className="text-gray-400" />
              </button>
            </div>

            <p className="text-sm text-gray-500 mb-5 leading-relaxed">
              自动检测密密麻麻的长段落，在合适的位置断句换行，拆分为多个短段落，并在段落间添加装饰表情，让整篇笔记更清爽易读 ✨
            </p>

            <div className="space-y-5 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">自动断句换行</p>
                  <p className="text-xs text-gray-400 mt-0.5">在句号、问号、感叹号等处拆分段落</p>
                </div>
                <button
                  onClick={() =>
                    setBeautifyOptions((prev) => ({
                      ...prev,
                      splitLongText: !prev.splitLongText,
                    }))
                  }
                  className={cn(
                    'w-10 h-5 rounded-full transition-colors duration-200 relative',
                    beautifyOptions.splitLongText ? 'bg-amber-500' : 'bg-gray-300'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200',
                      beautifyOptions.splitLongText ? 'translate-x-5' : 'translate-x-0.5'
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">添加装饰表情</p>
                  <p className="text-xs text-gray-400 mt-0.5">在段落之间插入可爱的表情符号</p>
                </div>
                <button
                  onClick={() =>
                    setBeautifyOptions((prev) => ({
                      ...prev,
                      addEmoji: !prev.addEmoji,
                    }))
                  }
                  className={cn(
                    'w-10 h-5 rounded-full transition-colors duration-200 relative',
                    beautifyOptions.addEmoji ? 'bg-amber-500' : 'bg-gray-300'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200',
                      beautifyOptions.addEmoji ? 'translate-x-5' : 'translate-x-0.5'
                    )}
                  />
                </button>
              </div>

              {beautifyOptions.addEmoji && (
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-2">表情频率</p>
                  <div className="flex gap-2">
                    {(
                      [
                        { value: 'low', label: '少量', desc: '每 4 段' },
                        { value: 'medium', label: '适中', desc: '每 2 段' },
                        { value: 'high', label: '丰富', desc: '每 1 段' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() =>
                          setBeautifyOptions((prev) => ({
                            ...prev,
                            emojiFrequency: opt.value,
                          }))
                        }
                        className={cn(
                          'flex-1 py-2 px-3 rounded-xl border text-center transition-all',
                          beautifyOptions.emojiFrequency === opt.value
                            ? 'border-amber-500 bg-amber-50 text-amber-700'
                            : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                        )}
                      >
                        <p className="text-sm font-medium">{opt.label}</p>
                        <p className="text-xs mt-0.5 opacity-60">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleBeautifySelected}
                disabled={!selectedBlockId || !isParagraphSelected}
                className="flex-1 px-4 py-2.5 rounded-xl border border-amber-300 text-amber-700 hover:bg-amber-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                排版选中段落
              </button>
              <button
                onClick={handleBeautifyAll}
                className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-500/25"
              >
                全文一键排版
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
