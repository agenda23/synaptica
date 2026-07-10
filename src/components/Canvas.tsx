import React, { useCallback, useEffect, useRef } from 'react';
import {
    ReactFlow,
    addEdge,
    useNodesState,
    useEdgesState,
    Controls,
    Background,
    type Connection,
    type Edge,
    type Node,
    type NodeChange,
    type EdgeChange,
} from '@xyflow/react';
import { App, TFile } from 'obsidian';
import { SlimeNode } from './nodes/SlimeNode';
import { CloudNode } from './nodes/CloudNode';
import { FloatingMenu } from './FloatingMenu';
import { readCanvasData, writeCanvasData } from '../utils/dataManager';
import type SynapticaPlugin from '../main';

const nodeTypes = {
    slime: SlimeNode,
    cloud: CloudNode,
};

interface CanvasProps {
    app: App;
    plugin: SynapticaPlugin;
    file: TFile | null;
}

export function Canvas({ app, plugin, file }: CanvasProps) {
    const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
    const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const nodesRef = useRef(nodes);
    const edgesRef = useRef(edges);

    useEffect(() => { nodesRef.current = nodes; }, [nodes]);
    useEffect(() => { edgesRef.current = edges; }, [edges]);

    // 初回データ読み込み
    useEffect(() => {
        if (!file) return;
        readCanvasData(app, file).then((data) => {
            if (data) {
                setNodes(data.nodes);
                setEdges(data.edges);
            }
        });
    }, [file]);

    const scheduleAutoSave = useCallback(() => {
        if (!file) return;
        if (saveTimer.current) clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
            writeCanvasData(app, file, {
                nodes: nodesRef.current,
                edges: edgesRef.current,
                viewport: { x: 0, y: 0, zoom: 1 },
            });
        }, 1000);
    }, [app, file]);

    const handleNodesChange = useCallback((changes: NodeChange[]) => {
        onNodesChange(changes);
        scheduleAutoSave();
    }, [onNodesChange, scheduleAutoSave]);

    const handleEdgesChange = useCallback((changes: EdgeChange[]) => {
        onEdgesChange(changes);
        scheduleAutoSave();
    }, [onEdgesChange, scheduleAutoSave]);

    const onConnect = useCallback((connection: Connection) => {
        setEdges((eds) => addEdge({ ...connection, animated: true }, eds));
        scheduleAutoSave();
    }, [setEdges, scheduleAutoSave]);

    // キャンバス背景クリックで新規ノードを追加
    const onPaneClick = useCallback((event: React.MouseEvent) => {
        const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
        const id = `node-${Date.now()}`;
        const newNode: Node = {
            id,
            type: 'slime',
            position: { x: event.clientX - rect.left - 60, y: event.clientY - rect.top - 40 },
            data: { label: '' },
        };
        setNodes((nds) => [...nds, newNode]);
        scheduleAutoSave();
    }, [setNodes, scheduleAutoSave]);

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onConnect={onConnect}
                onPaneClick={onPaneClick}
                nodeTypes={nodeTypes}
                fitView
            >
                <Controls />
                <Background />
            </ReactFlow>
            <FloatingMenu app={app} plugin={plugin} file={file} nodes={nodes} edges={edges} />
        </div>
    );
}
