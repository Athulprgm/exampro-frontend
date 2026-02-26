import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import ViewToggle from "../../components/ViewToggle";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faTimes,
  faUserGraduate,
  faEnvelope,
  faIdCard,
  faBuilding,
  faBook,
  faCalendarAlt,
  faPhone,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";

const TeacherStudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [view, setView] = useState("card");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    regNo: "",
    admissionNo: "",
    department: "",
    subject: "",
    semester: "",
    contactNumber: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.department && departments.length > 0) {
      const selectedDept = departments.find(
        (d) => d.name === formData.department,
      );
      if (selectedDept) {
        fetchSubjectsForDepartment(selectedDept._id);
      }
    } else {
      setSubjects([]);
      if (!formData.department) {
        setFormData((prev) => ({ ...prev, subject: "" }));
      }
    }
  }, [formData.department, departments]);

  const fetchData = async () => {
    try {
      const [studentsData, deptsData] = await Promise.all([
        api.get("/students"),
        api.get("/departments"),
      ]);
      setStudents(studentsData);
      setDepartments(deptsData);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load data: " + (error.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjectsForDepartment = async (departmentId) => {
    try {
      if (!departmentId) {
        const selectedDept = departments.find(
          (d) => d.name === formData.department,
        );
        if (!selectedDept) {
          setSubjects([]);
          return;
        }
        departmentId = selectedDept._id;
      }

      const subjectsData = await api.get(
        `/subjects/department/${departmentId}`,
      );
      setSubjects(subjectsData);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      setSubjects([]);
      if (formData.department) {
        toast.error("Failed to load subjects");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.department) {
      toast.error("Please select a department");
      return;
    }
    if (!formData.subject) {
      toast.error("Please select a subject");
      return;
    }

    try {
      const submitData = {
        ...formData,
        username: formData.name || formData.regNo,
      };

      await toast.promise(api.post("/students", submitData), {
        pending: "Adding student...",
        success: "Student added successfully! Password sent to email.",
        error: "Failed to add student",
      });

      setFormData({
        name: "",
        email: "",
        regNo: "",
        admissionNo: "",
        department: "",
        subject: "",
        semester: "",
        contactNumber: "",
      });
      setShowForm(false);
      fetchData();
    } catch (error) {
    }
  };

  return (
    <AdminLayout>
      <div style={{ padding: "2rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "2rem",
          }}
        >
          <h1>Manage Students</h1>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            <FontAwesomeIcon
              icon={showForm ? faTimes : faPlus}
              style={{ marginRight: "0.5rem" }}
            />
            {showForm ? "Cancel" : "Add Student"}
          </button>
        </div>

        {showForm && (
          <div
            className="glass-card"
            style={{ marginBottom: "2rem", padding: "2rem" }}
          >
            <h2 style={{ marginBottom: "1.5rem" }}>Add Student</h2>
            <form onSubmit={handleSubmit}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div className="form-group">
                  <label>
                    <FontAwesomeIcon
                      icon={faUserGraduate}
                      style={{
                        marginRight: "0.5rem",
                        color: "var(--primary)",
                      }}
                    />
                    Name *
                  </label>
                  <input
                    className="input-glass"
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                    placeholder="Enter student name"
                  />
                </div>
                <div className="form-group">
                  <label>
                    <FontAwesomeIcon
                      icon={faEnvelope}
                      style={{
                        marginRight: "0.5rem",
                        color: "var(--primary)",
                      }}
                    />
                    Email *
                  </label>
                  <input
                    className="input-glass"
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                    placeholder="student@example.com"
                  />
                </div>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div className="form-group">
                  <label>
                    <FontAwesomeIcon
                      icon={faIdCard}
                      style={{
                        marginRight: "0.5rem",
                        color: "var(--primary)",
                      }}
                    />
                    Registration Number *
                  </label>
                  <input
                    className="input-glass"
                    type="text"
                    value={formData.regNo}
                    onChange={(e) =>
                      setFormData({ ...formData, regNo: e.target.value })
                    }
                    required
                    placeholder="Enter registration number"
                  />
                </div>
                <div className="form-group">
                  <label>
                    <FontAwesomeIcon
                      icon={faIdCard}
                      style={{
                        marginRight: "0.5rem",
                        color: "var(--muted)",
                      }}
                    />
                    Admission Number (Optional)
                  </label>
                  <input
                    className="input-glass"
                    type="text"
                    value={formData.admissionNo}
                    onChange={(e) =>
                      setFormData({ ...formData, admissionNo: e.target.value })
                    }
                    placeholder="Enter admission number"
                  />
                </div>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div className="form-group">
                  <label>
                    <FontAwesomeIcon
                      icon={faBuilding}
                      style={{
                        marginRight: "0.5rem",
                        color: "var(--primary)",
                      }}
                    />
                    Department *
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => {
                      const selectedDept = e.target.value;
                      setFormData({
                        ...formData,
                        department: selectedDept,
                        subject: "", // Reset subject when department changes
                      });
                    }}
                    required
                    className="input-glass w-full appearance-none"
                  >
                    <option value="" style={{ color: "var(--muted)" }}>
                      Select Department
                    </option>
                    {departments.length === 0 ? (
                      <option
                        value=""
                        disabled
                        className="bg-[var(--card)] text-[var(--muted)]"
                      >
                        No departments available
                      </option>
                    ) : (
                      departments.map((dept) => (
                        <option
                          key={dept._id}
                          value={dept.name}
                          className="bg-[var(--card)] text-[var(--text-primary)]"
                        >
                          {dept.name}
                        </option>
                      ))
                    )}
                  </select>
                  {departments.length === 0 && !loading && (
                    <div
                      style={{
                        marginTop: "0.5rem",
                        padding: "0.75rem",
                        background: "rgba(239, 68, 68, 0.1)",
                        borderRadius: "8px",
                        border: "1px solid rgba(239, 68, 68, 0.2)",
                      }}
                    >
                      <p
                        style={{
                          fontSize: "0.85rem",
                          color: "#fca5a5",
                          margin: 0,
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <span>⚠️</span>
                        <span>
                          No departments found. Please add departments in the
                          admin panel first.
                        </span>
                      </p>
                    </div>
                  )}
                  {departments.length > 0 && (
                    <p
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--muted)",
                        marginTop: "0.5rem",
                      }}
                    >
                      {departments.length} department
                      {departments.length !== 1 ? "s" : ""} available
                    </p>
                  )}
                </div>
                <div className="form-group">
                  <label>
                    <FontAwesomeIcon
                      icon={faBook}
                      style={{
                        marginRight: "0.5rem",
                        color: "var(--primary)",
                      }}
                    />
                    Subject *
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => {
                      setFormData({ ...formData, subject: e.target.value });
                    }}
                    required
                    disabled={!formData.department}
                    className={`input-glass w-full appearance-none ${!formData.department ? "opacity-60 cursor-not-allowed" : ""}`}
                  >
                    <option value="" style={{ color: "var(--muted)" }}>
                      {!formData.department
                        ? "Select Department First"
                        : subjects.length === 0
                          ? "Loading subjects..."
                          : "Select Subject"}
                    </option>
                    {subjects.map((subject) => (
                      <option
                        key={subject._id}
                        value={subject.name}
                        style={{ color: "var(--text-primary)" }}
                      >
                        {subject.name} {subject.code && `(${subject.code})`}
                      </option>
                    ))}
                  </select>
                  {formData.department && subjects.length === 0 && (
                    <div
                      style={{
                        marginTop: "0.5rem",
                        padding: "0.75rem",
                        background: "rgba(239, 68, 68, 0.1)",
                        borderRadius: "8px",
                        border: "1px solid rgba(239, 68, 68, 0.2)",
                      }}
                    >
                      <p
                        style={{
                          fontSize: "0.85rem",
                          color: "#fca5a5",
                          margin: 0,
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <span>⚠️</span>
                        <span>
                          No subjects found for "{formData.department}". Please
                          add subjects in the admin panel.
                        </span>
                      </p>
                    </div>
                  )}
                  {formData.department && subjects.length > 0 && (
                    <p
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--muted)",
                        marginTop: "0.5rem",
                      }}
                    >
                      {subjects.length} subject
                      {subjects.length !== 1 ? "s" : ""} available
                    </p>
                  )}
                </div>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div className="form-group">
                  <label>
                    <FontAwesomeIcon
                      icon={faCalendarAlt}
                      style={{
                        marginRight: "0.5rem",
                        color: "var(--muted)",
                      }}
                    />
                    Semester (Optional)
                  </label>
                  <input
                    className="input-glass"
                    type="number"
                    value={formData.semester}
                    onChange={(e) =>
                      setFormData({ ...formData, semester: e.target.value })
                    }
                    min="1"
                    max="8"
                    placeholder="Semester number"
                  />
                </div>
                <div className="form-group">
                  <label>
                    <FontAwesomeIcon
                      icon={faPhone}
                      style={{
                        marginRight: "0.5rem",
                        color: "var(--muted)",
                      }}
                    />
                    Contact Number (Optional)
                  </label>
                  <input
                    className="input-glass"
                    type="tel"
                    value={formData.contactNumber}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contactNumber: e.target.value,
                      })
                    }
                    placeholder="Enter contact number"
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                <FontAwesomeIcon
                  icon={faPlus}
                  style={{ marginRight: "0.5rem" }}
                />
                Add Student
              </button>
            </form>
          </div>
        )}

        {!showForm && students.length > 0 && (
          <ViewToggle view={view} onViewChange={setView} />
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem" }}>Loading...</div>
        ) : students.length === 0 ? (
          <div
            className="glass-card"
            style={{ padding: "3rem", textAlign: "center" }}
          >
            <p style={{ color: "var(--muted)" }}>
              No students found. Add your first student!
            </p>
          </div>
        ) : view === "table" ? (
          <div
            className="glass-card"
            style={{ padding: "1.5rem", overflowX: "auto" }}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Registration Number</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Subject</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faUserGraduate}
                          style={{
                            color: "var(--primary)",
                            fontSize: "0.9rem",
                          }}
                        />
                        <strong>{student.username || "N/A"}</strong>
                      </div>
                    </td>
                    <td>{student.registerNumber || "N/A"}</td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faEnvelope}
                          style={{
                            color: "var(--muted)",
                            fontSize: "0.8rem",
                          }}
                        />
                        {student.email}
                      </div>
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faBuilding}
                          style={{
                            color: "var(--primary)",
                            fontSize: "0.8rem",
                          }}
                        />
                        {student.department || (
                          <span
                            style={{
                              color: "var(--muted)",
                              fontStyle: "italic",
                            }}
                          >
                            Not assigned
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faBook}
                          style={{
                            color: "var(--primary)",
                            fontSize: "0.8rem",
                          }}
                        />
                        {student.subject || (
                          <span
                            style={{
                              color: "var(--muted)",
                              fontStyle: "italic",
                            }}
                          >
                            Not assigned
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div
            className="room-grid"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            }}
          >
            {students.map((student) => (
              <div
                key={student._id}
                className="glass-card"
                style={{ padding: "1.5rem" }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    marginBottom: "1rem",
                  }}
                >
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "10px",
                      background:
                        "linear-gradient(135deg, var(--primary) 0%, var(--primary) 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <FontAwesomeIcon
                      icon={faUserGraduate}
                      style={{ color: "white", fontSize: "1.1rem" }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: 0, fontSize: "1.1rem" }}>
                      {student.username || "N/A"}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.85rem",
                        color: "var(--muted)",
                      }}
                    >
                      {student.registerNumber || "No Reg No"}
                    </p>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      fontSize: "0.9rem",
                    }}
                  >
                    <FontAwesomeIcon
                      icon={faEnvelope}
                      style={{
                        color: "var(--muted)",
                        fontSize: "0.8rem",
                      }}
                    />
                    <span>{student.email}</span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      fontSize: "0.9rem",
                    }}
                  >
                    <FontAwesomeIcon
                      icon={faBuilding}
                      style={{
                        color: "var(--primary)",
                        fontSize: "0.8rem",
                      }}
                    />
                    <span style={{ fontWeight: "500" }}>
                      {student.department || (
                        <span
                          style={{
                            color: "var(--muted)",
                            fontStyle: "italic",
                          }}
                        >
                          Not assigned
                        </span>
                      )}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      fontSize: "0.9rem",
                    }}
                  >
                    <FontAwesomeIcon
                      icon={faBook}
                      style={{
                        color: "var(--primary)",
                        fontSize: "0.8rem",
                      }}
                    />
                    <span style={{ fontWeight: "500" }}>
                      {student.subject || (
                        <span
                          style={{
                            color: "var(--muted)",
                            fontStyle: "italic",
                          }}
                        >
                          Not assigned
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default TeacherStudentManagement;
