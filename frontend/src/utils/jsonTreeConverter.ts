import type {
  NoteData,
  NoteBlock,
  ParagraphBlock,
  ImageBlock,
  JsonTreeNode,
  ParagraphStyle,
  ImageStyle,
  Alignment,
} from '@/types/note';

const convertAlignmentToCss = (alignment?: Alignment): string => {
  switch (alignment) {
    case 'center':
      return 'center';
    case 'right':
      return 'right';
    case 'left':
    default:
      return 'left';
  }
};

const convertParagraphStyleToCss = (style: ParagraphStyle): Record<string, string | number> => {
  const css: Record<string, string | number> = {};

  if (style.fontWeight === 'bold') {
    css.fontWeight = 700;
  }
  if (style.fontStyle === 'italic') {
    css.fontStyle = 'italic';
  }
  if (style.fontSize) {
    css.fontSize = `${style.fontSize}px`;
  }
  if (style.alignment) {
    css.textAlign = convertAlignmentToCss(style.alignment);
  }
  if (style.lineHeight) {
    css.lineHeight = style.lineHeight;
  }
  if (style.letterSpacing) {
    css.letterSpacing = `${style.letterSpacing}px`;
  }
  if (style.color) {
    css.color = style.color;
  }

  return css;
};

const convertImageStyleToCss = (style: ImageStyle): Record<string, string | number> => {
  const css: Record<string, string | number> = {};

  if (style.alignment === 'center') {
    css.display = 'block';
    css.marginLeft = 'auto';
    css.marginRight = 'auto';
  } else if (style.alignment === 'right') {
    css.display = 'block';
    css.marginLeft = 'auto';
  } else if (style.alignment === 'left') {
    css.display = 'block';
    css.marginRight = 'auto';
  }

  if (style.width) {
    css.width = `${style.width}%`;
    css.maxWidth = '100%';
  }
  if (style.borderRadius) {
    css.borderRadius = `${style.borderRadius}px`;
  }
  if (style.shadow) {
    css.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
  }

  return css;
};

const convertParagraphBlock = (block: ParagraphBlock): JsonTreeNode => {
  return {
    tag: 'p',
    style: convertParagraphStyleToCss(block.style),
    children: [block.content],
  };
};

const convertImageBlock = (block: ImageBlock): JsonTreeNode => {
  const node: JsonTreeNode = {
    tag: 'img',
    attrs: {
      src: block.url,
      alt: block.alt || '',
    },
    style: convertImageStyleToCss(block.style),
  };
  return node;
};

const convertBlock = (block: NoteBlock): JsonTreeNode | null => {
  switch (block.type) {
    case 'paragraph':
      return convertParagraphBlock(block);
    case 'image':
      return convertImageBlock(block);
    default:
      return null;
  }
};

export const convertNoteDataToJsonTree = (noteData: NoteData): JsonTreeNode => {
  const children: JsonTreeNode[] = [];

  const sortedBlocks = [...noteData.blocks].sort((a, b) => a.order - b.order);

  for (const block of sortedBlocks) {
    const node = convertBlock(block);
    if (node) {
      children.push(node);
    }
  }

  return {
    tag: 'div',
    attrs: {
      class: 'note-content',
    },
    children,
  };
};

const styleObjToString = (style: Record<string, string | number>): string => {
  return Object.entries(style)
    .map(([key, value]) => {
      const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      return `${cssKey}:${value}`;
    })
    .join(';');
};

const attrsToString = (attrs?: Record<string, string>): string => {
  if (!attrs) return '';
  return Object.entries(attrs)
    .map(([key, value]) => `${key}="${value.replace(/"/g, '&quot;')}"`)
    .join(' ');
};

export const convertJsonTreeToHtml = (node: JsonTreeNode | string): string => {
  if (typeof node === 'string') {
    return node.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  const parts: string[] = [];
  parts.push(`<${node.tag}`);

  const attrParts: string[] = [];
  if (node.attrs && Object.keys(node.attrs).length > 0) {
    attrParts.push(attrsToString(node.attrs));
  }
  if (node.style && Object.keys(node.style).length > 0) {
    attrParts.push(`style="${styleObjToString(node.style)}"`);
  }

  if (attrParts.length > 0) {
    parts.push(' ' + attrParts.join(' '));
  }

  if (node.tag === 'img' || node.tag === 'br' || node.tag === 'hr') {
    parts.push(' />');
    return parts.join('');
  }

  parts.push('>');

  if (node.children) {
    for (const child of node.children) {
      parts.push(convertJsonTreeToHtml(child));
    }
  }

  parts.push(`</${node.tag}>`);
  return parts.join('');
};
