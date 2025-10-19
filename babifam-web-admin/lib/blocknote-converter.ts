/**
 * Converter between HandbookArticle contents format and BlockNote blocks format
 */

import type { Block } from '@blocknote/core';

export interface HandbookContentBlock {
  type: 'heading' | 'paragraph' | 'image' | 'list' | 'quote';
  content: string;
  level?: 1 | 2 | 3;
}

/**
 * Convert HandbookArticle contents to BlockNote blocks
 */
export function toBlockNoteFormat(contents: HandbookContentBlock[]): Block[] {
  if (!contents || contents.length === 0) {
    return [
      {
        id: Math.random().toString(36).substring(7),
        type: 'paragraph',
        content: [],
      } as any as Block,
    ];
  }

  return contents.map((block) => {
    const baseBlock: any = {
      id: Math.random().toString(36).substring(7),
    };

    switch (block.type) {
      case 'heading':
        return {
          ...baseBlock,
          type: 'heading',
          props: {
            level: block.level || 1,
          },
          content: [
            {
              type: 'text',
              text: block.content,
              styles: {},
            },
          ],
        };

      case 'paragraph':
        return {
          ...baseBlock,
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: block.content,
              styles: {},
            },
          ],
        };

      case 'image':
        return {
          ...baseBlock,
          type: 'image',
          props: {
            url: block.content,
            caption: '',
          },
          content: [],
        };

      case 'list':
        // Split by newlines for list items
        const items = block.content.split('\n').filter((item) => item.trim());
        return items.map((item, index) => ({
          id: `${baseBlock.id}-${index}`,
          type: 'bulletListItem',
          content: [
            {
              type: 'text',
              text: item.replace(/^[-*]\s*/, ''), // Remove leading - or *
              styles: {},
            },
          ],
        }));

      case 'quote':
        return {
          ...baseBlock,
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: block.content,
              styles: {},
            },
          ],
        };

      default:
        return {
          ...baseBlock,
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: block.content,
              styles: {},
            },
          ],
        };
    }
  }).flat();
}

/**
 * Convert BlockNote blocks to HandbookArticle contents
 */
export function fromBlockNoteFormat(blocks: Block[]): HandbookContentBlock[] {
  if (!blocks || blocks.length === 0) {
    return [];
  }

  const contents: HandbookContentBlock[] = [];
  let currentListItems: string[] = [];

  const flushListItems = () => {
    if (currentListItems.length > 0) {
      contents.push({
        type: 'list',
        content: currentListItems.join('\n'),
      });
      currentListItems = [];
    }
  };

  blocks.forEach((block: any) => {
    // Extract text content
    const textContent = block.content
      ?.map((item: any) => item.text || '')
      .join('')
      .trim() || '';

    switch (block.type) {
      case 'heading':
        flushListItems();
        contents.push({
          type: 'heading',
          content: textContent,
          level: block.props?.level || 1,
        });
        break;

      case 'paragraph':
        flushListItems();
        if (textContent) {
          contents.push({
            type: 'paragraph',
            content: textContent,
          });
        }
        break;

      case 'image':
        flushListItems();
        contents.push({
          type: 'image',
          content: block.props?.url || '',
        });
        break;

      case 'bulletListItem':
      case 'numberedListItem':
        currentListItems.push(`- ${textContent}`);
        break;

      default:
        flushListItems();
        if (textContent) {
          contents.push({
            type: 'paragraph',
            content: textContent,
          });
        }
    }
  });

  // Flush any remaining list items
  flushListItems();

  return contents;
}
