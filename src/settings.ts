import { App, PluginSettingTab, Setting } from 'obsidian';
import type SynapticaPlugin from './main';

export interface SynapticaSettings {
    aiProvider: 'openai' | 'anthropic' | 'gemini';
    openaiApiKey: string;
    openaiModel: string;
    anthropicApiKey: string;
    anthropicModel: string;
    geminiApiKey: string;
    geminiModel: string;
    lightweightMode: boolean;
}

export const DEFAULT_SETTINGS: SynapticaSettings = {
    aiProvider: 'openai',
    openaiApiKey: '',
    openaiModel: 'gpt-4o',
    anthropicApiKey: '',
    anthropicModel: 'claude-sonnet-4-6',
    geminiApiKey: '',
    geminiModel: 'gemini-2.5-pro',
    lightweightMode: false,
};

export class SynapticaSettingTab extends PluginSettingTab {
    plugin: SynapticaPlugin;

    constructor(app: App, plugin: SynapticaPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();

        containerEl.createEl('h2', { text: 'Synaptica 設定' });

        new Setting(containerEl)
            .setName('軽量モード')
            .setDesc('ノードのアニメーション（浮遊効果）を無効化してCPU/GPU負荷を軽減します')
            .addToggle((toggle) =>
                toggle
                    .setValue(this.plugin.settings.lightweightMode)
                    .onChange(async (value) => {
                        this.plugin.settings.lightweightMode = value;
                        await this.plugin.saveSettings();
                    })
            );

        containerEl.createEl('h3', { text: 'AI分析設定 (BYOK)' });

        new Setting(containerEl)
            .setName('AIプロバイダー')
            .setDesc('使用するLLM APIプロバイダーを選択してください')
            .addDropdown((dropdown) =>
                dropdown
                    .addOption('openai', 'OpenAI')
                    .addOption('anthropic', 'Anthropic')
                    .addOption('gemini', 'Google Gemini')
                    .setValue(this.plugin.settings.aiProvider)
                    .onChange(async (value) => {
                        this.plugin.settings.aiProvider = value as SynapticaSettings['aiProvider'];
                        await this.plugin.saveSettings();
                        this.display();
                    })
            );

        if (this.plugin.settings.aiProvider === 'openai') {
            new Setting(containerEl)
                .setName('OpenAI APIキー')
                .addText((text) =>
                    text
                        .setPlaceholder('sk-...')
                        .setValue(this.plugin.settings.openaiApiKey)
                        .onChange(async (value) => {
                            this.plugin.settings.openaiApiKey = value;
                            await this.plugin.saveSettings();
                        })
                );

            new Setting(containerEl)
                .setName('モデル')
                .addText((text) =>
                    text
                        .setValue(this.plugin.settings.openaiModel)
                        .onChange(async (value) => {
                            this.plugin.settings.openaiModel = value;
                            await this.plugin.saveSettings();
                        })
                );
        }

        if (this.plugin.settings.aiProvider === 'anthropic') {
            new Setting(containerEl)
                .setName('Anthropic APIキー')
                .addText((text) =>
                    text
                        .setPlaceholder('sk-ant-...')
                        .setValue(this.plugin.settings.anthropicApiKey)
                        .onChange(async (value) => {
                            this.plugin.settings.anthropicApiKey = value;
                            await this.plugin.saveSettings();
                        })
                );

            new Setting(containerEl)
                .setName('モデル')
                .addText((text) =>
                    text
                        .setValue(this.plugin.settings.anthropicModel)
                        .onChange(async (value) => {
                            this.plugin.settings.anthropicModel = value;
                            await this.plugin.saveSettings();
                        })
                );
        }

        if (this.plugin.settings.aiProvider === 'gemini') {
            new Setting(containerEl)
                .setName('Gemini APIキー')
                .addText((text) =>
                    text
                        .setPlaceholder('AIza...')
                        .setValue(this.plugin.settings.geminiApiKey)
                        .onChange(async (value) => {
                            this.plugin.settings.geminiApiKey = value;
                            await this.plugin.saveSettings();
                        })
                );

            new Setting(containerEl)
                .setName('モデル')
                .addText((text) =>
                    text
                        .setValue(this.plugin.settings.geminiModel)
                        .onChange(async (value) => {
                            this.plugin.settings.geminiModel = value;
                            await this.plugin.saveSettings();
                        })
                );
        }
    }
}
