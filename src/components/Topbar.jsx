import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUserShield,
  faBuilding,
  faTimes,
  faEnvelope,
  faPhone,
  faSignOutAlt,
  faEdit,
  faUserGraduate,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../config/axios";

const Topbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [collegeName, setCollegeName] = useState("");

  useEffect(() => {
    if (!user) return;

    if (user.collegeName) {
      setCollegeName(user.collegeName);
      return;
    }

    if (user.college?.collegeName) {
      setCollegeName(user.college.collegeName);
      return;
    }

    if (typeof user.college === "string") {
      fetchCollege(user.college);
    }
  }, [user]);

  const fetchCollege = async (id) => {
    try {
      const res = await api.get(`/colleges/${id}`);
      setCollegeName(res.data?.collegeName || "");
    } catch (err) {
      console.error("Failed to fetch college name");
    }
  };

  const handleEditProfile = () => {
    setShowProfile(false);
    if (user?.role === "superadmin") {
      navigate("/super-admin/profile");
    } else if (user?.role === "student") {
      navigate("/student/profile");
    } else if (user?.role === "teacher") {
      navigate("/teacher/profile");
    } else {
      navigate("/admin/settings");
    }
  };

  return (
    <>
      <header className="glass-navbar mb-6 rounded-b-3xl mx-4 mt-2 !border-x border-[var(--border)] shadow-sm flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <h1 className="text-xl font-black text-[var(--text-primary)] uppercase tracking-tight leading-none">
              {window.location.pathname.split("/").pop().replace(/-/g, " ") ||
                "Dashboard"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 md:gap-6">
          <div
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-3 group cursor-pointer hover:opacity-100 transition-all"
          >
            <div className="text-right hidden md:block max-w-[160px]">
              <p className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-wider mb-0.5">
                {user?.role === "superadmin" ? "System Admin" : "Welcome back"}
              </p>
              <p className="text-sm font-black text-[var(--text-primary)] transition-colors group-hover:text-[var(--primary)] tracking-tight leading-none whitespace-nowrap overflow-hidden text-ellipsis">
                {user?.role === "superadmin"
                  ? "Administrator"
                  : user?.role === "teacher" || user?.role === "student"
                    ? user?.username
                    : collegeName}
              </p>
            </div>

            <div className="relative">
              <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-[var(--border)] bg-[var(--card)] p-0.5 group-hover:border-[var(--primary)] transition-all shadow-[var(--shadow-soft)] flex items-center justify-center ring-2 ring-transparent group-hover:ring-[var(--primary)]/20">
                {user?.photo ? (
                  <img
                    src={
                      user.photo.startsWith("http")
                        ? user.photo
                        : user.photo.startsWith("/uploads/")
                          ? user.photo
                          : `/uploads/${user.photo}`
                    }
                    alt="Profile"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : user?.role === "superadmin" ? (
                  <div className="w-full h-full bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-black text-xs">
                    <FontAwesomeIcon icon={faUserShield} />
                  </div>
                ) : (
                  <img
                    src={`https://ui-avatars.com/api/?name=${collegeName || user?.username}&background=random&color=fff&bold=true`}
                    alt="Profile"
                    className="w-full h-full rounded-full object-cover"
                  />
                )}
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[var(--success)] border-2 border-[var(--card)]"></div>
            </div>
          </div>
        </div>
      </header>

      {/* Profile/System Modal Overlay */}
      {showProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setShowProfile(false)}
          ></div>
          <div className="glass-panel w-full max-w-md animate-scale-in relative z-10 overflow-hidden border border-[var(--border)] shadow-2xl">
            {/* Header Background */}
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-[var(--primary)]/20 to-[var(--accent)]/10 z-0"></div>

            <div className="relative z-10 p-6">
              <div className="flex justify-end mb-4">
                <button
                  onClick={() => setShowProfile(false)}
                  className="w-8 h-8 rounded-full bg-[var(--background-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--primary)] hover:bg-[var(--background)] transition-all"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>

              <div className="flex flex-col items-center -mt-8">
                <div
                  className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl border-4 border-[var(--card)]
                        ${
                          user?.role === "superadmin"
                            ? "bg-gradient-to-br from-amber-400 to-amber-600 text-black"
                            : "bg-[var(--primary)] text-white"
                        }`}
                >
                  {user?.photo ? (
                    <img
                      src={
                        user.photo.startsWith("http")
                          ? user.photo
                          : user.photo.startsWith("/uploads/")
                            ? user.photo
                            : `/uploads/${user.photo}`
                      }
                      alt="Profile"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <FontAwesomeIcon
                      icon={
                        user?.role === "superadmin"
                          ? faUserShield
                          : user?.role === "student"
                            ? faUserGraduate
                            : faBuilding
                      }
                      size="2x"
                    />
                  )}
                </div>

                <h3 className="text-xl font-bold text-[var(--text-primary)] tracking-tight mt-4 text-center">
                  {user?.role === "superadmin"
                    ? "System Administrator"
                    : user?.role === "student" || user?.role === "teacher"
                      ? user?.username
                      : collegeName || user?.college?.collegeName || "N/A"}
                </h3>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--primary)] bg-[var(--primary)]/10 px-3 py-1 rounded-full mt-2">
                  {user?.role || "User"}
                </p>
              </div>

              <div className="space-y-3 mt-8">
                <div className="flex items-center gap-4 p-3 rounded-2xl bg-[var(--background-secondary)] border border-[var(--border)] hover:bg-[var(--background-hover)] transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-[var(--card)] flex items-center justify-center text-[var(--text-muted)] shadow-sm">
                    <FontAwesomeIcon icon={faEnvelope} />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                      Email
                    </p>
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-3 rounded-2xl bg-[var(--background-secondary)] border border-[var(--border)] hover:bg-[var(--background-hover)] transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-[var(--card)] flex items-center justify-center text-[var(--text-muted)] shadow-sm">
                    <FontAwesomeIcon icon={faPhone} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                      Contact
                    </p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {user?.contactNumber || "N/A"}
                    </p>
                  </div>
                </div>

                {user?.role !== "superadmin" && (
                  <div className="flex items-center gap-4 p-3 rounded-2xl bg-[var(--background-secondary)] border border-[var(--border)] hover:bg-[var(--background-hover)] transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-[var(--card)] flex items-center justify-center text-[var(--text-muted)] shadow-sm">
                      <FontAwesomeIcon icon={faBuilding} />
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                        College
                      </p>
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {collegeName || "N/A"}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 mt-8">
                <button
                  onClick={handleEditProfile}
                  className="btn h-11 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--background-hover)] text-[var(--text-primary)] font-semibold text-xs flex items-center justify-center gap-2 group shadow-sm"
                >
                  <FontAwesomeIcon
                    icon={faEdit}
                    className="group-hover:text-[var(--primary)] transition-colors"
                  />
                  Edit Profile
                </button>
                <button
                  onClick={logout}
                  className="btn h-11 rounded-xl bg-[var(--error)]/10 text-[var(--error)] border border-[var(--error)]/20 hover:bg-[var(--error)] hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <FontAwesomeIcon icon={faSignOutAlt} />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Topbar;
