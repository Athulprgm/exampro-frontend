import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faExclamationTriangle,
  faSearch,
  faCalendarAlt,
  faAlignLeft,
  faCloudUploadAlt,
  faTimes,
  faUserGraduate,
  faIdCard,
  faEnvelope,
  faBuilding,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";

const AddMalpractice = () => {
  const [exams, setExams] = useState([]);
  const [formData, setFormData] = useState({
    studentRegNo: "",
    examId: "",
    description: "",
    images: [],
  });
  const [studentDetails, setStudentDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const data = await api.get("/exams");
      setExams(Array.isArray(data) ? data : data.data || []);
    } catch (error) {
      console.error("Error fetching exams:", error);
    }
  };

  const handleSearchStudent = async () => {
    if (!formData.studentRegNo) return;
    setSearching(true);
    try {
      const result = await api.get(
        `/malpractice/search?identifier=${formData.studentRegNo}`,
      );
      setStudentDetails(result);
      toast.success("Student profile synchronized.");
    } catch (error) {
      toast.error("Resource not found in database.");
      setStudentDetails(null);
    } finally {
      setSearching(false);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files).slice(0, 2);
    if (files.length > 2) {
      toast.error("Evidence limit: 2 files maximum.");
      return;
    }

    const currentImages = [...formData.images];

    files.forEach((file) => {
      if (currentImages.length >= 2) return;
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, reader.result].slice(0, 2),
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!studentDetails) {
      toast.error("Integrity protocol: Student must be identified.");
      return;
    }
    if (formData.images.length === 0) {
      toast.error("Verification error: Evidence required.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/malpractice", {
        studentId: studentDetails._id,
        examId: formData.examId,
        description: formData.description,
        images: formData.images,
      });
      toast.success("Incident record successfully committed.");
      setFormData({
        studentRegNo: "",
        examId: "",
        description: "",
        images: [],
      });
      setStudentDetails(null);
    } catch (error) {
      toast.error(error.message || "Record persistence failure.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8 animate-fade-in max-w-5xl mx-auto pb-20">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)]">
                <FontAwesomeIcon icon={faExclamationTriangle} />
              </div>
              <h1 className="text-3xl font-bold text-[var(--text-main)]">
                Report <span className="text-rose-500">Malpractice</span>
              </h1>
            </div>
            <p className="text-[var(--text-muted)] text-sm font-medium ml-1">
              Initialize formal incident documentation and evidence collection.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Form Area */}
          <div className="lg:col-span-12 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Step 1: Student Identity */}
              <div className="glass-panel p-8 border-white/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 blur-[80px] -mr-32 -mt-32 transition-opacity group-hover:opacity-100 opacity-50" />

                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[var(--primary)] mb-6 flex items-center gap-2">
                  <FontAwesomeIcon icon={faSearch} className="text-[10px]" />
                  Protocol Step 01: Identification
                </h3>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text-muted)] ml-1">
                      Registration / Admission Identity
                    </label>
                    <div className="relative flex gap-3">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20">
                        <FontAwesomeIcon icon={faIdCard} />
                      </div>
                      <input
                        type="text"
                        value={formData.studentRegNo}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            studentRegNo: e.target.value,
                          })
                        }
                        placeholder="Search student identity..."
                        className="input-glass pl-12 h-14 flex-1 text-base font-bold tracking-tight"
                      />
                      <button
                        type="button"
                        onClick={handleSearchStudent}
                        disabled={searching || !formData.studentRegNo}
                        className="btn btn-primary px-8 h-14 font-black uppercase tracking-widest text-[10px] shadow-lg shadow-[var(--primary)]/20"
                      >
                        {searching ? (
                          <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        ) : (
                          "Verify Identity"
                        )}
                      </button>
                    </div>
                  </div>

                  {studentDetails && (
                    <div className="bg-white/[0.03] rounded-2xl p-6 border border-white/5 flex flex-col md:flex-row gap-8 animate-in fade-in slide-in-from-top-4 duration-500">
                      <div className="w-20 h-20 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] border border-[var(--primary)]/20 shadow-inner">
                        <FontAwesomeIcon icon={faUserGraduate} size="2xl" />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 flex-1 gap-y-4 gap-x-10">
                        <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-white/20">
                            Authorized Name
                          </p>
                          <p className="text-lg font-bold text-white tracking-tight">
                            {studentDetails.username}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-white/20">
                            Registration Basis
                          </p>
                          <p className="text-lg font-mono font-bold text-[var(--primary)]">
                            {studentDetails.registerNumber}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-white/20">
                            Institutional Email
                          </p>
                          <p className="text-sm font-medium text-white/60 flex items-center gap-2">
                            <FontAwesomeIcon
                              icon={faEnvelope}
                              className="text-[10px]"
                            />
                            {studentDetails.email}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-white/20">
                            Assigned Department
                          </p>
                          <p className="text-sm font-medium text-white/60 flex items-center gap-2">
                            <FontAwesomeIcon
                              icon={faBuilding}
                              className="text-[10px]"
                            />
                            {studentDetails.department}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Step 2: Case Details */}
              <div className="glass-panel p-8 border-white/5 relative overflow-hidden group">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[var(--primary)] mb-6 flex items-center gap-2">
                  <FontAwesomeIcon icon={faAlignLeft} className="text-[10px]" />
                  Protocol Step 02: Documentation
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text-muted)] ml-1 flex items-center gap-2">
                      <FontAwesomeIcon
                        icon={faCalendarAlt}
                        className="text-[10px] text-[var(--primary)]"
                      />
                      Incident Examination Context
                    </label>
                    <select
                      value={formData.examId}
                      onChange={(e) =>
                        setFormData({ ...formData, examId: e.target.value })
                      }
                      className="input-glass h-14 px-5 font-bold"
                      required
                    >
                      <option value="">Select Examination Event</option>
                      {exams.map((exam) => (
                        <option key={exam._id} value={exam._id}>
                          {exam.name} • {exam.subject}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-[var(--text-muted)] ml-1 flex items-center gap-2">
                      Formal Incident Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      required
                      rows="4"
                      placeholder="Provide precise details of the discrepancy observed..."
                      className="input-glass p-5 text-sm font-medium min-h-[120px] resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Evidence Collection */}
              <div className="glass-panel p-8 border-white/5 relative overflow-hidden group">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[var(--primary)] mb-6 flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={faCloudUploadAlt}
                    className="text-[10px]"
                  />
                  Protocol Step 03: Evidence Acquisition
                </h3>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative group/upload">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                        id="evidence-upload"
                        disabled={formData.images.length >= 2}
                      />
                      <label
                        htmlFor="evidence-upload"
                        className={`
                          flex flex-col items-center justify-center h-48 rounded-2xl border-2 border-dashed transition-all cursor-pointer
                          ${
                            formData.images.length >= 2
                              ? "opacity-30 border-white/5 cursor-not-allowed"
                              : "border-white/10 hover:border-[var(--primary)]/30 hover:bg-white/[0.02]"
                          }
                        `}
                      >
                        <FontAwesomeIcon
                          icon={faCloudUploadAlt}
                          className={`text-3xl mb-3 transition-transform group-hover/upload:scale-110 ${formData.images.length >= 2 ? "text-white/20" : "text-[var(--primary)]/60"}`}
                        />
                        <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">
                          {formData.images.length >= 2
                            ? "Evidence Limit Reached"
                            : "Upload Visual Evidence"}
                        </p>
                        <p className="text-[8px] font-bold text-white/20 mt-1 uppercase tracking-tighter">
                          JPG, PNG • Maximum 2 Files
                        </p>
                      </label>
                    </div>

                    <div className="flex gap-4 items-start">
                      {formData.images.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative group/img animate-in zoom-in-95 duration-300"
                        >
                          <div className="w-48 h-48 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                            <img
                              src={img}
                              alt={`Evidence ${idx + 1}`}
                              className="w-full h-full object-cover transition-transform group-hover/img:scale-105 duration-500"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                images: formData.images.filter(
                                  (_, i) => i !== idx,
                                ),
                              })
                            }
                            className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg hover:bg-rose-600 transition-colors z-10"
                          >
                            <FontAwesomeIcon icon={faTimes} size="xs" />
                          </button>
                        </div>
                      ))}

                      {formData.images.length === 0 && (
                        <div className="w-48 h-48 rounded-2xl bg-white/[0.01] border border-white/5 flex items-center justify-center">
                          <p className="text-[9px] font-bold text-white/10 uppercase tracking-widest text-center px-6">
                            Awaiting visual documentation as verified proof
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="flex justify-end items-center gap-6 pt-6">
                <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest italic opacity-60">
                  By submitting, you confirm that the documented data is
                  accurate and verifiable.
                </p>
                <button
                  type="submit"
                  disabled={loading || !studentDetails}
                  className="btn btn-primary px-12 h-14 font-black uppercase tracking-widest text-[11px] shadow-xl shadow-[var(--primary)]/20 flex items-center gap-3 disabled:opacity-40"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Synchronizing Case...
                    </>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faExclamationTriangle} />
                      Formalize Incident Report
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AddMalpractice;
