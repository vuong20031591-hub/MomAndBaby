'use client';

import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import '@blocknote/core/fonts/inter.css';
import { useEffect, useState } from 'react';
import { toBlockNoteFormat, fromBlockNoteFormat, HandbookContentBlock } from '@/lib/blocknote-converter';
import type { Block } from '@blocknote/core';

interface ArticleContentEditorProps {
  initialContent?: HandbookContentBlock[];
  onChange?: (contents: HandbookContentBlock[]) => void;
  editable?: boolean;
}

export function ArticleContentEditor({ 
  initialContent = [], 
  onChange,
  editable = true 
}: ArticleContentEditorProps) {
  const [mounted, setMounted] = useState(false);

  // Convert initial content to BlockNote format
  const initialBlocks = toBlockNoteFormat(initialContent);

  // Create editor instance
  const editor = useCreateBlockNote({
    initialContent: initialBlocks as any,
  });

  // Only render on client
  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle content changes
  useEffect(() => {
    if (!onChange || !mounted) return;

    const handleUpdate = () => {
      const blocks = editor.document as Block[];
      const handbookContents = fromBlockNoteFormat(blocks);
      onChange(handbookContents);
    };

    // Listen to editor changes
    const unsubscribe = editor.onChange(handleUpdate);

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [editor, onChange, mounted]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-[400px] text-muted-foreground">
        Đang tải editor...
      </div>
    );
  }

  return (
    <div className="blocknote-editor-wrapper">
      <BlockNoteView 
        editor={editor} 
        editable={editable}
        theme="light"
      />
    </div>
  );
}
