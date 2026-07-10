import { Notice, Plugin, TFile, WorkspaceLeaf } from 'obsidian';
import { DEFAULT_SETTINGS, SynapticaSettingTab, type SynapticaSettings } from './settings';
import { MindmapView, VIEW_TYPE_MINDMAP } from './views/MindmapView';
import { getOrCreateCanvasFile } from './utils/dataManager';

export default class SynapticaPlugin extends Plugin {
    settings: SynapticaSettings = DEFAULT_SETTINGS;

    async onload() {
        await this.loadSettings();

        this.registerView(VIEW_TYPE_MINDMAP, (leaf) => new MindmapView(leaf, this));

        this.addRibbonIcon('brain', '自己分析キャンバスを開く', async () => {
            await this.openNewCanvas();
        });

        this.addCommand({
            id: 'open-self-analysis-canvas',
            name: '自己分析キャンバスを開く',
            callback: async () => {
                await this.openNewCanvas();
            },
        });

        this.addCommand({
            id: 'open-active-file-as-canvas',
            name: '現在のファイルをキャンバスとして開く',
            checkCallback: (checking) => {
                const file = this.app.workspace.getActiveFile();
                if (!file) return false;
                if (!checking) {
                    void this.openFileAsCanvas(file);
                }
                return true;
            },
        });

        // フロントマターに type: self-analysis-canvas があるファイルを自動検知
        this.registerEvent(
            this.app.workspace.on('file-open', (file: TFile | null) => {
                if (!file) return;
                const frontmatter = this.app.metadataCache.getFileCache(file)?.frontmatter;
                if (frontmatter?.['type'] === 'self-analysis-canvas') {
                    void this.openFileAsCanvas(file);
                }
            })
        );

        this.addSettingTab(new SynapticaSettingTab(this.app, this));
    }

    async onunload() {
        this.app.workspace.detachLeavesOfType(VIEW_TYPE_MINDMAP);
    }

    async openNewCanvas() {
        try {
            const file = await getOrCreateCanvasFile(this.app);
            await this.openFileAsCanvas(file);
        } catch (e) {
            new Notice(`キャンバスの作成に失敗しました: ${e instanceof Error ? e.message : String(e)}`);
        }
    }

    async openFileAsCanvas(file: TFile) {
        const { workspace } = this.app;
        let leaf: WorkspaceLeaf | null = workspace.getLeavesOfType(VIEW_TYPE_MINDMAP)[0] ?? null;
        if (!leaf) {
            leaf = workspace.getLeaf('tab');
            await leaf.setViewState({ type: VIEW_TYPE_MINDMAP, active: true });
        }
        const view = leaf.view as unknown as MindmapView;
        view.setFile(file);
        workspace.revealLeaf(leaf);
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<SynapticaSettings>);
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }
}
