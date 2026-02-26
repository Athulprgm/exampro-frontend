import React, { useRef, useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDoorOpen,
  faStairs,
  faDoorClosed,
} from "@fortawesome/free-solid-svg-icons";

const MapCanvas = ({
  width = 1200,
  height = 800,
  gridSize = 60,
  nodes = [],
  edges = [],
  role = "student", // 'admin', 'teacher', 'student'
  onNodeMove,
  onNodeClick,
  onGridClick,
  highlightedRoomId,
  secondaryHighlightId, // New prop for edge start node
  highlightedRoute = [], // Array of node IDs
}) => {
  const svgRef = useRef(null);
  const [draggingNode, setDraggingNode] = useState(null);

  const config = {
    background: "#0B0F14", // Deep dark background
    gridColor: "#C9A24D", // Gold grid lines
    colors: {
      room: "#121826", // Deep Navy for rooms
      entrance: "#eab308", // Gold for entrance (matching legend)
      stair: "#ec4899", // Pink for stairs
      route: "#3b82f6", // Vibrant Blue for route
      defaultNode: "#9CA3AF",
      edge: "rgba(255, 255, 255, 0.4)", // More visible static connections
      selection: "#FFFFFF",
    },
  };

  const snapToGrid = (val) => Math.round(val / gridSize) * gridSize;

  const handleMouseDown = (e, node) => {
    if (role !== "admin") return;
    e.stopPropagation();
    setDraggingNode(node);
  };

  const handleMouseMove = (e) => {
    if (!draggingNode || role !== "admin") return;

    if (!svgRef.current) return;

    const svgRect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - svgRect.left;
    const y = e.clientY - svgRect.top;

    const gridX = Math.round(x / gridSize);
    const gridY = Math.round(y / gridSize);

    if (gridX !== draggingNode.x || gridY !== draggingNode.y) {
      if (gridX >= 0 && gridY >= 0) {
        onNodeMove && onNodeMove(draggingNode.id, gridX, gridY);
      }
    }
  };

  const handleMouseUp = () => {
    setDraggingNode(null);
  };

  useEffect(() => {
    if (draggingNode) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [draggingNode]);

  const getNodeColor = (node) => {
    if (node.id === highlightedRoomId) return "#22c55e"; // Emerald Green for target
    if (highlightedRoute.includes(node.id)) return "#3b82f6"; // Blue for path nodes
    if (node.id === secondaryHighlightId) return "#FFFFFF";

    switch (node.type) {
      case "room":
        return config.colors.room;
      case "entrance":
        return "#eab308"; // Gold
      case "stair":
        return "#ec4899"; // Pink
      default:
        return config.colors.defaultNode;
    }
  };

  const getStrokeColor = (node) => {
    if (node.id === highlightedRoomId) return "#22c55e"; // Green stroke
    if (highlightedRoute.includes(node.id)) return "#3b82f6"; // Blue stroke
    if (node.id === secondaryHighlightId) return "#FFFFFF";
    return "rgba(255,255,255,0.2)";
  };

  const getNodeLabel = (node) => {
    if (node.label) return node.label;
    if (node.type === "room") return "UNLABELED";
    if (node.type === "entrance") return "ENTRY";
    if (node.type === "stair") return "STAIRS";
    return "";
  };

  const getNodeIcon = (node) => {
    switch (node.type) {
      case "room":
        return faDoorClosed;
      case "entrance":
        return faDoorOpen;
      case "stair":
        return faStairs;
      default:
        return null;
    }
  };

  return (
    <div
      className="relative rounded-xl border-2 border-[#C9A24D]/30 shadow-lg w-full h-full aspect-video"
      style={{ backgroundColor: config.background }}
    >
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="block cursor-crosshair bg-transparent"
        onClick={(e) => {
          if (!svgRef.current) return;
          const rect = svgRef.current.getBoundingClientRect();
          const scaleX = width / rect.width;
          const scaleY = height / rect.height;

          const clientX = e.clientX;
          const clientY = e.clientY;

          const x = Math.floor(((clientX - rect.left) * scaleX) / gridSize);
          const y = Math.floor(((clientY - rect.top) * scaleY) / gridSize);
          onGridClick && onGridClick(x, y);
        }}
      >
        <defs>
          <pattern
            id="map-grid-pattern"
            width={gridSize}
            height={gridSize}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${gridSize} 0 L 0 0 L 0 ${gridSize}`}
              fill="none"
              stroke={config.gridColor}
              strokeWidth="1"
              opacity="0.2"
            />
          </pattern>
        </defs>

        <rect width={width} height={height} fill="url(#map-grid-pattern)" />

        {/* Edges */}
        {edges.map((edge, i) => {
          const fromNode = nodes.find((n) => n.id === edge.from);
          const toNode = nodes.find((n) => n.id === edge.to);
          if (!fromNode || !toNode) return null;

          const isRoute =
            highlightedRoute.includes(fromNode.id) &&
            highlightedRoute.includes(toNode.id);

          return (
            <line
              key={`${edge.from}-${edge.to}-${i}`}
              x1={fromNode.x * gridSize + gridSize / 2}
              y1={fromNode.y * gridSize + gridSize / 2}
              x2={toNode.x * gridSize + gridSize / 2}
              y2={toNode.y * gridSize + gridSize / 2}
              stroke={isRoute ? config.colors.route : config.colors.edge}
              strokeWidth={isRoute ? 6 : 2}
              strokeDasharray={isRoute ? "" : "2,2"} // Background edges are dotted
              className={isRoute ? "animate-pulse" : ""}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const x = node.x * gridSize;
          const y = node.y * gridSize;
          const isHighlighted =
            node.id === highlightedRoomId ||
            highlightedRoute.includes(node.id) ||
            node.id === secondaryHighlightId;

          const nodeColor = getNodeColor(node);
          const icon = getNodeIcon(node);

          return (
            <g
              key={node.id}
              transform={`translate(${x},${y})`}
              className={`${role === "admin" ? "cursor-move" : "cursor-pointer"} transition-all duration-300`}
              onMouseDown={(e) => handleMouseDown(e, node)}
              onClick={(e) => {
                e.stopPropagation();
                onNodeClick && onNodeClick(node);
              }}
            >
              {/* Node Shape */}
              {node.type === "room" ? (
                <rect
                  x="5"
                  y="5"
                  width={gridSize - 10}
                  height={gridSize - 10}
                  rx="8"
                  fill={nodeColor}
                  stroke={getStrokeColor(node)}
                  strokeWidth={isHighlighted ? 4 : 1}
                  fillOpacity="0.9"
                  className={isHighlighted ? "animate-pulse" : ""}
                />
              ) : (
                <circle
                  cx={gridSize / 2}
                  cy={gridSize / 2}
                  r={gridSize / 3}
                  fill={nodeColor}
                  stroke={getStrokeColor(node)}
                  strokeWidth={isHighlighted ? 4 : 1}
                  fillOpacity="0.9"
                  className={isHighlighted ? "animate-pulse" : ""}
                />
              )}

              {/* Icon */}
              {icon && (
                <foreignObject
                  x={gridSize / 2 - (gridSize * 0.3) / 2}
                  y={gridSize / 2 - (gridSize * 0.3) / 2}
                  width={gridSize * 0.3}
                  height={gridSize * 0.3}
                >
                  <div className="flex items-center justify-center w-full h-full">
                    <FontAwesomeIcon
                      icon={icon}
                      className="text-white"
                      style={{
                        fontSize: `${gridSize * 0.2}px`,
                        filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.3))",
                      }}
                    />
                  </div>
                </foreignObject>
              )}

              {/* Label */}
              {(node.label || node.type !== "room") && (
                <text
                  x={gridSize / 2}
                  y={
                    node.type === "room"
                      ? gridSize / 2 + gridSize * 0.25
                      : gridSize + gridSize * 0.15
                  }
                  textAnchor="middle"
                  className="text-xs font-black pointer-events-none select-none uppercase tracking-tighter"
                  fill={node.type === "room" ? "#FFFFFF" : "#C9A24D"}
                  style={{
                    textShadow: "0 2px 4px rgba(0,0,0,0.5)",
                    opacity: node.type === "room" ? 1 : 0.8,
                  }}
                >
                  {getNodeLabel(node)}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Controls Overlay */}
      <div className="absolute bottom-4 right-4 bg-[#121826]/80 backdrop-blur px-3 py-1.5 rounded-lg text-xs text-[#E5E7EB] border border-[#C9A24D]/30 shadow-sm">
        {nodes.length} nodes • {edges.length} connections
      </div>
    </div>
  );
};

export default MapCanvas;
