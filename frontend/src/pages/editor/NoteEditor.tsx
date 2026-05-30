import { useState } from 'react';
import { ArrowLeft, Send, Eye, Code, X } from 'lucide-react';
import { EditorToolbar } from '@/components/editor/EditorToolbar';
import { ContentBlock } from '@/components/editor/ContentBlock';
import { useEditorStore } from '@/store/useEditorStore';
import {
  convertNoteDataToJsonTree,
  convertJsonTreeToHtml,
} from '@/utils/jsonTreeConverter';
import { publishNote } from '@/utils/api';
import type { NotePublishResponse } from '@/types/note';

export default function NoteEditor() {
  const { noteData, setTitle, resetEditor } = useEditorStore();
  const [isPublishing, setIsPublishing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewMode, setPreviewMode] = useState<'html' | 'json'>('html');
  const [publishResult, setPublishResult] =
    useState<NotePublishResponse | null>(null);

  const sortedBlocks = [...noteData.blocks].sort(
    (a, b) => a.order - b.order
  );

  const handlePublish = async () => {
    if (!noteData.title.trim()) {
      alert('请输入笔记标题');
      return;
    }

    const hasContent = sortedBlocks.some(
      (block) =>
        (block.type === 'paragraph' && block.content.trim()) ||
        (block.type === 'image' && block.url)
    );

    if (!hasContent) {
      alert('请添加至少一个内容块');
      return;
    }

    setIsPublishing(true);
    try {
      const jsonTree = convertNoteDataToJsonTree(noteData);
      const result = await publishNote({
        title: noteData.title,
        jsonTree,
        rawContent: noteData,
      });
      setPublishResult(result);
      if (result.success) {
        setTimeout(() => {
          setPublishResult(null);
          resetEditor();
        }, 3000);
      }
    } catch (error) {
      console.error('Publish failed:', error);
    } finally {
      setIsPublishing(false);
    }
  };

  const handlePreview = () => {
    setShowPreview(true);
  };

  const renderPreview = () => {
    if (previewMode === 'html') {
      const jsonTree = convertNoteDataToJsonTree(noteData);
      const html = convertJsonTreeToHtml(jsonTree);
      return (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">{noteData.title || '未命名笔记'}</h2>
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      );
    } else {
      const jsonTree = convertNoteDataToJsonTree(noteData);
      return (
        <pre className="bg-gray-900 text-green-400 p-4 rounded-xl overflow-auto text-sm font-mono">
          {JSON.stringify(jsonTree, null, 2)}
        </pre>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-orange-50">
      <EditorToolbar />

      <div className="sticky top-[57px] z-40 bg-white/70 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <ArrowLeft size={20} className="text-gray-600" />
            </button>
            <input
              type="text"
              value={noteData.title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="请输入笔记标题..."
              className="text-xl font-semibold text-gray-900 bg-transparent border-none outline-none placeholder:text-gray-300 w-96"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePreview}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all"
            >
              <Eye size={16} />
              <span className="text-sm">预览</span>
            </button>
            <button
              onClick={handlePublish}
              disabled={isPublishing}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 text-white hover:from-red-600 hover:to-rose-600 transition-all shadow-lg shadow-red-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPublishing ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send size={16} />
              )}
              <span className="text-sm font-medium">
                {isPublishing ? '发布中...' : '发布笔记'}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 overflow-hidden">
            <div className="p-8 md:p-12">
              {sortedBlocks.map((block, index) => (
                <ContentBlock
                  key={block.id}
                  block={block}
                  index={index}
                />
              ))}

              <div className="mt-4 pt-4 border-t border-dashed border-gray-100">
                <p className="text-xs text-gray-400 text-center">
                  点击工具栏添加更多内容
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-gray-400">
            已添加 {sortedBlocks.length} 个内容块
          </div>
        </div>
      </div>

      {showPreview && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">
                内容预览
              </h3>
              <div className="flex items-center gap-3">
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setPreviewMode('html')}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                      previewMode === 'html'
                        ? 'bg-white shadow text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    HTML 预览
                  </button>
                  <button
                    onClick={() => setPreviewMode('json')}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-1.5 ${
                      previewMode === 'json'
                        ? 'bg-white shadow text-gray-900'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Code size={14} />
                    JSON 树
                  </button>
                </div>
                <button
                  onClick={() => setShowPreview(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X size={20} className="text-gray-500" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6">{renderPreview()}</div>
          </div>
        </div>
      )}

      {publishResult && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div
            className={`px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 ${
              publishResult.success
                ? 'bg-green-500 text-white'
                : 'bg-red-500 text-white'
            }`}
          >
            <span className="text-sm font-medium">
              {publishResult.message}
            </span>
            {publishResult.success && publishResult.noteId > 0 && (
              <span className="text-xs opacity-80">
                ID: {publishResult.noteId}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
