/**
 * Layer: Infrastructure (Client HTTP e utilità browser)
 *
 * Isola gli effetti collaterali del browser (`fetch` verso Express, download file, clipboard)
 * così né `src/domain/` né i componenti devono conoscere questi dettagli implementativi.
 */
export interface ArchitectSource {
  title: string;
  uri: string;
}

export interface ArchitectRefineResponse {
  reply: string;
  sources: ArchitectSource[];
}

export async function askArchitect(
  question: string,
  promptMarkdown: string,
): Promise<ArchitectRefineResponse> {
  const response = await fetch('/api/architect/refine', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({question, promptMarkdown}),
  });

  const payload = (await response.json().catch(() => ({}))) as Partial<ArchitectRefineResponse> & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(payload.error || 'Impossibile completare la richiesta all’AI Architect.');
  }

  return {
    reply: payload.reply ?? '',
    sources: Array.isArray(payload.sources) ? payload.sources : [],
  };
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], {type: 'text/markdown;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
