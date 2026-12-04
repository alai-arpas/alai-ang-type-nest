export type DocId =
  | 'relazione-github'
  | 'c4-attuale'
  | 'c4-target'
  | 'scelte-palestra'
  | 'guida-stack-react'
  | 'docs-index';

export interface DocMeta {
  id: DocId;
  code: string;
  shortTitle: string;
  title: string;
  filename: string;
  summary: string;
  diagramSummary: string;
}

export const DOCS_MANIFEST: DocMeta[] = [
  {
    id: 'relazione-github',
    code: '01',
    shortTitle: 'AI Studio & GitHub',
    title: 'Relazione tra Google AI Studio, GitHub e Monorepo Target',
    filename: 'docs/01-relazione-app-e-github.md',
    summary:
      'Chiarisce la sincronizzazione manuale con GitHub sync e la differenza tra ArchStack Studio e il Monorepo Target Nx.',
    diagramSummary: '1 flusso',
  },
  {
    id: 'c4-attuale',
    code: '02',
    shortTitle: 'C4 App Attuale',
    title: 'Architettura C4 — Applicazione Attuale (ArchStack Studio)',
    filename: 'docs/02-architettura-c4-attuale.md',
    summary:
      'Modello C4 completo (Context, Container, Component) del codice eseguito oggi in questo repository.',
    diagramSummary: '3 C4 (L1–L3)',
  },
  {
    id: 'c4-target',
    code: '03',
    shortTitle: 'C4 Monorepo Target',
    title: 'Architettura C4 — Monorepo Target (Nx, Angular, NestJS, Zod, Supabase)',
    filename: 'docs/03-architettura-c4-target-monorepo.md',
    summary:
      'Modello C4 completo dell’architettura target dei Passi 1–8 e dello switch DI Mock ↔ Supabase Free.',
    diagramSummary: '3 C4 (L1–L3)',
  },
  {
    id: 'scelte-palestra',
    code: '04',
    shortTitle: 'Stack Palestra',
    title: 'Scelte Tecnologiche della Palestra (ArchStack Studio)',
    filename: 'docs/04-scelte-tecnologiche-palestra.md',
    summary:
      'Perché la palestra usa React 19, Express, TypeScript strict, Zod e React Flow mantenendo tutto snello.',
    diagramSummary: '1 diagramma',
  },
  {
    id: 'guida-stack-react',
    code: '05',
    shortTitle: 'Guida Stack React',
    title: 'Guida & Fonti Ufficiali — Stack Leggero (React, Vite, Express, TypeScript)',
    filename: 'docs/05-guida-stack-leggero-react.md',
    summary:
      'Documentazione autonoma dello stack leggero React + Express con tutte le 12 fonti ufficiali dedicate e il percorso in 6 passi.',
    diagramSummary: '1 flusso',
  },
  {
    id: 'docs-index',
    code: '00',
    shortTitle: 'Indice docs/',
    title: 'Indice della Documentazione Architetturale',
    filename: 'docs/README.md',
    summary: 'Mappa della cartella docs/ e legenda per leggere i 3 livelli del modello C4.',
    diagramSummary: 'Guida C4',
  },
];

export type MermaidDiagramKind =
  | 'C4Context'
  | 'C4Container'
  | 'C4Component'
  | 'flowchart'
  | 'mermaid';

export type DocBlock =
  | {type: 'heading'; level: 1 | 2 | 3; text: string}
  | {type: 'paragraph'; text: string}
  | {type: 'list'; ordered: boolean; items: string[]}
  | {type: 'table'; headers: string[]; rows: string[][]}
  | {type: 'mermaid'; code: string; diagramKind: MermaidDiagramKind}
  | {type: 'code'; language: string; code: string}
  | {type: 'divider'};

export type InlineToken =
  | {type: 'text'; value: string}
  | {type: 'strong'; value: string}
  | {type: 'em'; value: string}
  | {type: 'code'; value: string}
  | {type: 'link'; label: string; href: string; external: boolean};

function detectMermaidKind(code: string): MermaidDiagramKind {
  const firstLine = code.trim().split('\n')[0]?.trim() ?? '';
  if (firstLine.startsWith('C4Context')) return 'C4Context';
  if (firstLine.startsWith('C4Container')) return 'C4Container';
  if (firstLine.startsWith('C4Component')) return 'C4Component';
  if (firstLine.startsWith('flowchart') || firstLine.startsWith('graph')) return 'flowchart';
  return 'mermaid';
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

export function parseDocMarkdown(markdown: string): DocBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: DocBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      blocks.push({type: 'divider'});
      i += 1;
      continue;
    }

    // Fenced code / mermaid block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim().toLowerCase();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // consume closing ```
      const code = codeLines.join('\n').trim();
      if (lang === 'mermaid') {
        blocks.push({type: 'mermaid', code, diagramKind: detectMermaidKind(code)});
      } else {
        blocks.push({type: 'code', language: lang || 'text', code});
      }
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3;
      blocks.push({type: 'heading', level, text: headingMatch[2].trim()});
      i += 1;
      continue;
    }

    // Markdown table
    if (trimmed.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(trimmed);
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push({type: 'table', headers, rows});
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push({type: 'list', ordered: false, items});
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push({type: 'list', ordered: true, items});
      continue;
    }

    // Paragraph (join contiguous plain lines)
    const paraLines: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('|') &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({type: 'paragraph', text: paraLines.join(' ')});
  }

  return blocks;
}

export function parseInlineTokens(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;

  for (const match of text.matchAll(pattern)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({type: 'text', value: text.slice(lastIndex, idx)});
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({type: 'strong', value: raw.slice(2, -2).replace(/`/g, '')});
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push({type: 'em', value: raw.slice(1, -1)});
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push({type: 'code', value: raw.slice(1, -1)});
    } else if (raw.startsWith('[')) {
      const linkMatch = raw.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const href = linkMatch[2].trim();
        const isSafeExternal = /^https?:\/\//i.test(href);
        const isSafeRelative = href.startsWith('./') || href.startsWith('#');
        if (isSafeExternal || isSafeRelative) {
          tokens.push({
            type: 'link',
            label: linkMatch[1],
            href,
            external: isSafeExternal,
          });
        } else {
          tokens.push({type: 'text', value: linkMatch[1]});
        }
      }
    }
    lastIndex = idx + raw.length;
  }

  if (lastIndex < text.length) {
    tokens.push({type: 'text', value: text.slice(lastIndex)});
  }

  return tokens;
}

export function resolveRelativeDocLink(href: string): DocId | null {
  if (href.includes('01-relazione-app-e-github.md')) return 'relazione-github';
  if (href.includes('02-architettura-c4-attuale.md')) return 'c4-attuale';
  if (href.includes('03-architettura-c4-target-monorepo.md')) return 'c4-target';
  if (href.includes('04-scelte-tecnologiche-palestra.md')) return 'scelte-palestra';
  if (href.includes('05-guida-stack-leggero-react.md')) return 'guida-stack-react';
  if (href.includes('README.md')) return 'docs-index';
  return null;
}
