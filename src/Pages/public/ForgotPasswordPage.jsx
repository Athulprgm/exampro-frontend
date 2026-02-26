import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../config/axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faChevronLeft,
  faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";

const ForgotPasswordPage = () => {
  const [formData, setFormData] = useState({ username: "", email: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await api.post("/auth/forgot-password", formData);
      setSuccess("If an account exists, a password reset email has been sent.");
    } catch (err) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--background)]">
      <div className="glass-card w-full max-w-md overflow-hidden relative">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />

        <div className="p-10 relative z-10">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black bg-gradient-to-r from-white to-primary bg-clip-text text-transparent mb-2">
              Recover Access
            </h1>
            <p className="text-[var(--muted)]">We'll help you get back in</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl text-primary text-sm flex items-start gap-3">
                <FontAwesomeIcon icon={faCircleCheck} className="mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--muted)] ml-1">
                Identification
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/30 group-focus-within:text-primary transition-colors">
                  <FontAwesomeIcon icon={faEnvelope} />
                </div>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  required
                  placeholder="Enter your registered ID or Email"
                  className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all text-white placeholder:text-white/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-4 mt-2 flex items-center justify-center gap-2 font-bold"
            >
              {loading ? "Processing..." : "Continue to Recovery"}
            </button>

            <div className="pt-6 text-center border-t border-white/5">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-white transition-colors"
              >
                <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
                Back to Sign In
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
