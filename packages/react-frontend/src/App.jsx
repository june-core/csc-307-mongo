import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8000";

function App() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [job, setJob] = useState("");
  const [error, setError] = useState("");

  function fetchUsers() {
    return fetch(`${API_URL}/users`);
  }

  function postUser(person) {
    return fetch(`${API_URL}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(person),
    });
  }

  function deleteUserById(id) {
    return fetch(`${API_URL}/users/${id}`, { method: "DELETE" });
  }

  useEffect(() => {
    fetchUsers()
      .then((res) => {
        if (!res.ok) throw new Error(`GET /users failed: ${res.status}`);
        return res.json();
      })
      .then((json) => setUsers(json.users_list || []))
      .catch((e) => setError(String(e)));
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const newPerson = { name: name.trim(), job: job.trim() };
    if (!newPerson.name || !newPerson.job) {
      setError("Name and Job are required.");
      return;
    }

    postUser(newPerson)
      .then((res) => {
        if (res.status !== 201) {
          throw new Error(`POST /users expected 201, got ${res.status}`);
        }
        return res.json();
      })
      .then((created) => {
        setUsers((prev) => [...prev, created]);
        setName("");
        setJob("");
      })
      .catch((e) => setError(String(e)));
  }

  function handleDelete(id) {
    setError("");

    deleteUserById(id)
      .then((res) => {
        if (res.status === 204) {
          setUsers((prev) => prev.filter((u) => u._id !== id));
          return;
        }
        if (res.status === 404) {
          throw new Error("User not found on server (404).");
        }
        throw new Error(`DELETE failed: ${res.status}`);
      })
      .catch((e) => setError(String(e)));
  }

  return (
    <div className="container" style={{ padding: 24 }}>
      <h1>Users</h1>

      <form onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          style={{ marginRight: 8 }}
        />
        <input
          value={job}
          onChange={(e) => setJob(e.target.value)}
          placeholder="Job"
          style={{ marginRight: 8 }}
        />
        <button type="submit">Add</button>
      </form>

      {error ? (
        <p style={{ color: "crimson" }}>
          <strong>Error:</strong> {error}
        </p>
      ) : null}

      <table border="1" cellPadding="8" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Job</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td style={{ fontFamily: "monospace" }}>{u._id}</td>
              <td>{u.name}</td>
              <td>{u.job}</td>
              <td>
                <button onClick={() => handleDelete(u._id)}>Delete</button>
              </td>
            </tr>
          ))}

          {users.length === 0 ? (
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                No users yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <p style={{ marginTop: 12, opacity: 0.7 }}>
        Backend: {API_URL}
      </p>
    </div>
  );
}

export default App;

