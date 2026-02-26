import { useState, useEffect, useCallback } from "react";
import api from "../../config/axios";

import { toast } from "react-toastify";
import MapCanvas from "../../components/Map/MapCanvas";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faMapLocationDot,
  faRoute,
} from "@fortawesome/free-solid-svg-icons";
import { useLocation } from "react-router-dom";

const NavigationView = () => {
  const location = useLocation();
  const [rollNumber, setRollNumber] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [floor, setFloor] = useState(0);
  const [availableFloors, setAvailableFloors] = useState([0]);
  const [highlightedRoute, setHighlightedRoute] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFloors = useCallback(async () => {
    try {
      const res = await api.get("/maps/floors");
      if (Array.isArray(res)) {
        const floors = Array.from(new Set([0, ...res])).sort((a, b) => a - b);
        setAvailableFloors(floors);
      }
    } catch (error) {
      console.error("Floors fetch error:", error);
    }
  }, []);

  const fetchMap = useCallback(async (floorNum) => {
    try {
      const res = await api.get(`/maps?floor=${floorNum}`);
      if (res && res.nodes) {
        setNodes(res.nodes);
        setEdges(res.edges);
      } else {
        setNodes([]);
        setEdges([]);
      }
    } catch (error) {
      console.error("Map fetch error:", error);
    }
  }, []);

  useEffect(() => {
    fetchMap(floor);
    fetchFloors();
  }, [floor, fetchMap, fetchFloors]);

  const findRoute = useCallback(
    (targetId) => {
      if (!targetId || nodes.length === 0) return [];

      const entrance = nodes.find((n) => n.type === "entrance");
      const startId = entrance ? entrance.id : nodes[0]?._id || "entrance_main";

      const queue = [[startId]];
      const visited = new Set([startId]);


      while (queue.length > 0) {
        const path = queue.shift();
        const node = path[path.length - 1];

        if (node === targetId) return path;

        const neighbors = edges
          .filter((e) => e.from === node || e.to === node)
          .map((e) => (e.from === node ? e.to : e.from));

        for (const neighbor of neighbors) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push([...path, neighbor]);
          }
        }
      }
      return [];
    },
    [nodes, edges],
  );

  const performSearch = useCallback(
    async (roll, eid) => {
      if (!roll.trim()) return;

      setLoading(true);
      setHighlightedRoute([]);
      setSearchResult(null);

      try {
        const url = eid
          ? `/maps/route/${roll}?examId=${eid}`
          : `/maps/route/${roll}`;
        const res = await api.get(url);

        if (res && res.roomLabel) {
          setSearchResult({
            roomId: res.roomId,
            roomLabel: res.roomLabel,
            studentInfo: res.studentInfo,
            floor: res.floor,
          });

          if (res.floor !== undefined) {
            setFloor(res.floor);
            setAvailableFloors((prev) =>
              prev.includes(res.floor)
                ? prev
                : [...prev, res.floor].sort((a, b) => a - b),
            );
            const floorMap = await api.get(`/maps?floor=${res.floor}`);
            const currentNodes = floorMap?.nodes || [];
            const currentEdges = floorMap?.edges || [];

            setNodes(currentNodes);
            setEdges(currentEdges);

            const targetNode = currentNodes.find(
              (n) => n.roomId === res.roomId,
            );
            const visualTargetId = targetNode ? targetNode.id : res.roomId;

            if (visualTargetId) {
              setSearchResult((prev) => ({
                ...prev,
                roomId: visualTargetId,
              }));

              const route = calculatePath(
                visualTargetId,
                currentNodes,
                currentEdges,
              );

              if (route.length > 0) {
                setHighlightedRoute(route);
                toast.success(
                  `Located Room ${res.roomLabel} on Floor ${res.floor}`,
                );
              } else {
                setHighlightedRoute([visualTargetId]);
                toast.info(
                  `Room ${res.roomLabel} found, but no path available.`,
                );
              }
            } else {
              toast.warn(
                `Room ${res.roomLabel} is not mapped on the floor plan.`,
              );
            }
          }
        } else {
          toast.error("Could not locate room for this student.");
        }
      } catch (err) {
        console.error(err);
        toast.error(err.message || "Student record not found");
      } finally {
        setLoading(false);
      }
    },
    [setFloor, setAvailableFloors, setNodes, setEdges],
  );

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const qRoll = searchParams.get("rollNumber");
    const qExamId = searchParams.get("examId");

    if (qRoll) {
      setRollNumber(qRoll);
      performSearch(qRoll, qExamId);
    }
  }, [location.search, performSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    performSearch(rollNumber);
  };

  const calculatePath = (targetId, floorNodes, floorEdges) => {
    if (!targetId || floorNodes.length === 0) return [];
    const entrance = floorNodes.find((n) => n.type === "entrance");
    const startId = entrance ? entrance.id : floorNodes[0]?.id;

    const queue = [[startId]];
    const visited = new Set([startId]);

    while (queue.length > 0) {
      const path = queue.shift();
      const node = path[path.length - 1];
      if (node === targetId) return path;
      const neighbors = floorEdges
        .filter((e) => e.from === node || e.to === node)
        .map((e) => (e.from === node ? e.to : e.from));
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push([...path, neighbor]);
        }
      }
    }
    return [];
  };

  return (
    <AdminLayout>
      <div className="space-y-8 text-white animate-fade-in">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.1)] border border-emerald-500/20">
                <FontAwesomeIcon icon={faRoute} size="xl" />
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-tight text-white/90">
                  Navigation
                </h1>
                <p className="text-slate-400 text-sm font-medium">
                  {searchResult
                    ? `Tracking Room ${searchResult.roomLabel} on Floor ${searchResult.floor}`
                    : "Find your exam hall and follow the path"}
                </p>
              </div>
            </div>

            {/* Floor Selector */}
            <div className="flex items-center bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800 shadow-2xl ml-4">
              {availableFloors.map((f) => (
                <button
                  key={f}
                  onClick={() => setFloor(f)}
                  className={`px-5 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
                    floor === f
                      ? "bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {f === 0 ? "GND" : `LVL ${f}`}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="relative w-full md:w-96 group"
          >
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-500 group-focus-within:text-emerald-400 transition-colors">
              <FontAwesomeIcon icon={faSearch} />
            </div>
            <input
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              placeholder="Enter Roll Number (e.g., 101)"
              className="w-full bg-slate-900/80 border border-slate-700/50 rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all shadow-xl placeholder:text-slate-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="absolute inset-y-1.5 right-1.5 px-4 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-lg transition-colors border border-slate-700"
            >
              {loading ? "..." : "LOCATE"}
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8 items-start">
          {/* Map Area */}
          <div className="order-2 lg:order-1 glass-panel bg-[#020617]/50 p-1 rounded-2xl border border-slate-800 shadow-2xl relative overflow-hidden group min-h-[600px]">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-full h-full min-h-[600px] overflow-auto custom-scrollbar">
              <MapCanvas
                nodes={nodes}
                edges={edges}
                role="student"
                highlightedRoomId={searchResult?.roomId}
                highlightedRoute={highlightedRoute}
                width={2400}
                height={1600}
                gridSize={210}
              />
            </div>
          </div>

          {/* Info Panel */}
          <div className="order-1 lg:order-2 space-y-6">
            {searchResult ? (
              <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl animate-in fade-in slide-in-from-right-4">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-1">
                      Destination
                    </h2>
                    <div className="text-3xl font-black text-white">
                      {searchResult.roomLabel}
                    </div>
                  </div>
                  <div className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/20">
                    Verified
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex justify-between items-center">
                    <div className="text-slate-400 text-xs">Roll Number</div>
                    <div className="font-mono font-bold text-lg">
                      {searchResult.studentInfo.roll}
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 leading-relaxed border-t border-white/5 pt-4">
                    Proceed to{" "}
                    <span className="text-gray-300 font-bold">Entrance</span>.
                    Follow the{" "}
                    <span className="text-cyan-400 font-bold">Blue Path</span>{" "}
                    to reach your hall.
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900/30 border border-slate-800/50 border-dashed rounded-2xl p-8 text-center">
                <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-600">
                  <FontAwesomeIcon icon={faMapLocationDot} size="lg" />
                </div>
                <h3 className="text-slate-400 font-medium text-sm">
                  Waiting for input
                </h3>
                <p className="text-slate-600 text-xs mt-1">
                  Enter your roll number to view your exam room allocation.
                </p>
              </div>
            )}

            {/* Legend */}
            <div className="bg-white/5 border border-white/5 rounded-xl p-5 space-y-3">
              <h4 className="text-[10px] uppercase font-bold text-slate-500">
                Map Legend
              </h4>
              <div className="space-y-2.5">
                <div className="flex items-center gap-3 text-xs font-medium text-slate-300">
                  <div className="w-3 h-3 rounded-full bg-[#22c55e] border border-white/10" />{" "}
                  Your Room
                </div>
                <div className="flex items-center gap-3 text-xs font-medium text-slate-300">
                  <div className="w-8 h-1.5 bg-[#3b82f6] rounded-full" /> Route
                </div>
                <div className="flex items-center gap-3 text-xs font-medium text-slate-300">
                  <div className="w-3 h-3 rounded-full bg-[#eab308]" /> Entrance
                </div>
                <div className="flex items-center gap-3 text-xs font-medium text-slate-300">
                  <div className="w-3 h-3 rounded-full bg-[#ec4899]" /> Stairs
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default NavigationView;
