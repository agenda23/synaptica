import { App, TFile } from 'obsidian';
import { type Edge, type Node, type Viewport } from '@xyflow/react';

export interface CanvasData {
    nodes: Node[];
    edges: Edge[];
    viewport: Viewport;
}

const DATA_BLOCK_START = '~~~json:self-analysis-data';
const DATA_BLOCK_END = '~~~';

export async function readCanvasData(app: App, file: TFile): Promise<CanvasData | null> {
    const content = await app.vault.read(file);
    const startIdx = content.indexOf(DATA_BLOCK_START);
    if (startIdx === -1) return null;

    const jsonStart = startIdx + DATA_BLOCK_START.length;
    const endIdx = content.indexOf(DATA_BLOCK_END, jsonStart);
    if (endIdx === -1) return null;

    try {
        return JSON.parse(content.slice(jsonStart, endIdx).trim()) as CanvasData;
    } catch {
        return null;
    }
}

export async function writeCanvasData(app: App, file: TFile, data: CanvasData): Promise<void> {
    const content = await app.vault.read(file);
    const json = JSON.stringify(data, null, 2);
    const block = `${DATA_BLOCK_START}\n${json}\n${DATA_BLOCK_END}`;

    const startIdx = content.indexOf(DATA_BLOCK_START);
    if (startIdx === -1) {
        await app.vault.modify(file, `${content}\n\n<!-- 以下はプラグイン用の非表示データ -->\n${block}\n`);
    } else {
        const endIdx = content.indexOf(DATA_BLOCK_END, startIdx + DATA_BLOCK_START.length);
        const before = content.slice(0, startIdx);
        const after = endIdx !== -1 ? content.slice(endIdx + DATA_BLOCK_END.length) : '';
        await app.vault.modify(file, `${before}${block}${after}`);
    }
}

export async function appendAIReport(app: App, file: TFile, report: string): Promise<void> {
    const content = await app.vault.read(file);
    const dataBlockIdx = content.indexOf(DATA_BLOCK_START);
    const timestamp = new Date().toLocaleString('ja-JP');
    const section = `\n## AI分析レポート (${timestamp})\n\n${report}\n`;

    if (dataBlockIdx === -1) {
        await app.vault.modify(file, content + section);
    } else {
        const before = content.slice(0, dataBlockIdx);
        const dataBlock = content.slice(dataBlockIdx);
        await app.vault.modify(file, before + section + dataBlock);
    }
}

export async function getOrCreateCanvasFile(app: App, title = '自己分析キャンバス'): Promise<TFile> {
    const fileName = `${title}.md`;
    const existing = app.vault.getAbstractFileByPath(fileName);
    if (existing instanceof TFile) return existing;

    const initialContent = `---\ntype: self-analysis-canvas\n---\n# ${title}\n`;
    return app.vault.create(fileName, initialContent);
}
