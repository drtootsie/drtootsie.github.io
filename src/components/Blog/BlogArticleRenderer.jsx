import React, { useMemo, useState } from 'react';
import BlogMermaidDiagram from './BlogMermaidDiagram';

const slugifyHeading = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64) || 'section';

const isSafeUrl = (url) => {
  const trimmed = String(url || '').trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  );
};

const renderInline = (text, keyPrefix = 'in') => {
  if (!text) return null;
  const tokens = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const raw = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push(
        <code key={key} className="blog-inline-code">
          {raw.slice(1, -1)}
        </code>
      );
    } else if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(<strong key={key}>{raw.slice(2, -2)}</strong>);
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push(<em key={key}>{raw.slice(1, -1)}</em>);
    } else if (raw.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(raw);
      if (linkMatch && isSafeUrl(linkMatch[2])) {
        const external = linkMatch[2].startsWith('http');
        tokens.push(
          <a
            key={key}
            href={linkMatch[2]}
            className="blog-inline-link"
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        tokens.push(raw);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
};

const CodeBlock = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="blog-code-wrap">
      <div className="blog-code-header">
        <span className="blog-code-lang">{language || 'code'}</span>
        <button type="button" className="blog-code-copy" onClick={handleCopy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="blog-code-pre" tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const parseArticleContent = (content) => {
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  const headings = [];
  const slugCounts = new Map();

  const nextSlug = (title) => {
    const base = slugifyHeading(title);
    const count = slugCounts.get(base) || 0;
    slugCounts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code or mermaid block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim().toLowerCase();
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i += 1;
      }

      if (lang === 'mermaid') {
        let caption = '';
        const cleaned = [];
        for (const cl of codeLines) {
          const capMatch = /^\s*%%\s*caption:\s*(.+)$/i.exec(cl);
          if (capMatch && !caption) {
            caption = capMatch[1].trim();
          } else {
            cleaned.push(cl);
          }
        }
        blocks.push({
          type: 'mermaid',
          caption,
          code: cleaned.join('\n').trim(),
        });
      } else {
        blocks.push({
          type: 'code',
          language: lang,
          code: codeLines.join('\n'),
        });
      }
      continue;
    }

    // Headings
    if (trimmed.startsWith('## ')) {
      const text = trimmed.slice(3).trim();
      const id = nextSlug(text);
      headings.push({ level: 2, text, id });
      blocks.push({ type: 'h2', text, id });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      const text = trimmed.slice(4).trim();
      const id = nextSlug(text);
      headings.push({ level: 3, text, id });
      blocks.push({ type: 'h3', text, id });
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ') });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (or indented preformatted block if 2+ leading spaces and looks like CLI output)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('## ') &&
      !lines[i].trim().startsWith('### ') &&
      !lines[i].trim().startsWith('> ') &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'p', text: paraLines.join(' ') });
    }
  }

  return { blocks, headings };
};

const BlogArticleRenderer = ({ post }) => {
  const { blocks, headings } = useMemo(
    () => parseArticleContent(post?.content || ''),
    [post?.content]
  );

  const tldrItems = useMemo(() => {
    if (Array.isArray(post?.tldr)) return post.tldr.filter(Boolean);
    if (typeof post?.tldr === 'string' && post.tldr.trim()) return [post.tldr.trim()];
    return [];
  }, [post?.tldr]);

  const tocHeadings = useMemo(
    () => headings.filter((h) => h.level === 2),
    [headings]
  );

  const scrollToSection = (id) => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(id);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="blog-article-body">
      {tldrItems.length > 0 && (
        <aside className="blog-tldr-card" aria-label="Article summary">
          <div className="blog-tldr-eyebrow">TL;DR</div>
          <ul className="blog-tldr-list">
            {tldrItems.map((item, idx) => (
              <li key={idx}>{renderInline(item, `tldr-${idx}`)}</li>
            ))}
          </ul>
        </aside>
      )}

      {tocHeadings.length >= 2 && (
        <nav className="blog-toc-card" aria-label="Table of contents">
          <div className="blog-toc-title">In This Article</div>
          <ol className="blog-toc-list">
            {tocHeadings.map((h) => (
              <li key={h.id}>
                <button
                  type="button"
                  className="blog-toc-link"
                  onClick={() => scrollToSection(h.id)}
                >
                  {h.text}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="blog-prose">
        {blocks.map((block, idx) => {
          switch (block.type) {
            case 'h2':
              return (
                <h2 key={block.id} id={block.id} className="blog-h2">
                  {renderInline(block.text, `h2-${idx}`)}
                </h2>
              );
            case 'h3':
              return (
                <h3 key={block.id} id={block.id} className="blog-h3">
                  {renderInline(block.text, `h3-${idx}`)}
                </h3>
              );
            case 'p':
              return (
                <p key={idx} className="blog-p">
                  {renderInline(block.text, `p-${idx}`)}
                </p>
              );
            case 'ul':
              return (
                <ul key={idx} className="blog-list">
                  {block.items.map((item, itemIdx) => (
                    <li key={itemIdx}>{renderInline(item, `ul-${idx}-${itemIdx}`)}</li>
                  ))}
                </ul>
              );
            case 'ol':
              return (
                <ol key={idx} className="blog-list blog-list-ordered">
                  {block.items.map((item, itemIdx) => (
                    <li key={itemIdx}>{renderInline(item, `ol-${idx}-${itemIdx}`)}</li>
                  ))}
                </ol>
              );
            case 'quote':
              return (
                <blockquote key={idx} className="blog-quote">
                  {renderInline(block.text, `q-${idx}`)}
                </blockquote>
              );
            case 'code':
              return (
                <CodeBlock key={idx} language={block.language} code={block.code} />
              );
            case 'mermaid':
              return (
                <BlogMermaidDiagram
                  key={idx}
                  definition={block.code}
                  caption={block.caption}
                />
              );
            case 'hr':
              return <hr key={idx} className="blog-hr" />;
            default:
              return null;
          }
        })}
      </div>
    </div>
  );
};

export default BlogArticleRenderer;
