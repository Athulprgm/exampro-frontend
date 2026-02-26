import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUsers,
  faSearch,
  faExclamationTriangle,
  faCalendarAlt,
  faClock,
  faBook,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { useAuth } from "../../context/AuthContext";

const StatCard = ({ title, value, icon, color, label }) => (
  <div className="glass-panel p-6 group transition-all hover:scale-[1.02]">
    <div className="flex justify-between items-start mb-4">
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center text-white shadow-lg ${color}`}
      >
        <FontAwesomeIcon icon={icon} className="text-lg" />
      </div>
      <div className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-wider opacity-60">
        Live
      </div>
    </div>
    <div className="space-y-1">
      <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-wider">
        {title}
      </p>
      <div className="flex items-baseline gap-2">
        <h3 className="text-3xl font-bold text-[var(--text-primary)]">
          {value}
        </h3>
        <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">
          {label}
        </span>
      </div>
    </div>
  </div>
);

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [stats, setStats] = useState({
    students: 0,
    exams: 0,
    reports: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [examsData, studentsRes, reportsRes] = await Promise.all([
        api.get("/exams"),
        api.get("/students").catch(() => []),
        api.get("/malpractice").catch(() => []),
      ]);

      setExams(Array.isArray(examsData) ? examsData : examsData.data || []);

      const getCount = (data) =>
        Array.isArray(data) ? data.length : data.data?.length || 0;

      setStats({
        exams: getCount(examsData),
        students: getCount(studentsRes),
        reports: getCount(reportsRes),
      });
    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="py-20 text-center">
          <div className="inline-block w-12 h-12 border-4 border-[var(--primary)]/10 border-t-[var(--primary)] rounded-full animate-spin mb-4"></div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
            Synchronizing Teacher Workspace...
          </p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-10 animate-fade-in max-w-7xl mx-auto">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">
            Teacher <span className="text-[var(--primary)]">Dashboard</span>
          </h1>
          <p className="text-[var(--text-secondary)] text-sm font-medium">
            Welcome back, {user?.username}! Here is your classroom overview.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Total Students"
            value={stats.students}
            label="Enrolled"
            icon={faUsers}
            color="bg-indigo-600"
          />
          <StatCard
            title="Total Exams"
            value={stats.exams}
            label="Scheduled"
            icon={faCalendarAlt}
            color="bg-cyan-600"
          />
          <StatCard
            title="Incidents"
            value={stats.reports}
            label="Reported"
            icon={faExclamationTriangle}
            color="bg-rose-600"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-lg font-bold text-[var(--text-main)] flex items-center gap-2">
              <FontAwesomeIcon
                icon={faBook}
                className="text-[var(--primary)] text-sm"
              />
              Upcoming Examinations
            </h2>
            <div className="space-y-4">
              {exams.length === 0 ? (
                <div className="glass-panel p-10 text-center border-dashed border-2 opacity-50">
                  <p className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-widest">
                    No exams scheduled.
                  </p>
                </div>
              ) : (
                exams.map((exam) => (
                  <div
                    key={exam._id}
                    className="glass-panel p-5 flex flex-col md:flex-row justify-between items-center group hover:border-[var(--primary)]/30 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                        <FontAwesomeIcon icon={faClock} />
                      </div>
                      <div>
                        <h4 className="font-bold text-[var(--text-primary)]">
                          {exam.name}
                        </h4>
                        <p className="text-[10px] text-[var(--text-secondary)] uppercase font-black">
                          {new Date(exam.date).toLocaleDateString()} •{" "}
                          {exam.time}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 md:mt-0 text-[10px] font-black uppercase tracking-widest text-[var(--primary)]">
                      {exam.subject?.name || exam.subject}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Quick Actions
            </h2>
            <div className="space-y-4">
              {[
                {
                  label: "Manage Students",
                  path: "/teacher/students",
                  icon: faUsers,
                  desc: "Check and add student details",
                },
                {
                  label: "Seat Verification",
                  path: "/teacher/verification",
                  icon: faSearch,
                  desc: "Verify student seat placement",
                },
                {
                  label: "Report Malpractice",
                  path: "/teacher/malpractice",
                  icon: faExclamationTriangle,
                  desc: "Submit exam incident reports",
                },
              ].map((action, i) => (
                <Link
                  key={i}
                  to={action.path}
                  className="glass-panel p-5 block group hover:border-[var(--primary)]/50 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center group-hover:bg-[var(--primary)] group-hover:text-white transition-colors">
                      <FontAwesomeIcon icon={action.icon} />
                    </div>
                    <div>
                      <h4 className="font-bold text-[var(--text-primary)] text-sm">
                        {action.label}
                      </h4>
                      <p className="text-[10px] text-[var(--text-secondary)]">
                        {action.desc}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default TeacherDashboard;
