/**
 * Markdown Utilities
 * Convert markdown to plain text for React Native
 */

/**
 * Strip markdown formatting from text
 * Converts **bold**, *italic*, etc. to plain text
 */
export function stripMarkdown(text: string): string {
  return text
    // Remove bold (**text** or __text__)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    
    // Remove italic (*text* or _text_)
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/_(.+?)_/g, '$1')
    
    // Remove strikethrough (~~text~~)
    .replace(/~~(.+?)~~/g, '$1')
    
    // Remove inline code (`text`)
    .replace(/`(.+?)`/g, '$1')
    
    // Remove headers (# text)
    .replace(/^#{1,6}\s+/gm, '')
    
    // Remove links [text](url) -> text
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    
    // Remove images ![alt](url) -> alt
    .replace(/!\[(.+?)\]\(.+?\)/g, '$1')
    
    // Remove blockquotes (> text)
    .replace(/^>\s+/gm, '')
    
    // Clean up extra whitespace
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Convert markdown to simple formatted text
 * Preserves basic structure without markdown syntax
 */
export function formatMarkdown(text: string): string {
  return text
    // Bold: **text** -> TEXT (uppercase for emphasis)
    .replace(/\*\*(.+?)\*\*/g, (_, p1) => p1.toUpperCase())
    
    // Remove other markdown syntax
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/_(.+?)_/g, '$1')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    .replace(/!\[(.+?)\]\(.+?\)/g, '$1')
    .replace(/^>\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
