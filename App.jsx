import React, { useEffect, useState } from "react";
import "./App.css";

const STORAGE_KEY = "student_erp_data_v2";

function seedIfNeeded() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) return JSON.parse(raw);

  const users = [
    { id: "s1", name: "Raja", email: "raja@student.com", password: "pass123", role: "student" },
    { id: "s2", name: "Sita", email: "sita@student.com", password: "pass123", role: "student" },
    { id: "s3", name: "Gita", email: "gita@student.com", password: "pass123", role: "student" },
    { id: "t1", name: "Mr. Rao", email: "rao@teacher.com", password: "teach123", role: "teacher" },
  ];

  const performances = {
    s1: [
      { subject: "Maths", marks: 75, teacherId: "t1", feedback: "Weak in Algebra and Polynomials, needs improvement." },
      { subject: "Chemistry", marks: 82, teacherId: "t1", feedback: "Weak in Organic Chemistry, needs improvement." },
      { subject: "English", marks: 95, teacherId: "t1", feedback: "Excellent performance, continue improving communication skills." },
    ],
    s2: [
      { subject: "Maths", marks: 88, teacherId: "t1", feedback: "Good performance in Maths, continue practicing." },
      { subject: "Chemistry", marks: 76, teacherId: "t1", feedback: "Weak in Organic Chemistry, needs improvement." },
      { subject: "English", marks: 92, teacherId: "t1", feedback: "Excellent performance, continue improving communication skills." },
    ],
    s3: [
      { subject: "Maths", marks: 67, teacherId: "t1", feedback: "Weak in Algebra and Polynomials, needs improvement." },
      { subject: "Chemistry", marks: 85, teacherId: "t1", feedback: "Good performance in Chemistry, continue practicing." },
      { subject: "English", marks: 89, teacherId: "t1", feedback: "Needs to improve communication skills." },
    ],
  };

  const data = { users, performances };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

export default function App() {
  const [db, setDb] = useState(() => seedIfNeeded());
  const [page, setPage] = useState("landing");
  const [auth, setAuth] = useState(() => {
    const raw = sessionStorage.getItem("student_erp_auth");
    return raw ? JSON.parse(raw) : null;
  });

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [subjectInput, setSubjectInput] = useState("");
  const [marksInput, setMarksInput] = useState("");

  useEffect(() => {
    const onStorage = () => {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setDb(JSON.parse(raw));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (page !== "dashboard") {
      setSelectedStudentId("");
      setSubjectInput("");
      setMarksInput("");
    }
  }, [page]);

  const saveDb = (newDb) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newDb));
    setDb(newDb);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === loginEmail.trim().toLowerCase() && u.password === loginPassword
    );
    if (!user) {
      alert("Invalid credentials. Please check email/password.");
      return;
    }
    const authObj = { id: user.id, name: user.name, role: user.role, email: user.email };
    sessionStorage.setItem("student_erp_auth", JSON.stringify(authObj));
    setAuth(authObj);
    setPage("dashboard");
    setLoginEmail("");
    setLoginPassword("");
  };

  const handleSignup = (e) => {
    e.preventDefault();
    const email = signupEmail.trim().toLowerCase();
    if (!signupName || !email || !signupPassword) {
      alert("Please fill all fields.");
      return;
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      alert("Email already registered.");
      return;
    }
    const id = "s" + (db.users.filter((u) => u.role === "student").length + 1);
    const newUser = { id, name: signupName, email, password: signupPassword, role: "student" };
    const newDb = { ...db, users: [...db.users, newUser] };
    saveDb(newDb);
    alert("Signup successful. You can now login as student.");
    setSignupName("");
    setSignupEmail("");
    setSignupPassword("");
    setPage("login");
  };

  const logout = () => {
    sessionStorage.removeItem("student_erp_auth");
    setAuth(null);
    setPage("landing");
  };

  const generateFeedback = (subject, marks) => {
    if (subject.toLowerCase() === "maths") {
      if (marks < 80) return "Weak in Algebra and Polynomials, needs improvement.";
      return "Good performance in Maths, continue practicing.";
    }
    if (subject.toLowerCase() === "chemistry") {
      if (marks < 85) return "Weak in Organic Chemistry, needs improvement.";
      return "Good performance in Chemistry, continue practicing.";
    }
    if (subject.toLowerCase() === "english") {
      if (marks < 90) return "Needs to improve communication skills.";
      return "Excellent performance, continue improving communication skills.";
    }
    return "";
  };

  const handleAddPerformance = (e) => {
    e.preventDefault();
    if (!selectedStudentId) { alert("Select a student first."); return; }
    if (!subjectInput || subjectInput.trim() === "") { alert("Enter subject."); return; }

    const marksNum = Number(marksInput);
    if (Number.isNaN(marksNum) || marksNum < 0 || marksNum > 100) {
      alert("Enter valid marks (0-100).");
      return;
    }

    const feedback = generateFeedback(subjectInput.trim(), marksNum);

    const perfForStudent = db.performances[selectedStudentId] ? [...db.performances[selectedStudentId]] : [];
    const existingIdx = perfForStudent.findIndex((p) => p.subject.toLowerCase() === subjectInput.trim().toLowerCase());

    if (existingIdx >= 0) {
      perfForStudent[existingIdx] = {
        ...perfForStudent[existingIdx],
        marks: marksNum,
        teacherId: auth.id,
        feedback,
      };
    } else {
      perfForStudent.push({
        subject: subjectInput.trim(),
        marks: marksNum,
        teacherId: auth.id,
        feedback,
      });
    }

    const newPerformances = { ...db.performances, [selectedStudentId]: perfForStudent };
    saveDb({ ...db, performances: newPerformances });
    alert("Performance saved for student.");
    setSubjectInput("");
    setMarksInput("");
  };

  const StudentPerformanceView = ({ studentId }) => {
    const perf = db.performances[studentId] || [];
    const student = db.users.find((u) => u.id === studentId);
    return (
      <div>
        <h3>{student ? student.name : "Student"} — Performance</h3>
        {perf.length === 0 ? (
          <div className="alert">No performance recorded yet. Ask your teacher to enter marks.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Marks</th>
                <th>Teacher</th>
                <th>Feedback</th>
              </tr>
            </thead>
            <tbody>
              {perf.map((p, idx) => {
                const teacher = db.users.find((u) => u.id === p.teacherId);
                return (
                  <tr key={idx}>
                    <td>{p.subject}</td>
                    <td>{p.marks}</td>
                    <td>{teacher ? teacher.name : "—"}</td>
                    <td>{p.feedback}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    );
  };

  const renderDashboard = () => {
    if (!auth) return <div className="page active"><h2>Please login to continue</h2></div>;

    if (auth.role === "student") {
      return (
        <div className="page active">
          <div className="card">
            <div className="card-header"><h2>Student Dashboard</h2></div>
            <div className="card-body">
              <p>Welcome, <strong>{auth.name}</strong> ({auth.email})</p>
              <StudentPerformanceView studentId={auth.id} />
              <div style={{ marginTop: 20 }}>
                <button className="btn btn-secondary" onClick={logout}>Logout</button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (auth.role === "teacher") {
      const students = db.users.filter((u) => u.role === "student");
      return (
        <div className="page active">
          <div className="card">
            <div className="card-header"><h2>Teacher Dashboard</h2></div>
            <div className="card-body">
              <p>Welcome, <strong>{auth.name}</strong> ({auth.email})</p>
              <div style={{ marginBottom: 16 }}>
                <label><strong>Select Student:</strong></label>
                <select
                  className="form-control"
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                >
                  <option value="">-- choose student --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                  ))}
                </select>
              </div>
              <form onSubmit={handleAddPerformance} style={{ marginBottom: 12 }}>
                <div className="mb-3">
                  <label>Subject:</label>
                  <input
                    className="form-control"
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label>Marks (0-100):</label>
                  <input
                    type="number"
                    className="form-control"
                    value={marksInput}
                    onChange={(e) => setMarksInput(e.target.value)}
                  />
                </div>
                <button className="btn btn-primary" type="submit">Save Performance</button>
                <button type="button" className="btn btn-secondary" style={{ marginLeft: 8 }}
                  onClick={() => { setSubjectInput(""); setMarksInput(""); }}>Clear</button>
              </form>
              <div style={{ marginTop: 20 }}>
                <h4>Selected Student Performance</h4>
                {selectedStudentId ? (
                  <StudentPerformanceView studentId={selectedStudentId} />
                ) : <div className="alert">Select a student to view their performance.</div>}
              </div>
              <div style={{ marginTop: 20 }}>
                <button className="btn btn-danger" onClick={logout}>Logout</button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const renderPage = () => {
    switch (page) {
      case "about":
        return <div id="about" className="page active"><h2>About Student ERP</h2><p>Student ERP is a platform to manage student performance, analytics, and reports across roles like Students, Teachers, and Admins.</p></div>;
      case "contents":
        return <div id="contents" className="page active"><h2>Features</h2><ul className="feature-list"><li>Student Performance Tracking</li><li>Teacher Management Dashboard</li><li>Admin Reports and Analytics</li></ul></div>;
      case "contact":
        return <div id="contact" className="page active"><h2>Contact</h2><p>Email us at: support@studenterp.com</p></div>;
      case "login":
        return (
          <div id="login" className="page active">
            <div className="card">
              <div className="card-header"><h2 className="mb-0"><i className="fas fa-lock"></i> Login</h2></div>
              <div className="card-body">
                <form onSubmit={handleLogin}>
                  <div className="mb-3"><label>Email:</label><input type="email" className="form-control" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required /></div>
                  <div className="mb-3"><label>Password:</label><input type="password" className="form-control" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required /></div>
                  <button type="submit" className="btn btn-primary w-100">Login</button>
                </form>
                <div className="text-center mt-3"><p>Don't have an account? <a href="#" onClick={() => setPage("signup")}>Sign Up</a></p></div>
              </div>
            </div>
          </div>
        );
      case "signup":
        return (
          <div id="signup" className="page active">
            <div className="card">
              <div className="card-header"><h2 className="mb-0">Sign Up</h2></div>
              <div className="card-body">
                <form onSubmit={handleSignup}>
                  <div className="mb-3"><label>Full Name:</label><input className="form-control" value={signupName} onChange={(e) => setSignupName(e.target.value)} required /></div>
                  <div className="mb-3"><label>Email:</label><input type="email" className="form-control" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} required /></div>
                  <div className="mb-3"><label>Password:</label><input type="password" className="form-control" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} required /></div>
                  <button type="submit" className="btn btn-primary w-100">Sign Up</button>
                </form>
              </div>
            </div>
          </div>
        );
      case "dashboard": return renderDashboard();
      default:
        return (
          <div id="landing" className="page active landing-hero">
            <h2>Welcome to Student Analysis ERP System</h2>
            <p>A comprehensive ERP for managing student performance, subjects, marks, and analytics.</p>
            <div className="buttons" style={{ marginTop: 18 }}>
              <button className="btn btn-outline-primary" onClick={() => setPage("about")}>About</button>
              <button className="btn btn-outline-primary" onClick={() => setPage("contents")}>Features</button>
              <button className="btn btn-outline-primary" onClick={() => setPage("contact")}>Contact</button>
              <button className="btn btn-primary" onClick={() => setPage("login")}>Get Started</button>
            </div>
          </div>
        );
    }
  };

  return (
    <>
      <nav className="navbar navbar-light">
        <div className="container-fluid">
          <a className="navbar-brand" href="#" onClick={() => setPage("landing")}><i className="fas fa-graduation-cap"></i> Student ERP</a>
          <span id="pageTitle" className="navbar-text">{page.charAt(0).toUpperCase() + page.slice(1)}</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center" }}>
            {!auth && (<><a className="nav-link" href="#" onClick={() => setPage("login")}>Login</a><a className="nav-link" href="#" onClick={() => setPage("signup")}>Sign Up</a></>)}
            {auth && (<><span style={{ color: "#333" }}>Welcome, <strong>{auth.name}</strong></span><button className="btn btn-secondary" onClick={() => setPage("dashboard")}>Dashboard</button><button className="btn btn-danger" onClick={logout}>Logout</button></>)}
          </div>
        </div>
      </nav>
      <div className="container-fluid" style={{ paddingTop: 80 }}>
        <div className="main-container">{renderPage()}</div>
      </div>
    </>
  );
}