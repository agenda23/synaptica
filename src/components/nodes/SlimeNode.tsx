import React, { useRef } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { motion } from 'framer-motion';

export type SlimeNodeData = {
    label: string;
    details?: string;
};

export type SlimeNodeType = Node<SlimeNodeData, 'slime'>;

interface SlimeNodeProps extends NodeProps {
    data: SlimeNodeData;
    lightweight?: boolean;
}

export function SlimeNode({ data, selected, isConnectable }: SlimeNodeProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    const floatAnimation = {
        y: [-3, 3, -3],
        transition: {
            y: { repeat: Infinity, duration: 4, ease: 'easeInOut' },
        },
    };

    return (
        <motion.div
            className="synaptica-slime-node"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, ...floatAnimation }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            style={{ position: 'relative' }}
        >
            <svg width="120" height="80" viewBox="0 0 120 80" style={{ position: 'absolute', top: 0, left: 0 }}>
                <path
                    d="M20,40 C20,18 38,8 60,8 C82,8 100,18 100,40 C100,62 82,72 60,72 C38,72 20,62 20,40 Z"
                    fill={selected ? 'var(--interactive-accent)' : 'var(--background-secondary)'}
                    stroke="var(--background-modifier-border)"
                    strokeWidth="1.5"
                />
            </svg>

            <div style={{ position: 'relative', zIndex: 1, width: 120, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px' }}>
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
