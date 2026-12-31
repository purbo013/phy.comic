import { ComicPage, ComicProject } from '../types/comic';
import { importComicLifeFile } from './comiclifeImporter';
import { renderPageToCanvas } from './renderPage';

export async function exportPageAsPng(projectTitle: string, page: ComicPage) {
  const offscreen = document.createElement('canvas');
  await renderPageToCanvas(offscreen, page, 2);
  const url = offscreen.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectTitle.replace(/\s+/g, '_')}_${page.name.replace(/\s+/g, '_')}.png`;
  a.click();
}

export async function printProjectAsPdf(project: ComicProject) {
  const dataUrls: string[] = [];
  for (const page of project.pages) {
    const offscreen = document.createElement('canvas');
    await renderPageToCanvas(offscreen, page, 2);
    dataUrls.push(offscreen.toDataURL('image/png'));
  }
  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(`<!doctype html><html><head><title>${project.title}</title>
    <style>
      body { margin: 0; background: #222; display: flex; flex-direction: column; align-items: center; }
      img { width: 100%; max-width: 800px; page-break-after: always; display: block; }
      @media print { body { background: #fff; } img { max-width: 100%; } }
    </style></head><body>
    ${dataUrls.map((u) => `<img src="${u}" />`).join('')}
    <script>window.onload = () => setTimeout(() => window.print(), 250);</script>
  </body></html>`);
  win.document.close();
}

export function saveProjectJson(project: ComicProject) {
  const blob = new Blob([JSON.stringify(project, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${project.title.replace(/\s+/g, '_')}.phycomic.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function loadProjectFile(
  file: File
): Promise<{ project: ComicProject; warnings: string[] }> {
  if (file.name.toLowerCase().endsWith('.comiclife')) {
    return await importComicLifeFile(file);
  }
  const text = await file.text();
  const parsed = JSON.parse(text) as ComicProject;
  if (!parsed?.pages?.length) {
    throw new Error('File proyek tidak valid.');
  }
  return { project: parsed, warnings: [] };
}
