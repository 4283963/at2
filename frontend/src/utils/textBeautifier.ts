import type { ParagraphStyle, Alignment } from '@/types/note';

const SENTENCE_END_MARKS = /[。！？；…]+/g;
const CLAUSE_END_MARKS = /[，、：,;]+/g;
const CHINESE_CHAR = /[\u4e00-\u9fff]/;
const EMOJI_POOL_PRETTY = ['✨', '🌸', '🍃', '💫', '🎀', '🌈', '🦋', '☁️', '🌙', '🌺'];
const EMOJI_POOL_SECTION = ['📖', '📝', '💡', '🎯', '🌟', '📌', '🔔', '💬', '🏠', '🎪'];

const MIN_SPLIT_LENGTH = 40;
const MAX_SEGMENT_LENGTH = 60;
const IDEAL_SEGMENT_LENGTH = 35;

export interface BeautifyOptions {
  addEmoji: boolean;
  emojiFrequency: 'low' | 'medium' | 'high';
  splitLongText: boolean;
}

export const DEFAULT_BEAUTIFY_OPTIONS: BeautifyOptions = {
  addEmoji: true,
  emojiFrequency: 'medium',
  splitLongText: true,
};

export function isLongTextWithoutBreaks(text: string): boolean {
  if (!text || text.trim().length < MIN_SPLIT_LENGTH) return false;
  const hasLineBreak = text.includes('\n');
  const hasMultipleParagraphs = text.split(/[。！？]/).filter(s => s.trim()).length > 1;
  const lines = text.split('\n').filter(l => l.trim().length > 0);
  if (lines.length <= 1 && text.replace(/\s/g, '').length > MIN_SPLIT_LENGTH) return true;
  if (hasLineBreak || !hasMultipleParagraphs) return false;
  return false;
}

function pickRandomEmoji(pool: string[]): string {
  return pool[Math.floor(Math.random() * pool.length)];
}

function getEmojiInterval(frequency: 'low' | 'medium' | 'high'): number {
  switch (frequency) {
    case 'low': return 4;
    case 'medium': return 2;
    case 'high': return 1;
  }
}

interface SplitSegment {
  text: string;
  isDecoration: boolean;
}

export function beautifyText(
  text: string,
  options: BeautifyOptions = DEFAULT_BEAUTIFY_OPTIONS
): SplitSegment[] {
  if (!text || text.trim().length === 0) return [{ text, isDecoration: false }];

  const trimmed = text.trim();
  if (!options.splitLongText && !options.addEmoji) {
    return [{ text: trimmed, isDecoration: false }];
  }

  const sentences = splitIntoSentences(trimmed);

  const segments: SplitSegment[] = [];
  let segmentCount = 0;

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i].trim();
    if (!sentence) continue;

    segments.push({ text: sentence, isDecoration: false });
    segmentCount++;

    if (options.addEmoji && i < sentences.length - 1) {
      const interval = getEmojiInterval(options.emojiFrequency);
      if (segmentCount % interval === 0) {
        const isMajorBreak = sentence.match(/[！？；…]+$/);
        const emoji = isMajorBreak
          ? pickRandomEmoji(EMOJI_POOL_SECTION)
          : pickRandomEmoji(EMOJI_POOL_PRETTY);
        segments.push({ text: emoji, isDecoration: true });
      }
    }
  }

  return segments;
}

function splitIntoSentences(text: string): string[] {
  const rawSegments = splitByPunctuation(text);

  const merged: string[] = [];
  let buffer = '';

  for (const seg of rawSegments) {
    if (!seg.trim()) continue;

    if (buffer.length + seg.length <= MAX_SEGMENT_LENGTH || buffer.length < IDEAL_SEGMENT_LENGTH) {
      buffer += seg;
    } else {
      if (buffer.trim()) merged.push(buffer);
      buffer = seg;
    }
  }

  if (buffer.trim()) merged.push(buffer);

  return merged;
}

function splitByPunctuation(text: string): string[] {
  const result: string[] = [];
  let current = '';
  let i = 0;

  while (i < text.length) {
    current += text[i];

    if (isMajorPunctuation(text[i])) {
      while (i + 1 < text.length && isMajorPunctuation(text[i + 1])) {
        i++;
        current += text[i];
      }
      result.push(current);
      current = '';
    } else if (isMinorPunctuation(text[i]) && current.length >= IDEAL_SEGMENT_LENGTH * 0.6) {
      while (i + 1 < text.length && isMinorPunctuation(text[i + 1])) {
        i++;
        current += text[i];
      }
      result.push(current);
      current = '';
    }

    i++;
  }

  if (current.trim()) {
    result.push(current);
  }

  return result;
}

function isMajorPunctuation(ch: string): boolean {
  return '。！？…'.includes(ch);
}

function isMinorPunctuation(ch: string): boolean {
  return '，、；：,;'.includes(ch);
}

export interface BeautifiedBlock {
  text: string;
  isEmoji: boolean;
  style: Partial<ParagraphStyle>;
}

export function createBeautifiedBlocks(
  text: string,
  baseStyle: ParagraphStyle,
  options: BeautifyOptions = DEFAULT_BEAUTIFY_OPTIONS
): BeautifiedBlock[] {
  const segments = beautifyText(text, options);
  const blocks: BeautifiedBlock[] = [];

  for (const seg of segments) {
    if (seg.isDecoration) {
      blocks.push({
        text: seg.text,
        isEmoji: true,
        style: {
          ...baseStyle,
          alignment: 'center' as Alignment,
          fontSize: 20,
          color: '#FF2442',
        },
      });
    } else {
      blocks.push({
        text: seg.text,
        isEmoji: false,
        style: {
          ...baseStyle,
          lineHeight: 1.8,
          letterSpacing: 0.5,
        },
      });
    }
  }

  return blocks;
}

export function getBeautifyPreview(text: string): string {
  if (!text) return '';
  const segments = beautifyText(text, {
    addEmoji: true,
    emojiFrequency: 'medium',
    splitLongText: true,
  });
  return segments
    .map(seg => (seg.isDecoration ? `\n  ${seg.text}  \n` : seg.text))
    .join('');
}
