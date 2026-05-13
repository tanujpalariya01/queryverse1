import { useState, useEffect } from "react";
import ReactFlow, { Controls, Background, MiniMap } from "reactflow";
import "reactflow/dist/style.css";

// Helper to get node color
const getNodeColor = (accessType) => {
  switch (accessType) {
    case "ALL":
      return "#ef4444"; // red – bad
    case "range":
      return "#f59e0b"; // orange – medium
    case "ref":
      return "#10b981"; // green – good
    case "eq_ref":
      return "#3b82f6"; // blue – excellent
    default:
      return "#6b7280";
  }
};

// Recursively build nodes from the plan JSON
const buildFlowFromPlan = (node, parentId = null, level = 0, index = 0) => {
  let nodes = [];
  let edges = [];
  const nodeId = `node-${Date.now()}-${Math.random()}-${index}`;

  // Check if this node has a 'table' object (the leaf)
  if (node.table) {
    const tbl = node.table;
    const label = `${tbl.table_name}\n${tbl.access_type}\nrows: ${tbl.rows_examined_per_scan || "?"}\nfiltered: ${tbl.filtered || "100"}%`;
    nodes.push({
      id: nodeId,
      data: { label },
      position: { x: level * 250, y: index * 100 },
      style: {
        background: getNodeColor(tbl.access_type),
        color: "white",
        padding: 8,
        borderRadius: 8,
        width: 180,
        fontSize: 12,
        textAlign: "center",
      },
    });
    if (parentId) {
      edges.push({
        id: `${parentId}-${nodeId}`,
        source: parentId,
        target: nodeId,
      });
    }
    return { nodes, edges };
  }

  // If the node is a query_block, create a parent node and process its children
  if (node.query_block) {
    const blockLabel = `Query Block (select_id: ${node.query_block.select_id || "?"})`;
    nodes.push({
      id: nodeId,
      data: { label: blockLabel },
      position: { x: level * 250, y: index * 100 },
      style: {
        background: "#3b82f6",
        color: "white",
        padding: 8,
        borderRadius: 8,
        width: 180,
      },
    });
    if (parentId) {
      edges.push({
        id: `${parentId}-${nodeId}`,
        source: parentId,
        target: nodeId,
      });
    }

    // Process the table inside the query_block
    if (node.query_block.table) {
      const childRes = buildFlowFromPlan(
        { table: node.query_block.table },
        nodeId,
        level + 1,
        index + 1,
      );
      nodes.push(...childRes.nodes);
      edges.push(...childRes.edges);
    }
    // If there are multiple tables via nested_loop (JOIN), we would handle here
    if (node.query_block.nested_loop) {
      node.query_block.nested_loop.forEach((child, i) => {
        const childRes = buildFlowFromPlan(
          child,
          nodeId,
          level + 1,
          index + i + 1,
        );
        nodes.push(...childRes.nodes);
        edges.push(...childRes.edges);
      });
    }
    return { nodes, edges };
  }

  // If the node is a nested_loop (for JOINs), process each table
  if (node.nested_loop) {
    node.nested_loop.forEach((child, i) => {
      const childRes = buildFlowFromPlan(child, parentId, level + 1, index + i);
      nodes.push(...childRes.nodes);
      edges.push(...childRes.edges);
    });
    return { nodes, edges };
  }

  return { nodes, edges };
};

export default function ExecutionPlan({ planData }) {
  const [elements, setElements] = useState({ nodes: [], edges: [] });

  useEffect(() => {
    if (planData && !planData.error) {
      try {
        const { nodes, edges } = buildFlowFromPlan(planData);
        setElements({ nodes, edges });
      } catch (err) {
        console.error("Plan parsing error:", err);
        setElements({ nodes: [], edges: [] });
      }
    } else {
      setElements({ nodes: [], edges: [] });
    }
  }, [planData]);

  if (!planData) return null;
  if (planData.error) {
    return (
      <div className="mt-4 p-4 bg-red-900 text-white rounded-xl">
        <p>⚠️ Could not generate plan: {planData.error}</p>
      </div>
    );
  }

  // If no tree could be built, show raw JSON for debugging
  if (elements.nodes.length === 0) {
    return (
      <div className="mt-4 p-4 bg-yellow-900 text-white rounded-xl">
        <p>⚠️ Could not build tree. Raw JSON:</p>
        <pre className="text-xs overflow-auto max-h-96 p-2 bg-black rounded text-green-400">
          {JSON.stringify(planData, null, 2)}
        </pre>
      </div>
    );
  }

  // Extract top-level suggestions
  const topTable = planData.query_block?.table;
  const suggestions = [];
  if (topTable?.access_type === "ALL") {
    suggestions.push(
      "⚠️ Full table scan – consider adding an index on columns used in WHERE/JOIN.",
    );
  }
  if (topTable?.filtered && parseFloat(topTable.filtered) < 20) {
    suggestions.push(
      "💡 Very low filtering – your WHERE clause might not be selective enough.",
    );
  }
  if (!topTable) {
    // try to walk nested_loop for multiple tables
    const loop = planData.query_block?.nested_loop;
    if (loop && loop.length > 1) {
      suggestions.push(
        "📌 This query uses a JOIN – ensure both sides have indexes on the join columns.",
      );
    }
  }

  return (
    <div className="mt-4 p-4 bg-gray-900 rounded-xl border border-gray-700">
      <h3 className="text-lg font-semibold text-blue-400 mb-2">
        📊 Execution Plan
      </h3>
      <div style={{ height: 400 }} className="mb-4">
        <ReactFlow nodes={elements.nodes} edges={elements.edges} fitView>
          <Background color="#1e293b" />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
      <div className="text-sm text-gray-300 space-y-1">
        <p>
          🔍 <strong>Optimization Suggestions:</strong>
        </p>
        {suggestions.length > 0 ? (
          <ul className="list-disc list-inside">
            {suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        ) : (
          <p>No major performance issues detected. Good query!</p>
        )}
      </div>
    </div>
  );
}
