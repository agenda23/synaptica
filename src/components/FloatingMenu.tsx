import React, { useState } from 'react';
import { App, Notice, TFile } from 'obsidian';
import { type Edge, type Node } from '@xyflow/react';
import { serializeToMermaid } from '../utils/serializer';
import { analyzeCanvas } from '../utils/aiClient';
import { appendAIReport } from '../utils/dataManager';
import type SynapticaPlugin from '../main';

interface FloatingMenuProps {
    app: App;
    plugin: SynapticaPlugin;
    file: TFile | null;
    nodes: Node[];
    edges: Edge[];
}

export function FloatingMenu({ app, plugin, file, nodes, edges }: FloatingMenuProps) {
    const [analyzing, setAnalyzing] = useState(false);

    const handleAnalyze = async () => {
        if (!file) {
            new Notice('ファイルが開かれていません');
            return;
        }
        if (nodes.length === 0) {
            new Notice('ノードがありません。まずキャンバスにノードを追加してください');
            return;
        }

        setAnalyzing(true);
        try {
            const mermaid = serializeToMermaid(nodes, edges);
            const report = await analyzeCanvas(mermaid, plugin.settings);
            await appendAIReport(app, file, report);
            new Notice('AI分析が完了しました。ノートに追記されました');
        } catch (e) {
            new Notice(`AI分析エラー: ${e instanceof Error ? e.message : String(e)}`);
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <div className="synaptica-floating-menu">
            <button
                onClick={handleAnalyze}
                disabled={analyzing}
                title="キャンバスをAIで分析して自己分析レポートを生成します"
            >
                {analyzing ? '分析中...' : '🔍 AI分析'}
            </button>
        </div>
    );
}
