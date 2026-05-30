export type BlockType = 'paragraph' | 'image';

export type Alignment = 'left' | 'center' | 'right';

export type FontWeight = 'normal' | 'bold';

export type FontStyle = 'normal' | 'italic';

export interface ParagraphStyle {
  fontWeight?: FontWeight;
  fontStyle?: FontStyle;
  fontSize?: number;
  alignment?: Alignment;
  lineHeight?: number;
  letterSpacing?: number;
  color?: string;
}

export interface ImageStyle {
  alignment?: Alignment;
  width?: number;
  borderRadius?: number;
  shadow?: boolean;
}

export interface ContentBlock {
  id: string;
  type: BlockType;
  order: number;
}

export interface ParagraphBlock extends ContentBlock {
  type: 'paragraph';
  content: string;
  style: ParagraphStyle;
}

export interface ImageBlock extends ContentBlock {
  type: 'image';
  url: string;
  alt?: string;
  style: ImageStyle;
}

export type NoteBlock = ParagraphBlock | ImageBlock;

export interface NoteData {
  title: string;
  blocks: NoteBlock[];
}

export interface JsonTreeNode {
  tag: string;
  attrs?: Record<string, string>;
  style?: Record<string, string | number>;
  children?: (JsonTreeNode | string)[];
}

export interface NotePublishRequest {
  title: string;
  jsonTree: JsonTreeNode;
  rawContent: NoteData;
}

export interface NotePublishResponse {
  success: boolean;
  noteId: number;
  message: string;
  sanitizedHtml: string;
}
