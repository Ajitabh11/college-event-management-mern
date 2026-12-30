  import React, { useEffect, useState } from "react";

  const API = "https://college-event-management-backend-lq44.onrender.com/api";

  export default function App() {
    const [events, setEvents] = useState([]);
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
    const [token, setToken] = useState(localStorage.getItem("token") || "");
    const [mode, setMode] = useState("login");
    const [message, setMessage] = useState("");
    const [auth, setAuth] = useState({ name: "", email: "", password: "" });
    const [eventForm, setEventForm] = useState({
      title: "", description: "", date: "", venue: "", capacity: 100
    });
    const [editingId, setEditingId] = useState(null);
    const [registrations, setRegistrations] = useState([]);
    const [registrationSearch, setRegistrationSearch] = useState("");
    const [eventFilter, setEventFilter] = useState("all");
    const [myRegistrations, setMyRegistrations] = useState([]);
    const [dashboardStats, setDashboardStats] = useState({
    totalEvents: 0,
    totalRegistrations: 0,
    totalStudents: 0,
    upcomingEvents: 0
  });

    async function loadEvents() {
      try {
        const response = await fetch(`${API}/events`);
        const data = await response.json();
        const eventData = data.events || [];

  setEvents(eventData);

  setDashboardStats(prev => ({
    ...prev,
    totalEvents: eventData.length,
    upcomingEvents: eventData.filter(
      event => new Date(event.date) > new Date()
    ).length
  }));
      } catch {
        setMessage("Unable to connect to the server. Please try again later.");
      }
    }
    async function loadRegistrations() {
    try {
      const response = await fetch(`${API}/events/admin/registrations`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load registrations");
      }

      const registrationData = data.registrations || [];

  setRegistrations(registrationData);

  setDashboardStats(prev => ({
    ...prev,
    totalRegistrations: registrationData.length,
    totalStudents: new Set(
      registrationData.map(reg => reg.student?._id).filter(Boolean)
    ).size
  }));

    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteRegistration(id) {
    if (!window.confirm("Are you sure you want to cancel this registration?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/events/admin/registrations/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not cancel registration");
      }

      setMessage(data.message);

      loadRegistrations();

    } catch (error) {
      setMessage(error.message);
    }
  }

  function exportRegistrations() {
    const headers = [
      "Student Name",
      "Student Email",
      "Event Name",
      "Event Date",
      "Registered On"
    ];

    const rows = filteredRegistrations.map(registration => [
      registration.student?.name || "N/A",
      registration.student?.email || "N/A",
      registration.event?.title || "N/A",
      registration.event?.date
        ? new Date(registration.event.date).toLocaleDateString()
        : "N/A",
      registration.createdAt
        ? new Date(registration.createdAt).toLocaleString()
        : "N/A"
    ]);

    const csvContent = [
      headers,
      ...rows
    ].map(row =>
      row.map(value =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(",")
    ).join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "college-registrations.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  async function loadMyRegistrations() {
    try {
      const response = await fetch(`${API}/events/my/registrations`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load your registrations");
      }

      setMyRegistrations(data.registrations || []);

    } catch (error) {
      setMessage(error.message);
    }
  }

  async function cancelRegistration(id) {
    if (!window.confirm("Are you sure you want to cancel this registration?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/events/my/registrations/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      setMessage(data.message);
      await loadMyRegistrations();
      await loadEvents();

    } catch (error) {
      setMessage(error.message);
    }
  }


    useEffect(() => { loadEvents(); }, []);
    useEffect(() => {
    if (user?.role === "admin" && token) {
      loadRegistrations();
    }
  }, [user, token]);
  
  useEffect(() => {
    if (user?.role === "student" && token) {
      loadMyRegistrations();
    }
  }, [user, token]);

    async function submitAuth(e) {
      e.preventDefault();
      setMessage("");
      try {
        const response = await fetch(`${API}/auth/${mode}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(auth)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Something went wrong");
        if (mode === "login") {
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          setToken(data.token);
          setUser(data.user);
        }
        setMessage(data.message || "Success");
      } catch (error) { setMessage(error.message); }
    }

    async function register(eventId) {
      try {
        const response = await fetch(`${API}/events/${eventId}/register`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        setMessage(data.message);
      } catch (error) { setMessage(error.message); }
    }

    
  async function createEvent(e) {
    e.preventDefault();

    try {
      const url = editingId
        ? `${API}/events/${editingId}`
        : `${API}/events`;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + localStorage.getItem("token")
        },
        body: JSON.stringify(eventForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      setEventForm({
        title: "",
        description: "",
        date: "",
        venue: "",
        capacity: 100
      });

      setEditingId(null);
      setMessage(data.message || "Event saved successfully");

      loadEvents();

    } catch (error) {
      setMessage(error.message);
      console.error(error);
    }
  }

    
    function editEvent(event) {
    const date = new Date(event.date);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());

    setEventForm({
      title: event.title,
      description: event.description,
      date: date.toISOString().slice(0, 16),
      venue: event.venue,
      capacity: event.capacity
    });

    setEditingId(event._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteEvent(id) {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      const response = await fetch(`${API}/events/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      loadEvents();
    } catch (error) {
      setMessage(error.message);
    }
  }

    function logout() {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setToken("");
      setUser(null);
      setMessage("Logged out");
    }

  const filteredRegistrations = registrations.filter(registration => {
    const search = registrationSearch.toLowerCase();

    const matchesSearch =
      (registration.student?.name || "").toLowerCase().includes(search) ||
      (registration.student?.email || "").toLowerCase().includes(search) ||
      (registration.event?.title || "").toLowerCase().includes(search);

    const matchesEvent =
      eventFilter === "all" ||
      registration.event?._id === eventFilter;

    return matchesSearch && matchesEvent;
  });


  const totalEvents = events.length;

  const totalRegistrations = registrations.length;

  const totalStudents = new Set(
    registrations
      .filter(reg => reg.student)
      .map(reg => reg.student._id || reg.student)
  ).size;

  const upcomingEvents = events.filter(
    event => new Date(event.date) > new Date()
  ).length;


  const eventRegistrationStats = events.map(event => ({
    title: event.title,
    count: registrations.filter(
      reg => reg.event?._id === event._id
    ).length
  }));

  const maxRegistrations = Math.max(
    ...eventRegistrationStats.map(item => item.count),
    1
  );

    return (
      <main className="container">
        <header className="main-header">
  <div className="navbar-brand">
    <div className="brand-icon">
      <span>G</span>
    </div>

    <div className="brand-text">
      <h1>GEC ARWAL</h1>
      <p>COLLEGE EVENT MANAGEMENT</p>
    </div>
  </div>

  <div className="navbar-right">
    {user ? (
      <>
        <div className="navbar-user">
          <div className="user-avatar">
            {user.name?.charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{user.name}</strong>
            <small>{user.role}</small>
          </div>
        </div>

        <button className="navbar-logout" onClick={logout}>
          Logout
        </button>
      </>
    ) : (
      <span className="navbar-status">
        Official Campus Portal
      </span>
    )}
  </div>
</header>

        {message && <p className="message">{message}</p>}

        
{!user && (
  <section className="panel auth-panel">
    <form onSubmit={submitAuth}>
      {mode === "register" && (
        <input
          placeholder="Full name"
          value={auth.name}
          onChange={e =>
            setAuth({ ...auth, name: e.target.value })
          }
          required
        />
      )}

      <input
        type="email"
        placeholder="Email address"
        value={auth.email}
        onChange={e =>
          setAuth({ ...auth, email: e.target.value })
        }
        required
      />

      <input
        type="password"
        placeholder="Password (minimum 8 characters)"
        value={auth.password}
        onChange={e =>
          setAuth({ ...auth, password: e.target.value })
        }
        minLength="8"
        required
      />

      <button type="submit">
        {mode === "login" ? "Login" : "Create Account"}
      </button>
    </form>

    <button
      type="button"
      className="link"
      onClick={() =>
        setMode(mode === "login" ? "register" : "login")
      }
    >
      {mode === "login"
        ? "New student? Create account"
        : "Already registered? Login"}
    </button>
  </section>
)}

  {user?.role === "admin" && (
    <section className="panel">
      <h2>Admin Dashboard</h2>

      <div className="grid">
        <article className="event-card">
          <span className="tag">TOTAL EVENTS</span>
          <h2>{totalEvents}</h2>
          <p className="muted">All college events</p>
        </article>

        <article className="event-card">
          <span className="tag">REGISTERED STUDENTS</span>
          <h2>{totalStudents}</h2>
          <p className="muted">Unique students</p>
        </article>

        <article className="event-card">
          <span className="tag">TOTAL REGISTRATIONS</span>
          <h2>{totalRegistrations}</h2>
          <p className="muted">All registrations</p>
        </article>

        <article className="event-card">
          <span className="tag">UPCOMING EVENTS</span>
          <h2>{upcomingEvents}</h2>
          <p className="muted">Future events</p>
        </article>
      </div>

  <h3>Recent Registrations</h3>

  {registrations.length === 0 ? (
    <p className="muted">No registrations available.</p>
  ) : (
    <div className="grid">
      {registrations.slice(0, 5).map(registration => (
        <article className="event-card" key={registration._id}>
          <span className="tag">RECENT REGISTRATION</span>

          <h3>{registration.student?.name || "Student not found"}</h3>

          <p>Email: {registration.student?.email || "N/A"}</p>

          <p>
            Event: {registration.event?.title || "Event not found"}
          </p>

          <p className="muted">
            Registered On: {new Date(
              registration.createdAt
            ).toLocaleString()}
          </p>
        </article>
      ))}
    </div>
  )}


  <h3>Event Status Overview</h3>

  {events.length === 0 ? (
    <p className="muted">No events available.</p>
  ) : (
    <div className="grid">
      {events.slice(0, 6).map(event => {
        const isUpcoming = new Date(event.date) > new Date();

        return (
          <article className="event-card" key={event._id}>
            <span className="tag">
              {isUpcoming ? "UPCOMING" : "COMPLETED"}
            </span>

            <h3>{event.title}</h3>

            <p className="muted">
              Date: {new Date(event.date).toLocaleDateString()}
            </p>

            <p className="muted">
              Venue: {event.venue}
            </p>

            <p>
              Registrations: {
                registrations.filter(
                  reg => reg.event?._id === event._id
                ).length
              } / {event.capacity}
            </p>
          </article>
        );
      })}
    </div>
  )}



  <h3>Event-wise Registrations</h3>

  {eventRegistrationStats.length === 0 ? (
    <p className="muted">No events available.</p>
  ) : (
    <div>
      {eventRegistrationStats.map((item, index) => (
        <div key={index} style={{ marginBottom: "20px" }}>
          <div className="section-heading">
            <strong>{item.title}</strong>
            <span>{item.count} Students</span>
          </div>

          <div style={{
            width: "100%",
            height: "12px",
            background: "#dddddd",
            borderRadius: "10px",
            overflow: "hidden"
          }}>
            <div style={{
              width: `${(item.count / maxRegistrations) * 100}%`,
              height: "100%",
              background: "#2563eb",
              borderRadius: "10px"
            }} />
          </div>
        </div>
      ))}
    </div>
  )}


    </section>
  )}


        {user?.role === "admin" && (
    <section className="panel">
      <h2>
        {editingId ? "Admin: Edit Event" : "Admin: Add a new event"}
      </h2>

      <form className="event-form" onSubmit={createEvent}>
        <input
          placeholder="Event title"
          value={eventForm.title}
          onChange={e => setEventForm({...eventForm, title: e.target.value})}
          required
        />

        <textarea
          placeholder="Event description"
          value={eventForm.description}
          onChange={e => setEventForm({...eventForm, description: e.target.value})}
          required
        />

        <input
          type="datetime-local"
          value={eventForm.date}
          onChange={e => setEventForm({...eventForm, date: e.target.value})}
          required
        />

        <input
          placeholder="Venue"
          value={eventForm.venue}
          onChange={e => setEventForm({...eventForm, venue: e.target.value})}
          required
        />

        <input
          type="number"
          min="1"
          value={eventForm.capacity}
          onChange={e => setEventForm({...eventForm, capacity: e.target.value})}
          required
        />

        <button type="submit">
          {editingId ? "Update Event" : "Create Event"}
        </button>

        {editingId && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setEditingId(null);
              setEventForm({
                title: "", description: "", date: "", venue: "", capacity: 100
              });
            }}
          >
            Cancel Edit
          </button>
        )}
      </form>
    </section>
  )}
  {user?.role === "admin" && (
  <section className="admin-registrations">

    <div className="registration-header">
      <div>
        <span className="tag">ADMIN CONTROL PANEL</span>
        <h2>Manage Registrations</h2>
        <p className="muted">
          View, search and manage all student registrations.
        </p>
      </div>
    </div>

    <div className="registration-toolbar">
      <input
        type="text"
        placeholder="Search student or event..."
        value={registrationSearch}
        onChange={e => setRegistrationSearch(e.target.value)}
      />

      <select
        value={eventFilter}
        onChange={e => setEventFilter(e.target.value)}
      >
        <option value="all">All Events</option>
        {events.map(event => (
          <option key={event._id} value={event._id}>
            {event.title}
          </option>
        ))}
      </select>

      <button type="button" className="secondary" onClick={loadRegistrations}>
        Refresh
      </button>

      <button
        type="button"
        className="primary"
        onClick={exportRegistrations}
        disabled={filteredRegistrations.length === 0}
      >
        Export CSV
      </button>
    </div>

    <div className="registration-stats">
      <div className="registration-stat-card">
        <span className="stat-label">Total Registrations</span>
        <h3>{registrations.length}</h3>
      </div>

      <div className="registration-stat-card">
        <span className="stat-label">Filtered Results</span>
        <h3>{filteredRegistrations.length}</h3>
      </div>

      <div className="registration-stat-card">
        <span className="stat-label">Events with Registrations</span>
        <h3>
          {new Set(
            registrations
              .map(reg => reg.event?._id)
              .filter(Boolean)
          ).size}
        </h3>
      </div>
    </div>

    {filteredRegistrations.length === 0 ? (
      <div className="registration-empty">
        <h3>No Registrations Found</h3>
        <p>Try changing your search or event filter.</p>
      </div>
    ) : (
      <div className="grid registration-grid">
        {filteredRegistrations.map(registration => (
          <article
            className="event-card registration-card"
            key={registration._id}
          >
            <span className="tag">STUDENT REGISTRATION</span>

            <h3>
              {registration.student?.name || "Student not found"}
            </h3>

            <p>
              <strong>Email:</strong>{" "}
              {registration.student?.email || "N/A"}
            </p>

            <p>
              <strong>Event:</strong>{" "}
              {registration.event?.title || "Event not found"}
            </p>

            <p className="muted">
              Event Date: {registration.event?.date
                ? new Date(registration.event.date).toLocaleString()
                : "N/A"}
            </p>

            <p className="muted">
              Registered On: {registration.createdAt
                ? new Date(registration.createdAt).toLocaleString()
                : "N/A"}
            </p>

            <button
              type="button"
              className="cancel-registration-btn"
              onClick={() => deleteRegistration(registration._id)}
            >
              Cancel Registration
            </button>
          </article>
        ))}
      </div>
    )}

  </section>
)}
    <section className="admin-registrations">
      <div className="section-heading">
        
  {user?.role === "admin" && (
    <section className="admin-registrations">

      <div className="registration-header">
        <div>
          <span className="tag">ADMIN CONTROL PANEL</span>
          <h2>Manage Registrations</h2>
          <p className="muted">
            View, search and manage all student registrations.
          </p>
        </div>
      </div>

      <div className="registration-toolbar">
        <input
          type="text"
          placeholder="Search by student name, email or event..."
          value={registrationSearch}
          onChange={e => setRegistrationSearch(e.target.value)}
        />

        <select
          value={eventFilter}
          onChange={e => setEventFilter(e.target.value)}
        >
          <option value="all">All Events</option>
          {events.map(event => (
            <option key={event._id} value={event._id}>
              {event.title}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="secondary"
          onClick={loadRegistrations}
        >
          Refresh Registrations
        </button>
        <button
    type="button"
    className="primary"
    onClick={exportRegistrations}
    disabled={filteredRegistrations.length === 0}
  >
    Export Registrations CSV
  </button>
      </div>

      <div className="registration-stats">

        <div className="registration-stat-card">
          <span className="stat-label">Total Registrations</span>
          <h3>{registrations.length}</h3>
          <span className="stat-description">
            All student registrations
          </span>
        </div>

              <div className="registration-stat-card">
          <span className="stat-label">Events with Registrations</span>
          <h3>
            {
              new Set(
                registrations
                  .map(registration => registration.event?._id)
                  .filter(Boolean)
              ).size
            }
          </h3>
          <span className="stat-description">
            Events having student registrations
          </span>
        </div>

        <div className="registration-stat-card">
          <span className="stat-label">Filtered Results</span>
          <h3>{filteredRegistrations.length}</h3>
          <span className="stat-description">
            Matching registrations
          </span>
        </div>

      </div>

      {registrations.length === 0 ? (
        <div className="registration-empty">
          <h3>No Registrations Yet</h3>
          <p>Student registrations will appear here.</p>
        </div>
      ) : filteredRegistrations.length === 0 ? (
        <div className="registration-empty">
          <h3>No Matching Registrations</h3>
          <p>Try another name, email or event filter.</p>
          <button
            className="secondary"
            onClick={() => {
              setRegistrationSearch("");
              setEventFilter("all");
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (

        <div className="grid registration-grid">

          {filteredRegistrations.map(registration => (

            <article
              className="event-card registration-card"
              key={registration._id}
            >

              <div className="registration-card-header">
                <span className="tag">
                  STUDENT REGISTRATION
                </span>
                <span className="registration-status">
                  REGISTERED
                </span>
              </div>

              <h3>
                {registration.student?.name || "Student not found"}
              </h3>

              <div className="registration-details">

                <p>
                  <strong>Email</strong>
                  <span>
                    {registration.student?.email || "N/A"}
                  </span>
                </p>

                <p>
                  <strong>Event</strong>
                  <span>
                    {registration.event?.title || "Event not found"}
                  </span>
                </p>

                <p>
                  <strong>Event Date</strong>
                  <span>
                    {registration.event?.date
                      ? new Date(
                          registration.event.date
                        ).toLocaleString()
                      : "N/A"}
                  </span>
                </p>

                <p>
                  <strong>Registered On</strong>
                  <span>
                    {registration.createdAt
                      ? new Date(
                          registration.createdAt
                        ).toLocaleString()
                      : "N/A"}
                  </span>
                </p>

              </div>

              <button
                type="button"
                className="cancel-registration-btn"
                onClick={() => deleteRegistration(registration._id)}
              >
                Cancel Registration
              </button>

            </article>

          ))}

        </div>

      )}

    </section>
  )}


        
      </div>

      <div className="registration-stats">
    <div className="registration-stat-card">
      <span className="stat-label">Total Registrations</span>
      <h3>{registrations.length}</h3>
      <span className="stat-description">All student registrations</span>
    </div>

    <div className="registration-stat-card">
      <span className="stat-label">Filtered Results</span>
      <h3>{filteredRegistrations.length}</h3>
      <span className="stat-description">Matching registrations</span>
    </div>
  </div>

      {registrations.length === 0 ? (
        <p className="muted">No registrations yet.</p>
      ) : (
        <div className="grid registration-grid">
          {filteredRegistrations.map(registration => (
            <article className="event-card" key={registration._id}>
              <span className="tag">STUDENT REGISTRATION</span>

              <h3>
                {registration.student?.name || "Student not found"}
              </h3>

              <p>
                Email: {registration.student?.email || "N/A"}
              </p>

              <p>
                Event: {registration.event?.title || "Event not found"}
              </p>

              <p className="muted">
                Event Date: {registration.event?.date
                  ? new Date(registration.event.date).toLocaleString()
                  : "N/A"}
              </p>

              <p className="muted">
                Registered On: {new Date(
                  registration.createdAt
                ).toLocaleString()}
              </p>
              
            <button
            className="secondary"
              onClick={() => deleteRegistration(registration._id)}
                >
              Cancel Registration
                  </button>

            </article>
          ))}
        </div>
      )}
    </section>
  
  {user?.role === "student" && (
    <section className="panel">
    



      <h3>Total Registered Events: {myRegistrations.length}</h3>

      {myRegistrations.length === 0 ? (
        <p className="muted">
          You have not registered for any event yet.
        </p>
      ) : (
        <div className="grid registration-grid">
          {myRegistrations.map(registration => (
            <article className="event-card" key={registration._id}>
              
              <span className="tag">MY REGISTRATION</span>

              <h3>{registration.event?.title || "Event not found"}</h3>

              <p className="muted">
                Venue: {registration.event?.venue || "N/A"}
              </p>

              <p className="muted">
                Event Date: {registration.event?.date
                  ? new Date(registration.event.date).toLocaleString()
                  : "N/A"}
              </p>

              <p className="muted">
                Registered On: {new Date(
                  registration.createdAt
                ).toLocaleString()}
              </p>

              <span className="tag">REGISTERED</span>


            <button
                className="secondary"
                onClick={() => cancelRegistration(registration._id)}
            >
                Cancel Registration
            </button>
            </article>
          ))}
        </div>
      )}
    </section>
  )}
        <section>
          <div className="section-heading"><h2>Upcoming events</h2><button className="secondary" onClick={loadEvents}>Refresh</button></div>
          {events.length === 0 ? <p className="muted">No events yet. Admin can add the first event.</p> :
            <div className="grid">{events.map(event => (
              <article className="event-card" key={event._id}>
                <span className="tag">COLLEGE EVENT</span>
                <h3>{event.title}</h3>
                <p>{event.description}</p>
                <p className="muted">📅 {new Date(event.date).toLocaleString()}</p>
                <p className="muted">📍 {event.venue} · Capacity: {event.capacity}</p>
                {user?.role === "student" && <button onClick={() => register(event._id)}>Register now</button>}
                {user?.role === "admin" && (
    <div className="admin-actions">
      <button onClick={() => editEvent(event)}>
        Edit Event
      </button>

      <button
        className="secondary"
        onClick={() => deleteEvent(event._id)}
      >
        Delete Event
      </button>
    </div>
  )}
              </article>
            ))}</div>
          }
        </section>
        <footer>College Event Management System · Student project MVP</footer>
      </main>
    );
  }
