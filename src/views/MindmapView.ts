import { ItemView, TFile, WorkspaceLeaf } from 'obsidian';
import { createRoot, type Root } from 'react-dom/client';
import { createElement } from 'react';
import { Canvas } from '../components/Canvas';
import type SynapticaPlugin from '../main';

export const VIEW_TYPE_MINDMAP = 'synaptica-mindmap-view';

interface MindmapViewState extends Record<string, unknown> {
    filePath?: string;
}

export class MindmapView extends ItemView {
    private root: Root | null = null;
    private plugin: SynapticaPlugin;
    private filePath: string | null = null;

    constructor(leaf: WorkspaceLeaf, plugin: SynapticaPlugin) {
        super(leaf);
        this.plugin = plugin;
    }

    getViewType(): string {
        return VIEW_TYPE_MINDMAP;
    }

    getDisplayText(): string {
        return 'Synaptica';
    }

    getIcon(): string {
        return 'brain';
    }

    async setState(state: MindmapViewState, result: unknown): Promise<void> {
        if (state.filePath) {
            this.filePath = state.filePath;
        }
        await super.setState(state, result as never);
        this.renderCanvas();
    }

    getState(): MindmapViewState {
        return { filePath: this.filePath ?? undefined };
    }

    async onOpen(): Promise<void> {
        const container = this.containerEl.children[1] as HTMLElement;
        container.empty();
        container.style.padding = '0';
        this.root = createRoot(container);
        this.renderCanvas();
    }

    async onClose(): Promise<void> {
        this.root?.unmount();
        this.root = null;
    }

    private renderCanvas(): void {
        if (!this.root) return;
        const file = this.filePath
            ? (this.app.vault.getAbstractFileByPath(this.filePath) as TFile | null)
            : null;
        this.root.render(
            createElement(Canvas, { app: this.app, plugin: this.plugin, file })
        );
    }

    setFile(file: TFile): void {
        this.filePath = file.path;
        this.renderCanvas();
    }
}
