import { type Edge, type Node } from '@xyflow/react';

export function serializeToMermaid(nodes: Node[], edges: Edge[]): string {
    const lines: string[] = ['graph TD'];

    for (const node of nodes) {
        const label = String((node.data as { label?: string }).label ?? '').replace(/"/g, "'");
        lines.push(`  node_${node.id}["${label || node.id}"]`);
    }

    for (const edge of edges) {
        lines.push(`  node_${edge.source} --> node_${edge.target}`);
    }

    return lines.join('\n');
}
