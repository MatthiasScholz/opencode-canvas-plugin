import dagre from 'dagre';

const nodeWidth = 350;
const nodeHeight = 250;

export function getLayoutedElements(nodes, edges, direction = 'TB') {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: direction, ranksep: 80, nodesep: 50 });

  nodes.forEach((node) => dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight }));
  edges.forEach((edge) => dagreGraph.setEdge(edge.source, edge.target));

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPos = dagreGraph.node(node.id);
    return { ...node, position: { x: nodeWithPos.x - nodeWidth / 2, y: nodeWithPos.y - nodeHeight / 2 } };
  });

  return { layoutedNodes, layoutedEdges: edges };
}
