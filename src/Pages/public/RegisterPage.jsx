import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../config/axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBuilding,
  faUser,
  faEnvelope,
  faPhone,
  faLock,
  faChevronRight,
  faUserShield,
  faMapMarkerAlt,
} from "@fortawesome/free-solid-svg-icons";

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    collegeName: "",
    type: "college",
    address: "",
    adminName: "",
    adminEmail: "",
    adminContact: "",
    adminPassword: "",
    confirmPassword: "",
    adminRole: "principal",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.adminPassword !== formData.confirmPassword) {
      setError("Passphrases do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/colleges/register", {
        collegeName: formData.collegeName,
        type: formData.type,
        address: formData.address,
        adminName: formData.adminName,
        adminEmail: formData.adminEmail,
        adminContact: formData.adminContact,
        adminPassword: formData.adminPassword,
        adminRole: formData.adminRole,
      });

      setSuccess(
        `Registration secured! Your Institution ID is: ${response.data?.collegeCode || "N/A"}. Please use your Admin Email to login.`,
      );

      setTimeout(() => {
        navigate("/");
      }, 5000);
    } catch (err) {
      setError(
        err.message || "Registration failed. Please check your network.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 flex items-center justify-center p-4 bg-[var(--background)] relative overflow-hidden">
      {/* Premium Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[var(--primary)]/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[var(--accent)]/10 blur-[120px] rounded-full animate-pulse delay-1000" />
      </div>

      <div className="glass-card w-full max-w-3xl overflow-hidden relative border border-white/10 shadow-2xl shadow-black/50 z-10 animate-fade-in">
        <div className="p-8 md:p-12 relative z-10">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-black text-white tracking-tight mb-2 drop-shadow-md">
              Institution Onboarding
            </h1>
            <p className="text-[var(--muted)] text-sm font-medium tracking-wide uppercase">
              Join the ExamSeatPro ecosystem
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-bold animate-fade-in flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>{" "}
                {error}
              </div>
            )}
            {success && (
              <div className="p-4 bg-[var(--primary)]/10 border border-[var(--primary)]/20 rounded-xl text-[var(--primary)] text-sm font-bold animate-fade-in flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]"></div>{" "}
                {success}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Institution Details */}
              <div className="space-y-6">
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--primary)] border-b border-[var(--primary)]/20 pb-2">
                  Institution Info
                </h3>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                    Institution Type
                  </label>
                  <div className="relative">
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                      className="input-glass bg-none cursor-pointer"
                    >
                      <option
                        value="school"
                        className="bg-[#0f172a] text-white"
                      >
                        Secondary School
                      </option>
                      <option
                        value="college"
                        className="bg-[#0f172a] text-white"
                      >
                        Junior College
                      </option>
                      <option
                        value="university"
                        className="bg-[#0f172a] text-white"
                      >
                        University
                      </option>
                      <option
                        value="institute"
                        className="bg-[#0f172a] text-white"
                      >
                        Technical Institute
                      </option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-white/30">
                      <FontAwesomeIcon
                        icon={faChevronRight}
                        className="rotate-90 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                    Institution Name
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/30 group-focus-within:text-[var(--primary)] transition-colors">
                      <FontAwesomeIcon icon={faBuilding} />
                    </div>
                    <input
                      type="text"
                      value={formData.collegeName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          collegeName: e.target.value,
                        })
                      }
                      required
                      autoComplete="organization"
                      placeholder="e.g. Royal Academy"
                      className="input-glass pl-11"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                    Location Address
                  </label>
                  <div className="relative group">
                    <div className="absolute top-4 left-4 pointer-events-none text-white/30 group-focus-within:text-[var(--primary)] transition-colors">
                      <FontAwesomeIcon icon={faMapMarkerAlt} />
                    </div>
                    <textarea
                      value={formData.address}
                      onChange={(e) =>
                        setFormData({ ...formData, address: e.target.value })
                      }
                      required
                      autoComplete="street-address"
                      placeholder="Full physical address"
                      rows="3"
                      className="input-glass pl-11 resize-none h-auto"
                    />
                  </div>
                </div>
              </div>

              {/* Admin Details */}
              <div className="space-y-6">
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--primary)] border-b border-[var(--primary)]/20 pb-2">
                  Administrative Lead
                </h3>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                    Admin Designation
                  </label>
                  <div className="relative">
                    <select
                      value={formData.adminRole}
                      onChange={(e) =>
                        setFormData({ ...formData, adminRole: e.target.value })
                      }
                      className="input-glass bg-none cursor-pointer"
                    >
                      <option
                        value="principal"
                        className="bg-[#0f172a] text-white"
                      >
                        Principal
                      </option>
                      <option value="hod" className="bg-[#0f172a] text-white">
                        HOD
                      </option>
                      <option value="clerk" className="bg-[#0f172a] text-white">
                        Accountant/Clerk
                      </option>
                      <option value="admin" className="bg-[#0f172a] text-white">
                        System Administrator
                      </option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-white/30">
                      <FontAwesomeIcon
                        icon={faChevronRight}
                        className="rotate-90 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                    Full Name
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/30 group-focus-within:text-[var(--primary)] transition-colors">
                      <FontAwesomeIcon icon={faUser} />
                    </div>
                    <input
                      type="text"
                      value={formData.adminName}
                      onChange={(e) =>
                        setFormData({ ...formData, adminName: e.target.value })
                      }
                      required
                      autoComplete="name"
                      placeholder="Principal / Admin Name"
                      className="input-glass pl-11"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                    Contact Email
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/30 group-focus-within:text-[var(--primary)] transition-colors">
                      <FontAwesomeIcon icon={faEnvelope} />
                    </div>
                    <input
                      type="email"
                      value={formData.adminEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, adminEmail: e.target.value })
                      }
                      required
                      autoComplete="email"
                      placeholder="admin@institution.edu"
                      className="input-glass pl-11"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                  Contact Number
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/30 group-focus-within:text-[var(--primary)] transition-colors">
                    <FontAwesomeIcon icon={faPhone} />
                  </div>
                  <input
                    type="tel"
                    value={formData.adminContact}
                    onChange={(e) =>
                      setFormData({ ...formData, adminContact: e.target.value })
                    }
                    required
                    autoComplete="tel"
                    placeholder="+1 (xxx) xxx-xxxx"
                    className="input-glass pl-11"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                  Account Passphrase
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/30 group-focus-within:text-[var(--primary)] transition-colors">
                    <FontAwesomeIcon icon={faLock} />
                  </div>
                  <input
                    type="password"
                    value={formData.adminPassword}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        adminPassword: e.target.value,
                      })
                    }
                    required
                    autoComplete="new-password"
                    placeholder="Min 8 characters"
                    className="input-glass pl-11"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                Confirm Passphrase
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/30 group-focus-within:text-[var(--primary)] transition-colors">
                  <FontAwesomeIcon icon={faUserShield} />
                </div>
                <input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  required
                  autoComplete="new-password"
                  placeholder="Repeat passphrase"
                  className="input-glass pl-11"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-4.5 text-lg flex items-center justify-center gap-3 transition-transform hover:scale-[1.01] shadow-2xl shadow-[var(--primary)]/20"
            >
              <span className="font-bold uppercase tracking-widest text-sm">
                {loading
                  ? "Establishing Connection..."
                  : "Initialize Institution"}
              </span>
              {!loading && (
                <FontAwesomeIcon
                  icon={faChevronRight}
                  className="text-sm opacity-50"
                />
              )}
            </button>

            <div className="pt-6 text-center border-t border-white/5">
              <p className="text-sm text-[var(--muted)]">
                Already part of the network?{" "}
                <Link
                  to="/"
                  className="text-white hover:text-[var(--primary)] font-bold transition-colors ml-1"
                >
                  Sign In to Portal
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
