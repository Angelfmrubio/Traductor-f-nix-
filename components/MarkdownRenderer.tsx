import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const renderPart = (part: string, key: number) => {
    if (part.startsWith('<<ADICIÓN:')) {
      return <span key={key} className="bg-green-900/50 text-green-300 rounded px-1">{part.replace('<<ADICIÓN:', '').slice(0, -2)}</span>;
    }
    if (part.startsWith('<<SUSTITUCIÓN:')) {
      return <span key={key} className="bg-yellow-900/50 text-yellow-300 rounded px-1">{part.replace('<<SUSTITUCIÓN:', '').slice(0, -2)}</span>;
    }
    if (part.startsWith('<<ELIMINADO:')) {
      return <del key={key} className="bg-red-900/50 text-red-300 rounded px-1">{part.replace('<<ELIMINADO:', '').slice(0, -2)}</del>;
    }
    return <span key={key} dangerouslySetInnerHTML={{ __html: simpleMarkdownToHtml(part) }} />;
  };

  const simpleMarkdownToHtml = (text: string) => {
    let html = text
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // Process lists as a whole block to correctly wrap them in <ul>
    html = html.replace(/((?:^- .*(?:\n|$))+)/gm, (match) => {
        const items = match.trim().split('\n').map(item => 
            // Process inline styles within each list item
            `<li>${item.substring(2).trim()
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/`(.*?)`/g, '<code>$1</code>')
            }</li>`
        ).join('');
        return `<ul>${items}</ul>`;
    });
    
    // Process inline styles for text that is not in a list
    html = html
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>');
      
    // The final replace(/\n/g, '<br />') is removed.
    // The parent container uses `whitespace-pre-wrap` which correctly handles newlines.
    // Adding <br /> tags manually creates incorrect HTML structure (e.g., after </h1>).
    return html;
  };

  const parts = content.split(/(<<ADICIÓN:.*?>>|<<SUSTITUCIÓN:.*?>>|<<ELIMINADO:.*?>>)/g).filter(Boolean);

  return (
    <div className="whitespace-pre-wrap leading-relaxed">
      {parts.map(renderPart)}
    </div>
  );
};

export default MarkdownRenderer;
