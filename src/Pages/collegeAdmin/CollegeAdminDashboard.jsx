import { useState, useEffect } from "react";
import api from "../../config/axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBuilding,
  faUsers,
  faClipboardList,
  faChalkboardTeacher,
  faLayerGroup,
  faPlus,
  faSearch,
  faChartLine,
  faDatabase,
  faShieldAlt,
  faExclamationTriangle,
  faArrowRight,
  faCheckCircle,
  faTachometerAlt,
  faMicrochip,
  faBell,
  faFingerprint,
} from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout";

const StatCard = ({ title, value, icon, color, label, trend }) => (
  <div className="glass-panel p-6 group transition-all duration-500 hover:scale-[1.02] relative overflow-hidden animate-scale-in border border-white/5 hover:border-[var(--primary)]/30">
    <div
      className={`absolute -right-4 -top-4 w-32 h-32 blur-[60px] opacity-10 transition-opacity group-hover:opacity-20 ${color}`}
    />

    <div className="flex justify-between items-start mb-6 relative z-10">
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg transition-all transform group-hover:rotate-12 ${color} bg-opacity-90 backdrop-blur-sm ring-1 ring-white/10`}
      >
        <FontAwesomeIcon icon={icon} className="text-lg" />
      </div>
    </div>
    <div className="space-y-1 relative z-10">
      <p className="text-[var(--text-muted)] text-[10px] font-black uppercase tracking-[0.2em]">
        {title}
      </p>
      <div className="flex items-baseline gap-2">
        <h3 className="text-4xl font-black text-white tracking-tighter group-hover:text-[var(--primary)] transition-colors drop-shadow-lg scale-y-110 origin-bottom">
          {value}
        </h3>
        <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-widest opacity-60">
          {label}
        </span>
      </div>
    </div>
  </div>
);

const CollegeAdminDashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    departments: 0,
    exams: 0,
    rooms: 0,
    malpractice: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentIncidents, setRecentIncidents] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const results = await Promise.allSettled([
        api.get("/students"),
        api.get("/teachers"),
        api.get("/departments"),
        api.get("/exams"),
        api.get("/rooms"),
        api.get("/malpractice"),
      ]);

      const getCount = (res) => {
        if (res.status === "fulfilled") {
          const data = res.value;
          return Array.isArray(data) ? data.length : data.data?.length || 0;
        }
        return 0;
      };

      setStats({
        students: getCount(results[0]),
        teachers: getCount(results[1]),
        departments: getCount(results[2]),
        exams: getCount(results[3]),
        rooms: getCount(results[4]),
        malpractice: getCount(results[5]),
      });

      if (results[5].status === "fulfilled") {
        const malData = results[5].value;
        const incidents = Array.isArray(malData) ? malData : malData.data || [];

        setRecentIncidents(incidents.slice(0, 3));
      }
    } catch (error) {
      console.error("Dashboard Sync Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="py-20 text-center animate-fade-in">
          <div className="inline-block w-16 h-16 border-4 border-[var(--primary)]/10 border-t-[var(--primary)] rounded-[2rem] animate-spin mb-6 shadow-xl shadow-[var(--primary)]/10"></div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Loading Dashboard...
          </p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-12 animate-fade-in max-w-7xl mx-auto pb-20 text-[var(--foreground)]">
        <header className="flex flex-col md:flex-row justify-between items-end md:items-center gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] shadow-inner border border-[var(--primary)]/20">
                <FontAwesomeIcon icon={faTachometerAlt} className="text-xl" />
              </div>
              <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tighter">
                Admin <span className="text-[var(--primary)]">Dashboard</span>
              </h1>
            </div>
            <p className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-widest mt-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]/50" />
              Overview of college administration activities.
            </p>
          </div>
          <div className="flex gap-4">
            <div className="glass-panel px-6 py-2.5 border-emerald-500/10 bg-emerald-500/5 flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                System Online
              </span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <StatCard
            title="Students"
            value={stats.students}
            label="Total"
            icon={faUsers}
            color="bg-sky-500"
          />
          <StatCard
            title="Teachers"
            value={stats.teachers}
            label="Active"
            icon={faChalkboardTeacher}
            color="bg-violet-500"
          />
          <StatCard
            title="Exams"
            value={stats.exams}
            label="Scheduled"
            icon={faClipboardList}
            color="bg-[var(--accent)]"
          />
          <StatCard
            title="Malpractice"
            value={stats.malpractice}
            label="Reports"
            icon={faShieldAlt}
            color="bg-rose-600"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-10">
            <div className="flex justify-between items-center">
              <h2 className="text-xs font-black uppercase tracking-widest text-white/30 flex items-center gap-3">
                <FontAwesomeIcon icon={faShieldAlt} className="text-rose-500" />
                Recent Alerts
              </h2>
              <Link
                to="/admin/malpractice"
                className="text-[10px] font-black uppercase tracking-widest text-[var(--primary)] hover:brightness-110 flex items-center gap-2 group"
              >
                View All
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
            </div>

            <div className="space-y-4">
              {recentIncidents.length === 0 ? (
                <div className="glass-panel p-20 text-center border-dashed border-2 border-white/5 opacity-40 group hover:opacity-100 transition-opacity">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-4xl text-emerald-500"
                    />
                  </div>
                  <p className="text-xs font-black uppercase tracking-widest text-white/60">
                    No recent malpractice alerts.
                  </p>
                </div>
              ) : (
                recentIncidents.map((incident, i) => (
                  <div
                    key={i}
                    className="glass-panel p-6 flex flex-col md:flex-row justify-between items-center group hover:bg-white/[0.04] transition-all border-l-4 border-l-rose-500/40 hover:border-l-rose-500"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-2xl bg-rose-500/5 text-rose-500 flex items-center justify-center border border-rose-500/10 shadow-inner group-hover:scale-110 transition-transform">
                        <FontAwesomeIcon
                          icon={faExclamationTriangle}
                          className="text-xl"
                        />
                      </div>
                      <div>
                        <h4 className="font-bold text-white group-hover:text-rose-400 transition-colors uppercase tracking-tight text-lg leading-tight">
                          {incident.student?.username || "Unknown Student"}
                        </h4>
                        <p className="text-[10px] text-[var(--muted)] font-black uppercase tracking-widest mt-1.5 flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-500 border border-rose-500/10">
                            {incident.severity || "Notice"}
                          </span>
                          <span className="opacity-20">•</span>
                          <span>
                            {new Date(incident.createdAt).toLocaleDateString()}
                          </span>
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/admin/malpractice"
                      className="mt-6 md:mt-0 px-8 py-3 rounded-xl bg-[#0b1120] border border-white/5 text-[10px] font-black uppercase tracking-widest text-white/40 group-hover:text-white group-hover:border-[var(--primary)] group-hover:bg-[var(--primary)] shadow-xl transition-all"
                    >
                      Details
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-10">
            <h2 className="text-xs font-black uppercase tracking-widest text-white/30 flex items-center gap-3">
              <FontAwesomeIcon
                icon={faMicrochip}
                className="text-[var(--primary)]"
              />
              Quick Access
            </h2>
            <div className="grid grid-cols-1 gap-5">
              {[
                {
                  title: "Manage Students",
                  path: "/admin/students",
                  icon: faUsers,
                  desc: "Add or edit students",
                },
                {
                  title: "Manage Exams",
                  path: "/admin/exams",
                  icon: faClipboardList,
                  desc: "Schedule and manage exams",
                },
                {
                  title: "Manage Rooms",
                  path: "/admin/rooms",
                  icon: faBuilding,
                  desc: "Manage building and rooms",
                },
                {
                  title: "Manage Teachers",
                  path: "/admin/teachers",
                  icon: faChalkboardTeacher,
                  desc: "Add or edit teachers",
                },
              ].map((action, i) => (
                <Link
                  key={i}
                  to={action.path}
                  className="glass-panel p-6 block group hover:border-[var(--primary)]/50 transition-all relative overflow-hidden group shadow-xl"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)]/5 blur-[50px] -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="flex items-center gap-6 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-[var(--primary)]/5 text-[var(--primary)] flex items-center justify-center group-hover:bg-[var(--primary)] group-hover:text-white transition-all transform group-hover:scale-110 shadow-inner border border-[var(--primary)]/10">
                      <FontAwesomeIcon icon={action.icon} className="text-xl" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base uppercase tracking-tight group-hover:text-[var(--primary)] transition-colors">
                        {action.title}
                      </h3>
                      <p className="text-[9px] font-black text-white/20 uppercase tracking-widest mt-1 group-hover:text-white/40 transition-colors">
                        {action.desc}
                      </p>
                    </div>
                    <FontAwesomeIcon
                      icon={faArrowRight}
                      className="ml-auto text-white/5 group-hover:text-[var(--primary)] group-hover:translate-x-1 transition-all"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Backdrop Glow */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden opacity-10">
        <div className="absolute top-[10%] left-[-10%] w-[50%] h-[50%] bg-[var(--primary)] blur-[250px] rounded-full animate-pulse" />
        <div className="absolute bottom-[20%] right-[-5%] w-[40%] h-[40%] bg-[var(--accent)] blur-[200px] rounded-full animate-pulse delay-700" />
      </div>
    </AdminLayout>
  );
};

export default CollegeAdminDashboard;
