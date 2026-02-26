import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/AdminLayout";
import MapCanvas from "../../components/Map/MapCanvas";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMousePointer,
  faDoorOpen,
  faStairs,
  faSquare,
  faLink,
  faTrash,
  faSave,
  faBroom,
  faMapMarkedAlt,
  faDraftingCompass,
  faPlus,
  faArrowUp,
  faArrowDown,
  faArrowLeft,
  faArrowRight,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";

const BuildingMapEditor = () => {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [floor, setFloor] = useState(0);
  const [availableFloors, setAvailableFloors] = useState([0]);
  const [selectedTool, setSelectedTool] = useState("select");
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [edgeStartNode, setEdgeStartNode] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (floorNum) => {
    try {
      setLoading(true);
      const [mapRes, roomsRes] = await Promise.all([
        api.get(`/maps?floor=${floorNum}`),
        api.get("/rooms"),
      ]);

      if (mapRes && mapRes.nodes) {
        setNodes(mapRes.nodes);
        setEdges(mapRes.edges);
      } else {
        setNodes([]);
        setEdges([]);
      }
      setRooms(Array.isArray(roomsRes) ? roomsRes : roomsRes.data || []);
    } catch (error) {
      toast.error("Failed to load map.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFloors = useCallback(async () => {
    try {
      const res = await api.get("/maps/floors");
      if (Array.isArray(res)) {
        const floors = Array.from(new Set([0, ...res])).sort((a, b) => a - b);
        setAvailableFloors(floors);
      }
    } catch (error) {
      console.error("Failed to fetch floors:", error);
    }
  }, []);

  useEffect(() => {
    fetchData(floor);
    fetchFloors();
  }, [floor, fetchData, fetchFloors]);

  const handleAddFloor = () => {
    const nextFloor = prompt("Enter Floor Number (e.g., 4, 5):");
    if (nextFloor === null) return;
    const num = parseInt(nextFloor);
    if (isNaN(num)) return toast.error("Please enter a valid number.");
    if (availableFloors.includes(num)) return setFloor(num);

    setAvailableFloors((prev) => [...prev, num].sort((a, b) => a - b));
    setFloor(num);
  };

  const handleSave = async () => {
    try {
      await toast.promise(api.post("/maps", { nodes, edges, floor }), {
        pending: "Saving map...",
        success: `Map saved.`,
        error: "Failed to save map.",
      });
    } catch (error) {}
  };

  const handleGridClick = (x, y) => {
    if (selectedTool === "select") {
      setSelectedNodeId(null);
      return;
    }
    if (["room", "entrance", "stair"].includes(selectedTool)) {
      const newNode = {
        id: `${selectedTool}_${Date.now()}`,
        type: selectedTool,
        x,
        y,
        label: selectedTool === "room" ? "New Room" : undefined,
      };
      setNodes((prev) => [...prev, newNode]);
    }
  };

  const handleNodeClick = (node) => {
    if (selectedTool === "delete") {
      setNodes((prev) => prev.filter((n) => n.id !== node.id));
      setEdges((prev) =>
        prev.filter((e) => e.from !== node.id && e.to !== node.id),
      );
      return;
    }
    if (selectedTool === "edge") {
      if (!edgeStartNode) {
        setEdgeStartNode(node.id);
      } else {
        if (edgeStartNode === node.id) {
          setEdgeStartNode(null);
          return;
        }
        const newEdge = { from: edgeStartNode, to: node.id };
        const exists = edges.some(
          (e) =>
            (e.from === newEdge.from && e.to === newEdge.to) ||
            (e.from === newEdge.to && e.to === newEdge.from),
        );
        if (!exists) setEdges((prev) => [...prev, newEdge]);
        setEdgeStartNode(null);
      }
      return;
    }
    setSelectedNodeId(node.id);
  };

  const handleNodeMove = useCallback((id, x, y) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x, y } : n)));
  }, []);

  const handleManualMove = (direction) => {
    if (!selectedNodeId) return;
    const step = 0.1; // Fine-grain movement (fraction of a grid cell)
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id === selectedNodeId) {
          let newX = parseFloat(n.x);
          let newY = parseFloat(n.y);
          if (direction === "up") newY -= step;
          if (direction === "down") newY += step;
          if (direction === "left") newX -= step;
          if (direction === "right") newX += step;
          return {
            ...n,
            x: Number(newX.toFixed(2)),
            y: Number(newY.toFixed(2)),
          };
        }
        return n;
      }),
    );
  };

  const tools = [
    { id: "select", label: "Select", icon: faMousePointer },
    { id: "room", label: "Add Room", icon: faSquare },
    { id: "entrance", label: "Add Door", icon: faDoorOpen },
    { id: "stair", label: "Add Stairs", icon: faStairs },
    { id: "edge", label: "Connect", icon: faLink },
    { id: "delete", label: "Delete", icon: faTrash },
  ];

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex h-64 items-center justify-center">
          <div className="w-12 h-12 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col pt-4">
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 px-6">
          <div>
            <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Map <span className="text-[var(--primary)]">Editor</span>
            </h1>
            <p className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-widest mt-1">
              Design building layout and routes.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10">
              {availableFloors.map((f) => (
                <button
                  key={f}
                  onClick={() => setFloor(f)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    floor === f
                      ? "bg-[var(--primary)] text-white shadow-lg"
                      : "text-[var(--muted)] hover:text-white"
                  }`}
                >
                  {f === 0 ? "Ground" : `Floor ${f}`}
                </button>
              ))}
              <button
                onClick={handleAddFloor}
                className="px-4 py-2 rounded-lg text-xs font-bold text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all border border-[var(--primary)]/20 ml-1"
                title="Add Floor"
              >
                <FontAwesomeIcon icon={faPlus} />
              </button>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (confirm(`Clear all items on Floor ${floor}?`)) {
                    setNodes([]);
                    setEdges([]);
                  }
                }}
                className="px-6 py-2.5 rounded-xl border border-rose-500/20 text-rose-500 hover:bg-rose-500/10 text-xs font-bold uppercase tracking-wider flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faBroom} /> Clear
              </button>
              <button
                onClick={handleSave}
                className="px-8 py-2.5 rounded-xl bg-[var(--primary)] text-white hover:brightness-110 text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[var(--primary)]/20"
              >
                <FontAwesomeIcon icon={faSave} /> Save
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 flex gap-6 overflow-hidden px-6 pb-6">
          <div className="w-64 glass-panel p-6 flex flex-col gap-6 overflow-y-auto border-white/5">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-[var(--primary)] uppercase tracking-wider">
                Tools
              </h3>
              <div className="space-y-2">
                {tools.map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => setSelectedTool(tool.id)}
                    className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all text-xs font-bold ${
                      selectedTool === tool.id
                        ? "bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/20"
                        : "bg-white/[0.03] text-[var(--muted)] hover:bg-white/[0.08] hover:text-white"
                    }`}
                  >
                    <FontAwesomeIcon icon={tool.icon} className="w-4 h-4" />
                    {tool.label}
                  </button>
                ))}
              </div>
            </div>

            {selectedNode && (
              <div className="space-y-4 pt-6 border-t border-white/5 animate-fade-in">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold text-[var(--primary)] uppercase tracking-wider">
                    Properties
                  </h3>
                  <button
                    onClick={() => setSelectedNodeId(null)}
                    className="text-[10px] font-bold text-rose-500 uppercase tracking-widest hover:text-rose-400"
                  >
                    Close
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[var(--primary)]"></div>
                      <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                        {selectedNode.type}
                      </span>
                    </div>

                    {/* Manual Move Controls */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">
                        Nudge Position
                      </label>
                      <div className="grid grid-cols-3 gap-1">
                        <div></div>
                        <button
                          onClick={() => handleManualMove("up")}
                          className="p-2 rounded bg-white/5 hover:bg-[var(--primary)]/20 hover:text-[var(--primary)] text-[var(--muted)] transition-colors flex items-center justify-center text-xs"
                        >
                          <FontAwesomeIcon icon={faArrowUp} />
                        </button>
                        <div></div>
                        <button
                          onClick={() => handleManualMove("left")}
                          className="p-2 rounded bg-white/5 hover:bg-[var(--primary)]/20 hover:text-[var(--primary)] text-[var(--muted)] transition-colors flex items-center justify-center text-xs"
                        >
                          <FontAwesomeIcon icon={faArrowLeft} />
                        </button>
                        <div className="flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-white/20"></div>
                        </div>
                        <button
                          onClick={() => handleManualMove("right")}
                          className="p-2 rounded bg-white/5 hover:bg-[var(--primary)]/20 hover:text-[var(--primary)] text-[var(--muted)] transition-colors flex items-center justify-center text-xs"
                        >
                          <FontAwesomeIcon icon={faArrowRight} />
                        </button>
                        <div></div>
                        <button
                          onClick={() => handleManualMove("down")}
                          className="p-2 rounded bg-white/5 hover:bg-[var(--primary)]/20 hover:text-[var(--primary)] text-[var(--muted)] transition-colors flex items-center justify-center text-xs"
                        >
                          <FontAwesomeIcon icon={faArrowDown} />
                        </button>
                        <div></div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">
                        Label
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Room 101"
                        className="input-glass py-2 px-3 text-xs bg-white/[0.05]"
                        value={selectedNode.label || ""}
                        onChange={(e) => {
                          const newName = e.target.value;
                          setNodes((prev) =>
                            prev.map((n) =>
                              n.id === selectedNodeId
                                ? { ...n, label: newName }
                                : n,
                            ),
                          );
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!selectedNodeId && (
              <div className="p-6 rounded-xl bg-white/[0.02] border border-dashed border-white/10 text-center">
                <p className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider leading-relaxed">
                  Select an item <br /> to edit details
                </p>
              </div>
            )}

            <div className="mt-auto p-4 rounded-xl bg-[var(--primary)]/5 border border-[var(--primary)]/10">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">
                  Nodes
                </span>
                <span className="text-sm font-bold text-white">
                  {nodes.length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">
                  Paths
                </span>
                <span className="text-sm font-bold text-white">
                  {edges.length}
                </span>
              </div>
            </div>
          </div>

          <div className="flex-1 glass-panel p-0 flex flex-col overflow-hidden border-white/5 relative shadow-inner">
            <div className="absolute top-4 left-6 z-20 flex items-center gap-3 bg-black/30 px-3 py-1.5 rounded-full border border-white/5 backdrop-blur-md">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]"></div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                Editor Active
              </span>
            </div>

            <div className="flex-1 overflow-hidden cursor-crosshair relative">
              <MapCanvas
                width={2400}
                height={1600}
                gridSize={210}
                nodes={nodes}
                edges={edges}
                role="admin"
                onNodeMove={handleNodeMove}
                onGridClick={handleGridClick}
                onNodeClick={handleNodeClick}
                highlightedRoomId={selectedNodeId}
                secondaryHighlightId={edgeStartNode}
              />
            </div>

            <div className="p-3 flex justify-between items-center bg-white/[0.02] border-t border-white/5 backdrop-blur-md">
              <p className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider pl-2">
                {selectedTool === "edge" && edgeStartNode
                  ? "Click another node to connect"
                  : "Select a tool and click on the canvas"}
              </p>
              <div className="flex items-center gap-6 text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider pr-2">
                <span className="flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={faMousePointer}
                    className="text-[8px]"
                  />{" "}
                  Pan/Zoom
                </span>
                <span className="w-1 h-1 rounded-full bg-white/20"></span>
                <span className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faSquare} className="text-[8px]" />{" "}
                  Drag Nodes
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default BuildingMapEditor;
