import React from 'react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = "" }) => {
  const parseMarkdown = (text: string): React.ReactNode[] => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let listItems: string[] = [];
    let orderedListItems: string[] = [];
    let codeBlock = '';
    let inCodeBlock = false;
    let lineIndex = 0;

    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`list-${lineIndex}`} className="list-disc pl-6 my-2 space-y-1">
            {listItems.map((item, idx) => (
              <li key={idx} className="text-sm">
                {parseInlineMarkdown(item)}
              </li>
            ))}
          </ul>
        );
        listItems = [];
      }
    };

    const flushOrderedList = () => {
      if (orderedListItems.length > 0) {
        elements.push(
          <ol key={`ordered-list-${lineIndex}`} className="list-decimal pl-6 my-2 space-y-1">
            {orderedListItems.map((item, idx) => (
              <li key={idx} className="text-sm">
                {parseInlineMarkdown(item)}
              </li>
            ))}
          </ol>
        );
        orderedListItems = [];
      }
    };

    const flushCodeBlock = () => {
      if (codeBlock.trim()) {
        elements.push(
          <pre key={`code-${lineIndex}`} className="bg-gray-100 rounded-md p-3 my-2 overflow-x-auto">
            <code className="text-sm font-mono text-gray-800">{codeBlock.trim()}</code>
          </pre>
        );
        codeBlock = '';
      }
    };

    for (const line of lines) {
      lineIndex++;
      
      // Handle code blocks
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          flushCodeBlock();
          inCodeBlock = false;
        } else {
          flushList();
          flushOrderedList();
          inCodeBlock = true;
          codeBlock = '';
        }
        continue;
      }

      if (inCodeBlock) {
        codeBlock += line + '\n';
        continue;
      }

      // Handle headers
      if (line.startsWith('# ')) {
        flushList();
        flushOrderedList();
        elements.push(
          <h1 key={lineIndex} className="text-xl font-bold mt-4 mb-2 text-gray-900">
            {parseInlineMarkdown(line.substring(2))}
          </h1>
        );
        continue;
      }
      
      if (line.startsWith('## ')) {
        flushList();
        flushOrderedList();
        elements.push(
          <h2 key={lineIndex} className="text-lg font-semibold mt-3 mb-2 text-gray-900">
            {parseInlineMarkdown(line.substring(3))}
          </h2>
        );
        continue;
      }
      
      if (line.startsWith('### ')) {
        flushList();
        flushOrderedList();
        elements.push(
          <h3 key={lineIndex} className="text-base font-semibold mt-2 mb-1 text-gray-900">
            {parseInlineMarkdown(line.substring(4))}
          </h3>
        );
        continue;
      }

      // Handle lists
      if (line.match(/^[\s]*[-*+]\s+/)) {
        flushOrderedList(); // Flush ordered list when switching to bullet list
        const listContent = line.replace(/^[\s]*[-*+]\s+/, '');
        listItems.push(listContent);
        continue;
      }

      // Handle numbered lists
      if (line.match(/^[\s]*\d+\.\s+/)) {
        flushList(); // Flush bullet list when switching to numbered list
        const listContent = line.replace(/^[\s]*\d+\.\s+/, '');
        orderedListItems.push(listContent);
        continue;
      }

      // Handle empty lines
      if (line.trim() === '') {
        flushList();
        flushOrderedList();
        if (elements.length > 0) {
          elements.push(<br key={lineIndex} />);
        }
        continue;
      }

      // Handle regular paragraphs
      flushList();
      flushOrderedList();
      elements.push(
        <p key={lineIndex} className="text-sm mb-2">
          {parseInlineMarkdown(line)}
        </p>
      );
    }

    // Flush any remaining content
    flushList();
    flushOrderedList();
    if (inCodeBlock) {
      flushCodeBlock();
    }

    return elements;
  };

  const parseInlineMarkdown = (text: string): React.ReactNode => {
    // Split by various markdown patterns while preserving the delimiters
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|~~[^~]+~~)/g);
    
    return parts.map((part, index) => {
      // Bold text (**text**)
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={index} className="font-semibold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      
      // Italic text (*text*)
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2 && !part.startsWith('**')) {
        return (
          <em key={index} className="italic">
            {part.slice(1, -1)}
          </em>
        );
      }
      
      // Inline code (`code`)
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code key={index} className="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">
            {part.slice(1, -1)}
          </code>
        );
      }
      
      // Strikethrough (~~text~~)
      if (part.startsWith('~~') && part.endsWith('~~') && part.length > 4) {
        return (
          <del key={index} className="line-through">
            {part.slice(2, -2)}
          </del>
        );
      }
      
      // Regular text
      return part;
    });
  };

  return (
    <div className={className}>
      {parseMarkdown(content)}
    </div>
  );
};

export default MarkdownRenderer;