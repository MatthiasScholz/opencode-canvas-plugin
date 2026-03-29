import * as dagre from 'dagre';
import type { AppNode, AppEdge } from './types.js';

// Constants for our node dimensions so Dagre can calculate spacing
const nodeWidth = 350;
const nodeHeight = 250;

export function getLayoutedElements(
  nodes: AppNode[], 
  edges: AppEdge[], 
  direction: 'TB' | 'LR' = 'TB'
): { layoutedNodes: AppNode[], layoutedEdges: AppEdge[] } {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  
  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  // Execute the layout algorithm
  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    
    // Dagre uses center anchoring, Svelte Flow uses top-left anchoring.
    // We adjust the math here to ensure perfect alignment.
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  return { layoutedNodes, layoutedEdges: edges };
}
