import { useState } from 'react';
import { Image, Settings, X } from 'lucide-react';
import { useEditorStore } from '@/store/useEditorStore';
import type { ImageBlock as ImageBlockType } from '@/types/note';
import { cn } from '@/lib/utils';

interface ImageBlockProps {
  block: ImageBlockType;
  isSelected: boolean;
}

export const ImageBlock = ({ block, isSelected }: ImageBlockProps) => {
  const [showSettings, setShowSettings] = useState(false);
  const { selectBlock, updateImageStyle, updateImageUrl } = useEditorStore();

  const handleClick = () => {
    selectBlock(block.id);
  };

  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateImageStyle(block.id, { width: Number(e.target.value) });
  };

  const handleRadiusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateImageStyle(block.id, { borderRadius: Number(e.target.value) });
  };

  const handleShadowToggle = () => {
    updateImageStyle(block.id, { shadow: !block.style.shadow });
  };

  const getImageStyle = (): React.CSSProperties => {
    const style: React.CSSProperties = {};
    if (block.style.width) {
      style.width = `${block.style.width}%`;
    }
    if (block.style.borderRadius) {
      style.borderRadius = `${block.style.borderRadius}px`;
    }
    if (block.style.shadow) {
      style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
    }
    return style;
  };

  const getWrapperStyle = (): React.CSSProperties => {
    switch (block.style.alignment) {
      case 'center':
        return { textAlign: 'center' };
      case 'right':
        return { textAlign: 'right' };
      case 'left':
      default:
        return { textAlign: 'left' };
    }
  };

  return (
    <div
      className={cn(
        'group relative rounded-xl transition-all duration-200',
        isSelected
          ? 'ring-2 ring-red-500/30 bg-red-50/30'
          : 'hover:bg-gray-50'
      )}
      onClick={handleClick}
    >
      <div className="relative px-4 py-3" style={getWrapperStyle()}>
        {block.url ? (
          <>
            <img
              src={block.url}
              alt={block.alt || '笔记图片'}
              style={getImageStyle()}
              className="inline-block max-w-full object-cover transition-all duration-300"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowSettings(!showSettings);
              }}
              className={cn(
                'absolute top-4 right-4 p-2 rounded-lg bg-white/90 backdrop-blur-sm shadow-md transition-all duration-200',
                'opacity-0 group-hover:opacity-100 hover:bg-white',
                showSettings && 'opacity-100'
              )}
            >
              <Settings size={16} className="text-gray-600" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
            <Image size={48} className="text-gray-300 mb-3" />
            <p className="text-gray-400 text-sm">点击工具栏添加图片</p>
          </div>
        )}

        {showSettings && block.url && (
          <div className="absolute top-12 right-4 bg-white rounded-xl shadow-2xl p-4 w-64 z-10 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-900 text-sm">图片设置</h4>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSettings(false);
                }}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={14} className="text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-500 mb-2">
                  宽度: {block.style.width || 100}%
                </label>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={block.style.width || 100}
                  onChange={handleWidthChange}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-2">
                  圆角: {block.style.borderRadius || 0}px
                </label>
                <input
                  type="range"
                  min="0"
                  max="24"
                  value={block.style.borderRadius || 0}
                  onChange={handleRadiusChange}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">图片阴影</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleShadowToggle();
                  }}
                  className={cn(
                    'w-10 h-5 rounded-full transition-colors duration-200 relative',
                    block.style.shadow ? 'bg-red-500' : 'bg-gray-300'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200',
                      block.style.shadow ? 'translate-x-5' : 'translate-x-0.5'
                    )}
                  />
                </button>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-2">
                  更换图片
                </label>
                <input
                  type="text"
                  defaultValue={block.url}
                  placeholder="输入新的图片 URL"
                  onBlur={(e) => {
                    updateImageUrl(block.id, e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      updateImageUrl(block.id, (e.target as HTMLInputElement).value);
                    }
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
