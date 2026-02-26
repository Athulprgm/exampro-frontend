import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBuilding,
  faEdit,
  faTrash,
  faSearch,
  faBan,
  faCheckCircle,
  faEnvelope,
  faPhone,
  faUserShield,
  faExternalLinkAlt,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";
import { useConfirm } from "../../context/ConfirmContext";

const SuperAdminDashboard = () => {
  const confirm = useConfirm();
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewingAdmins, setViewingAdmins] = useState(null); // College ID
  const [adminsList, setAdminsList] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);

  useEffect(() => {
    fetchColleges();
  }, []);

  const fetchColleges = async () => {
    try {
      setLoading(true);
      const res = await api.get("/super-admin/colleges");
      setColleges(res.data || []);
    } catch (error) {
      toast.error("Failed to load colleges");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (college) => {
    try {
      const newStatus = !college.isActive;
      await api.put(`/super-admin/colleges/${college._id}`, {
        isActive: newStatus,
      });
      toast.success(`College ${newStatus ? "Activated" : "Terminated"}`);
      fetchColleges();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    const isConfirmed = await confirm({
      title: "Are you sure?",
      message:
        "Do you really want to delete this college and ALL its associated data? This process cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!isConfirmed) return;
    try {
      await api.delete(`/super-admin/colleges/${id}`);
      toast.success("College and associated data purged");
      fetchColleges();
    } catch (error) {
      toast.error("Purge failed");
    }
  };

  const fetchAdmins = async (collegeId) => {
    try {
      setAdminLoading(true);
      setViewingAdmins(collegeId);
      const res = await api.get(`/super-admin/colleges/${collegeId}/admins`);
      setAdminsList(res.data || []);
    } catch (error) {
      toast.error("Failed to load admins");
    } finally {
      setAdminLoading(false);
    }
  };

  const filteredColleges = colleges.filter(
    (c) =>
      c.collegeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.collegeCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.adminEmail?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <AdminLayout>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-black text-[var(--text-main)] tracking-tight">
              Network <span className="text-[var(--primary)]">Control</span>
            </h1>
            <p className="text-[var(--text-muted)] font-medium mt-1">
              Global management of institutional nodes and administrative leads.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <FontAwesomeIcon
              icon={faSearch}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20"
            />
            <input
              type="text"
              placeholder="Filter institutions..."
              className="input-glass pl-11 h-12 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Stats Summary (Optional UI element for SuperAdmin) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6 border-l-4 border-[var(--primary)]">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">
                  Total Nodes
                </p>
                <h3 className="text-3xl font-black text-[var(--text-main)] mt-1">
                  {colleges.length}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)]">
                <FontAwesomeIcon icon={faBuilding} />
              </div>
            </div>
          </div>
          <div className="glass-panel p-6 border-l-4 border-emerald-500">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">
                  Active Links
                </p>
                <h3 className="text-3xl font-black text-[var(--text-main)] mt-1">
                  {colleges.filter((c) => c.isActive).length}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <FontAwesomeIcon icon={faCheckCircle} />
              </div>
            </div>
          </div>
          <div className="glass-panel p-6 border-l-4 border-rose-500">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">
                  Terminated
                </p>
                <h3 className="text-3xl font-black text-[var(--text-main)] mt-1">
                  {colleges.filter((c) => !c.isActive).length}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500">
                <FontAwesomeIcon icon={faBan} />
              </div>
            </div>
          </div>
        </div>

        {/* Colleges Table */}
        <div className="glass-panel overflow-hidden border border-white/5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-white/[0.02] border-b border-white/5">
                  <th className="py-5 px-6 text-left text-[10px] font-black text-[var(--primary)] uppercase tracking-[0.2em]">
                    Institutional ID
                  </th>
                  <th className="py-5 px-6 text-left text-[10px] font-black text-white uppercase tracking-[0.2em]">
                    Entity Details
                  </th>
                  <th className="py-5 px-6 text-left text-[10px] font-black text-white uppercase tracking-[0.2em]">
                    Primary Admin
                  </th>
                  <th className="py-5 px-6 text-center text-[10px] font-black text-white uppercase tracking-[0.2em]">
                    Status
                  </th>
                  <th className="py-5 px-6 text-center text-[10px] font-black text-white uppercase tracking-[0.2em]">
                    Operations
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {loading ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-20 text-center text-[var(--text-muted)]"
                    >
                      Scanning network nodes...
                    </td>
                  </tr>
                ) : filteredColleges.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-20 text-center text-[var(--text-muted)]"
                    >
                      No institutions found matching criteria.
                    </td>
                  </tr>
                ) : (
                  filteredColleges.map((college) => (
                    <tr
                      key={college._id}
                      className="hover:bg-white/[0.01] transition-colors group"
                    >
                      <td className="py-5 px-6">
                        <span className="font-mono font-bold text-[var(--primary)] bg-[var(--primary)]/5 px-2 py-1 rounded">
                          {college.collegeCode}
                        </span>
                      </td>
                      <td className="py-5 px-6">
                        <div>
                          <p className="font-black text-[var(--text-main)] mb-0.5">
                            {college.collegeName}
                          </p>
                          <p className="text-[10px] text-[var(--text-muted)] uppercase font-bold tracking-wider">
                            {college.type} • {college.address}
                          </p>
                        </div>
                      </td>
                      <td className="py-5 px-6">
                        <div className="space-y-1">
                          <p className="font-bold text-[var(--text-main)] flex items-center gap-2">
                            <FontAwesomeIcon
                              icon={faUserShield}
                              className="text-xs text-[var(--primary)]"
                            />
                            {college.adminName}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-2">
                            <FontAwesomeIcon
                              icon={faEnvelope}
                              className="text-[10px]"
                            />
                            {college.adminEmail}
                          </p>
                        </div>
                      </td>
                      <td className="py-5 px-6 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            college.isActive
                              ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                              : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                          }`}
                        >
                          {college.isActive ? "Active" : "Terminated"}
                        </span>
                      </td>
                      <td className="py-5 px-6">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => handleToggleStatus(college)}
                            className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all ${
                              college.isActive
                                ? "text-rose-500 hover:bg-rose-500/10"
                                : "text-emerald-500 hover:bg-emerald-500/10"
                            }`}
                            title={
                              college.isActive
                                ? "Terminate Access"
                                : "Restore Access"
                            }
                          >
                            <FontAwesomeIcon
                              icon={college.isActive ? faBan : faCheckCircle}
                            />
                          </button>
                          <button
                            onClick={() => fetchAdmins(college._id)}
                            className="w-9 h-9 flex items-center justify-center text-[var(--primary)] hover:bg-[var(--primary)]/10 rounded-xl transition-all"
                            title="View All Admins"
                          >
                            <FontAwesomeIcon icon={faExternalLinkAlt} />
                          </button>
                          <button
                            onClick={() => handleDelete(college._id)}
                            className="w-9 h-9 flex items-center justify-center text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                            title="Purge Node"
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

        {/* Admins Modal / Detail View (Simple list for now) */}
        {viewingAdmins && (
          <div className="glass-panel p-8 animate-fade-in relative">
            <button
              onClick={() => setViewingAdmins(null)}
              className="absolute top-6 right-6 text-[var(--text-muted)] hover:text-white"
            >
              Close [x]
            </button>
            <h3 className="text-xl font-black text-[var(--text-main)] mb-6">
              Administrative Stream for Entity
            </h3>

            {adminLoading ? (
              <p className="text-[var(--text-muted)] py-4">
                Synchronizing admin data...
              </p>
            ) : adminsList.length === 0 ? (
              <p className="text-[var(--text-muted)] py-4">
                No secondary admins detected for this node.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {adminsList.map((admin) => (
                  <div
                    key={admin._id}
                    className="p-4 bg-white/5 rounded-2xl border border-white/5"
                  >
                    <p className="font-bold text-white">{admin.username}</p>
                    <p className="text-xs text-[var(--text-muted)] uppercase tracking-tighter mt-1">
                      {admin.adminRole} • {admin.email}
                    </p>
                    <p className="text-[10px] text-[var(--primary)] mt-2 font-mono">
                      ID: {admin._id}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default SuperAdminDashboard;
