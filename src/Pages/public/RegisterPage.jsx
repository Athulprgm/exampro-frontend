import { useState, useEffect } from "react";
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
  faShieldAlt,
  faBolt,
  faEye,
  faEyeSlash,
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
  const [mounted, setMounted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.adminPassword !== formData.confirmPassword) {
      setError("Passwords do not match");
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
        `Registration successful! Your Institution ID is: ${response.data?.collegeCode || "N/A"}. Please use your Admin Email to login.`,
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
    <div className="min-h-screen py-10 w-full flex items-center justify-center relative overflow-x-hidden bg-[var(--background)]">
      {/* Background Image with Overlay */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 scale-105"
        style={{
          backgroundImage: "url('/image.png')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 to-black/50 backdrop-blur-[2px]"></div>
      </div>

      {/* Ambient Lighting */}
      <div className="fixed top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[var(--primary)]/20 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="fixed bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-[var(--accent)]/20 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />

      <div
        className={`relative z-10 w-full max-w-7xl mx-auto p-6 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-12 transition-all duration-1000 transform ${mounted ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"}`}
      >
        {/* Left Side: Branding & Info */}
        <div className="w-full lg:w-[45%] flex flex-col justify-center text-left space-y-8 sticky top-10">
          <div className="inline-block">
            <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md w-max shadow-lg shadow-[var(--primary)]/10 animate-fade-in">
              <FontAwesomeIcon
                icon={faShieldAlt}
                className="text-[var(--primary)]"
              />
              <span className="text-xs font-bold tracking-widest text-[var(--text-secondary)] uppercase">
                Join Network
              </span>
            </div>
          </div>

          <h1 className="text-5xl lg:text-7xl font-black text-white leading-tight drop-shadow-2xl">
            Register{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
              Institution
            </span>
          </h1>

          <p className="text-lg text-gray-300 font-medium max-w-lg leading-relaxed shadow-sm">
            Create an account for your institution to start managing
            examinations seamlessly. Efficiently handle seating, monitor
            processes, and ensure security.
          </p>

          <div className="flex items-center gap-6 pt-4 text-sm text-gray-400 font-medium">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon
                icon={faBolt}
                className="text-[var(--warning)]"
              />
              Quick Setup
            </div>
            <div className="flex items-center gap-2">
              <FontAwesomeIcon
                icon={faBuilding}
                className="text-[var(--success)]"
              />
              Any Institution
            </div>
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <div className="w-full lg:w-[55%]">
          <div className="glass-panel relative overflow-hidden p-8 md:p-10 border border-white/10 shadow-2xl rounded-3xl bg-[#12121a]/80 backdrop-blur-2xl">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]"></div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">
                Institution Details
              </h2>
              <p className="text-sm text-gray-400">
                Please provide valid information to set up your account
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-bold flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>{" "}
                  {error}
                </div>
              )}
              {success && (
                <div className="p-4 bg-[var(--primary)]/10 border border-[var(--primary)]/20 rounded-xl text-[var(--primary)] text-sm font-bold flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]"></div>{" "}
                  {success}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Institution Info */}
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                      Institution Type
                    </label>
                    <div className="relative">
                      <select
                        value={formData.type}
                        onChange={(e) =>
                          setFormData({ ...formData, type: e.target.value })
                        }
                        className="w-full h-12 bg-black/40 text-white border border-white/10 rounded-xl px-4 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all duration-300 outline-none appearance-none cursor-pointer"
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
                      <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-500">
                        <FontAwesomeIcon
                          icon={faChevronRight}
                          className="rotate-90 text-[10px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                      Institution Name
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[var(--primary)] transition-colors">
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
                        placeholder="e.g. Royal Academy"
                        className="w-full h-12 bg-black/40 text-white border border-white/10 rounded-xl pl-11 pr-4 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all duration-300 outline-none placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                      Location Address
                    </label>
                    <div className="relative group">
                      <div className="absolute top-4 left-4 pointer-events-none text-gray-500 group-focus-within:text-[var(--primary)] transition-colors">
                        <FontAwesomeIcon icon={faMapMarkerAlt} />
                      </div>
                      <textarea
                        value={formData.address}
                        onChange={(e) =>
                          setFormData({ ...formData, address: e.target.value })
                        }
                        required
                        placeholder="Full physical address"
                        rows="4"
                        className="w-full bg-black/40 text-white border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all duration-300 outline-none placeholder-gray-500 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Admin Info */}
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                      Admin Designation
                    </label>
                    <div className="relative">
                      <select
                        value={formData.adminRole}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            adminRole: e.target.value,
                          })
                        }
                        className="w-full h-12 bg-black/40 text-white border border-white/10 rounded-xl px-4 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all duration-300 outline-none appearance-none cursor-pointer"
                      >
                        <option
                          value="principal"
                          className="bg-[#0f172a] text-white"
                        >
                          Principal
                        </option>
                        <option value="hod" className="bg-[#0f172a] text-white">
                          Head of Department
                        </option>
                        <option
                          value="clerk"
                          className="bg-[#0f172a] text-white"
                        >
                          Accountant / Clerk
                        </option>
                        <option
                          value="admin"
                          className="bg-[#0f172a] text-white"
                        >
                          System Admin
                        </option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-500">
                        <FontAwesomeIcon
                          icon={faChevronRight}
                          className="rotate-90 text-[10px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                      Admin Full Name
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[var(--primary)] transition-colors">
                        <FontAwesomeIcon icon={faUser} />
                      </div>
                      <input
                        type="text"
                        value={formData.adminName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            adminName: e.target.value,
                          })
                        }
                        required
                        placeholder="Admin Name"
                        className="w-full h-12 bg-black/40 text-white border border-white/10 rounded-xl pl-11 pr-4 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all duration-300 outline-none placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                      Admin Email
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[var(--primary)] transition-colors">
                        <FontAwesomeIcon icon={faEnvelope} />
                      </div>
                      <input
                        type="email"
                        value={formData.adminEmail}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            adminEmail: e.target.value,
                          })
                        }
                        required
                        placeholder="admin@institution.edu"
                        className="w-full h-12 bg-black/40 text-white border border-white/10 rounded-xl pl-11 pr-4 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all duration-300 outline-none placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                      Contact Number
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[var(--primary)] transition-colors">
                        <FontAwesomeIcon icon={faPhone} />
                      </div>
                      <input
                        type="tel"
                        value={formData.adminContact}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            adminContact: e.target.value,
                          })
                        }
                        required
                        placeholder="+1 (xxx) xxx-xxxx"
                        className="w-full h-12 bg-black/40 text-white border border-white/10 rounded-xl pl-11 pr-4 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all duration-300 outline-none placeholder-gray-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                    Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[var(--primary)] transition-colors">
                      <FontAwesomeIcon icon={faLock} />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={formData.adminPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          adminPassword: e.target.value,
                        })
                      }
                      required
                      placeholder="Min 8 characters"
                      className="w-full h-12 bg-black/40 text-white border border-white/10 rounded-xl pl-11 pr-12 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all duration-300 outline-none placeholder-gray-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-white focus:outline-none transition-colors duration-300"
                    >
                      <FontAwesomeIcon
                        icon={showPassword ? faEyeSlash : faEye}
                      />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[var(--primary)] transition-colors">
                      <FontAwesomeIcon icon={faUserShield} />
                    </div>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          confirmPassword: e.target.value,
                        })
                      }
                      required
                      placeholder="Repeat password"
                      className="w-full h-12 bg-black/40 text-white border border-white/10 rounded-xl pl-11 pr-12 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all duration-300 outline-none placeholder-gray-500"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-white focus:outline-none transition-colors duration-300"
                    >
                      <FontAwesomeIcon
                        icon={showConfirmPassword ? faEyeSlash : faEye}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 mt-8 bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white font-bold text-sm tracking-wider uppercase rounded-xl transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 hover:shadow-[0_0_20px_rgba(124,58,237,0.4)] transform hover:-translate-y-1"
              >
                {loading ? (
                  <>
                    <FontAwesomeIcon icon={faLock} className="animate-pulse" />
                    Registering institution...
                  </>
                ) : (
                  <>
                    Create Account
                    <FontAwesomeIcon
                      icon={faChevronRight}
                      className="text-[10px]"
                    />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/10 text-center">
              <p className="text-sm text-gray-400">
                Already registered?{" "}
                <Link
                  to="/"
                  className="text-white hover:text-[var(--primary)] font-semibold transition-colors ml-1 border-b border-transparent hover:border-[var(--primary)] pb-0.5"
                >
                  Login to Account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
