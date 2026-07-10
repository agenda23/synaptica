import React, { useRef } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { motion } from 'framer-motion';

export type CloudNodeData = {
    label: string;
    details?: string;
};

export type CloudNodeType = Node<CloudNodeData, 'cloud'>;

interface CloudNodeProps extends NodeProps {
    data: CloudNodeData;
}

export function CloudNode({ data, selected, isConnectable }: CloudNodeProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <motion.div
            className="synaptica-cloud-node"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, y: [-4, 4, -4] }}
            transition={{
                type: 'spring', stiffness: 200, damping: 18,
                y: { repeat: Infinity, duration: 5, ease: 'easeInOut' },
            }}
            whileHover={{ scale: 1.05 }}
            style={{ position: 'relative' }}
        >
            <svg width="140" height="90" viewBox="0 0 140 90" style={{ position: 'absolute', top: 0, left: 0 }}>
                {/* 雲の形: 複数の円を組み合わせたパス */}
                <path
                    d="M30,65 Q15,65 15,50 Q15,38 26,35 Q24,20 38,18 Q44,8 56,10 Q64,4 76,8 Q90,6 96,18 Q110,16 116,30 Q126,32 126,45 Q126,60 112,62 Q108,72 94,70 Q88,78 74,76 Q60,80 48,74 Q36,76 30,65 Z"
                    fill={selected ? 'var(--interactive-accent)' : 'var(--background-secondary)'}
                    stroke="var(--background-modifier-border)"
                    strokeWidth="1.5"
                />
            </svg>

            <div style={{ position: 'relative', zIndex: 1, width: 140, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20px' }}>
                <input
                    ref={inputRef}
                    className="synaptica-node-input"
                    value={data.label}
                    placeholder="..."
                    onChange={() => {/* Canvas側でonNodesChangeが拾う */}}
                    style={{ textAlign: 'center', background: 'transparent', border: 'none', outline: 'none', width: '100%', fontSize: 13, color: 'var(--text-normal)', fontFamily: 'var(--font-interface)' }}
                />
            </div>

            <Handle type="target" position={Position.Left} isConnectable={isConnectable} style={{ background: 'var(--interactive-accent)', width: 8, height: 8 }} />
            <Handle type="source" position={Position.Right} isConnectable={isConnectable} style={{ background: 'var(--interactive-accent)', width: 8, height: 8 }} />
        </motion.div>
    );
}
