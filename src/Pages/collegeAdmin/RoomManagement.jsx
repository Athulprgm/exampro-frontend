import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faTimes,
  faDoorOpen,
  faBuilding,
  faChair,
  faEdit,
  faTrash,
  faLayerGroup,
  faSearch,
  faMapMarkerAlt,
  faTh,
  faBolt,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";
import { useConfirm } from "../../context/ConfirmContext";

const RoomManagement = () => {
  const confirm = useConfirm();
  const [rooms, setRooms] = useState([]);
  const [mapNodes, setMapNodes] = useState([]);
  const [availableFloors, setAvailableFloors] = useState([0]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    building: "",
    floor: "",
    capacity: "",
    rows: "",
    cols: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [roomsData, mapData, floorsData] = await Promise.all([
        api.get("/rooms"),
        api.get("/maps"),
        api.get("/maps/floors"),
      ]);
      setRooms(Array.isArray(roomsData) ? roomsData : roomsData.data || []);
      setMapNodes(mapData?.nodes || []);

      if (Array.isArray(floorsData)) {
        const floors = Array.from(new Set([0, ...floorsData])).sort(
          (a, b) => a - b,
        );
        setAvailableFloors(floors);
      } else if (floorsData && Array.isArray(floorsData.data)) {
        const floors = Array.from(new Set([0, ...floorsData.data])).sort(
          (a, b) => a - b,
        );
        setAvailableFloors(floors);
      }
    } catch (error) {
      toast.error("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const apiCall = editingId
      ? api.put(`/rooms/${editingId}`, formData)
      : api.post("/rooms", formData);

    try {
      await toast.promise(apiCall, {
        pending: editingId ? "Updating room..." : "Adding new room...",
        success: editingId
          ? "Room updated successfully."
          : "Room added successfully.",
        error: "Failed to save room.",
      });
      setFormData({
        name: "",
        building: "",
        floor: "",
        capacity: "",
        rows: "",
        cols: "",
      });
      setShowForm(false);
      setEditingId(null);
      fetchData();
    } catch (error) {}
  };

  const handleEdit = (room) => {
    setFormData({
      name: room.name,
      building: room.building,
      floor: room.floor || "",
      capacity: room.capacity,
      rows: room.rows || 5,
      cols: room.cols || 6,
    });
    setEditingId(room._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const isConfirmed = await confirm({
      title: "Are you sure?",
      message:
        "Do you really want to delete this room? This process cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!isConfirmed) return;
    try {
      await api.delete(`/rooms/${id}`);
      toast.success("Room deleted successfully.");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete room.");
    }
  };

  const filteredRooms = rooms.filter(
    (r) =>
      r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.building?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalCapacity = rooms.reduce(
    (sum, r) => sum + (parseInt(r.capacity) || 0),
    0,
  );

  return (
    <AdminLayout>
      <div className="space-y-12 max-w-7xl mx-auto pb-20 animate-fade-in text-[var(--foreground)]">
        <header className="flex flex-col md:flex-row justify-between items-end md:items-center gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] shadow-inner border border-[var(--primary)]/20">
                <FontAwesomeIcon icon={faBuilding} className="text-xl" />
              </div>
              <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tighter">
                Room <span className="text-[var(--primary)]">Management</span>
              </h1>
            </div>
            <p className="text-[var(--muted)] text-sm font-medium ml-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]/50" />
              Manage exam rooms and seating arrangements.
            </p>
          </div>
          <div className="flex gap-6 w-full md:w-auto">
            <div className="px-6 py-2 flex flex-col items-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] mb-1">
                Total Seats
              </p>
              <p className="text-2xl font-black text-[var(--primary)] tracking-tighter shadow-[var(--primary)]/20 drop-shadow-lg">
                {totalCapacity}
              </p>
            </div>
            <div className="w-[1px] h-12 bg-white/10" />
            <div className="px-6 py-2 flex flex-col items-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">
                Total Rooms
              </p>
              <p className="text-2xl font-black text-[var(--text-primary)] tracking-tighter">
                {rooms.length}
              </p>
            </div>
          </div>
        </header>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="relative flex-1 group">
            <FontAwesomeIcon
              icon={faSearch}
              className="absolute left-6 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--primary)] transition-colors text-lg"
            />
            <input
              type="text"
              placeholder="Search rooms..."
              className="input-glass pl-14 h-12 text-lg font-medium shadow-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            className={`px-10 h-12 rounded-xl font-bold uppercase tracking-widest text-[11px] transition-all flex items-center justify-center gap-4 shadow-lg
                ${
                  showForm
                    ? "bg-[var(--error)]/10 text-[var(--error)] hover:bg-[var(--error)]/20 border border-[var(--error)]/20"
                    : "bg-[var(--primary)] text-white hover:brightness-110 shadow-[var(--primary)]/20"
                }`}
            onClick={() => {
              if (showForm) {
                setEditingId(null);
                setFormData({
                  name: "",
                  building: "",
                  floor: "",
                  capacity: "",
                  rows: "",
                  cols: "",
                });
                setShowForm(false);
              } else {
                setShowForm(true);
              }
            }}
          >
            <FontAwesomeIcon icon={showForm ? faTimes : faPlus} />
            {showForm ? "Cancel" : "Add Room"}
          </button>
        </div>

        {showForm && (
          <div className="glass-panel p-10 animate-in fade-in slide-in-from-top-4 duration-700 border-none relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--primary)]/10 blur-[120px] -mr-48 -mt-48 pointer-events-none" />

            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-[var(--primary)] mb-10 flex items-center gap-3">
              <FontAwesomeIcon icon={editingId ? faEdit : faPlus} />
              {editingId ? "Edit Room" : "Add New Room"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Room Name *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faMapMarkerAlt}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                    />
                    <select
                      className="input-glass pl-12 appearance-none"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                    >
                      <option value="">Select Room</option>
                      {mapNodes
                        .filter((node) => node.type === "room")
                        .map((node) => (
                          <option key={node.id} value={node.label || node.id}>
                            {node.label || node.id}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Building *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faBuilding}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                    />
                    <input
                      type="text"
                      className="input-glass pl-12"
                      placeholder="Building Name"
                      value={formData.building}
                      onChange={(e) =>
                        setFormData({ ...formData, building: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Floor
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faLayerGroup}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                    />
                    <select
                      className="input-glass pl-12 appearance-none"
                      value={formData.floor}
                      onChange={(e) =>
                        setFormData({ ...formData, floor: e.target.value })
                      }
                    >
                      <option value="">Select Floor</option>
                      {availableFloors.map((f) => (
                        <option key={f} value={f}>
                          {f === 0 ? "Ground Floor (0)" : `Floor ${f}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-end">
                <div className="md:col-span-8 grid grid-cols-2 gap-10">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                      Rows *
                    </label>
                    <div className="relative">
                      <FontAwesomeIcon
                        icon={faTh}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                      />
                      <input
                        type="number"
                        min="1"
                        className="input-glass pl-12 font-mono"
                        value={formData.rows}
                        onChange={(e) => {
                          const r = parseInt(e.target.value) || 0;
                          const c = parseInt(formData.cols) || 0;
                          setFormData({
                            ...formData,
                            rows: e.target.value,
                            capacity: r * c,
                          });
                        }}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                      Columns *
                    </label>
                    <div className="relative">
                      <FontAwesomeIcon
                        icon={faTh}
                        className="absolute rotate-90 left-4 top-1/2 -translate-y-1/2 text-white/5"
                      />
                      <input
                        type="number"
                        min="1"
                        className="input-glass pl-12 font-mono"
                        value={formData.cols}
                        onChange={(e) => {
                          const c = parseInt(e.target.value) || 0;
                          const r = parseInt(formData.rows) || 0;
                          setFormData({
                            ...formData,
                            cols: e.target.value,
                            capacity: r * c,
                          });
                        }}
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="md:col-span-4 flex items-center p-8 bg-[var(--primary)]/5 rounded-3xl border border-[var(--primary)]/10 h-24 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)]/10 blur-[50px] pointer-events-none" />
                  <div className="flex-1 relative z-10">
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">
                      Total Capacity
                    </p>
                    <p className="text-4xl font-black text-[var(--primary)] tracking-tighter leading-none">
                      {formData.capacity || 0}{" "}
                      <span className="text-xs font-black text-white/20 tracking-normal ml-1">
                        SEATS
                      </span>
                    </p>
                  </div>
                  <FontAwesomeIcon
                    icon={faChair}
                    className="text-4xl text-[var(--primary)]/10"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
                <button
                  type="submit"
                  className="btn btn-primary px-20 h-16 font-black uppercase tracking-widest text-[12px] shadow-2xl shadow-[var(--primary)]/30"
                >
                  {editingId ? "Update Room" : "Save Room"}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="glass-panel overflow-hidden border-none shadow-2xl">
          <div className="overflow-x-auto">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Room Name</th>
                  <th>Building</th>
                  <th className="text-center">Floor</th>
                  <th className="text-center">Grid Size</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-20 text-center text-[var(--muted)] animate-pulse"
                    >
                      <div className="w-12 h-12 border-4 border-primary/10 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-xs font-medium text-[var(--muted)]">
                        Loading Rooms...
                      </p>
                    </td>
                  </tr>
                ) : filteredRooms.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-20 text-center text-[var(--muted)] opacity-50"
                    >
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 border border-white/5">
                        <FontAwesomeIcon
                          icon={faDoorOpen}
                          className="text-2xl text-[var(--muted)]"
                        />
                      </div>
                      <h3 className="text-lg font-medium text-white mb-1">
                        No Rooms Found
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        Please add a room to get started.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredRooms.map((room) => (
                    <tr key={room._id} className="group">
                      <td>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center transition-colors">
                            <FontAwesomeIcon
                              icon={faMapMarkerAlt}
                              className="text-[var(--primary)] text-sm"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-white text-sm">
                              {room.name}
                            </p>
                            <p className="text-xs font-mono text-[var(--muted)]">
                              ID:{" "}
                              {room._id
                                .substring(room._id.length - 6)
                                .toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <FontAwesomeIcon
                            icon={faBuilding}
                            className="text-xs text-[var(--muted)]"
                          />
                          <span className="text-sm font-medium text-white/80">
                            {room.building}
                          </span>
                        </div>
                      </td>
                      <td className="text-center font-mono">
                        <span className="text-xs font-medium text-[var(--muted)] bg-white/5 px-3 py-1 rounded">
                          {room.floor !== undefined ? room.floor : "G"}
                        </span>
                      </td>
                      <td className="text-center">
                        <div className="flex flex-col items-center">
                          <div className="text-xs font-medium text-[var(--primary)]">
                            {room.capacity} Seats
                          </div>
                          <p className="text-[10px] text-[var(--muted)]">
                            {room.rows} x {room.cols}
                          </p>
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => handleEdit(room)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-[var(--muted)] hover:bg-[var(--primary)] hover:text-white transition-all"
                            title="Edit"
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                          <button
                            onClick={() => handleDelete(room._id)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-[var(--muted)] hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                            title="Delete"
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden opacity-10">
        <div className="absolute top-[20%] left-[-10%] w-[50%] h-[50%] bg-[var(--primary)] blur-[250px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-indigo-600 blur-[200px] rounded-full animate-pulse delay-700" />
      </div>
    </AdminLayout>
  );
};
export default RoomManagement;
