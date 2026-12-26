import { useEffect, useState } from 'react';
import './index.css';

const API_URL = 'http://localhost:5000/api/contacts';

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  notes: '',
};

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function App() {
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const notify = (msg) => {
    setStatus(msg);
    setTimeout(() => setStatus(''), 2500);
  };

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load contacts');
      setContacts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Name, email, and phone are required.');
      return;
    }

    try {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not save contact');

      notify(editingId ? 'Contact updated.' : 'Contact added.');
      setForm(emptyForm);
      setEditingId(null);
      fetchContacts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (contact) => {
    setEditingId(contact._id);
    setForm({
      name: contact.name || '',
      email: contact.email || '',
      phone: contact.phone || '',
      notes: contact.notes || '',
    });
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete contact');
      notify('Contact deleted.');
      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      fetchContacts();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredContacts = contacts.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.notes?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <span className="badge">Syntecxhub • Task 3</span>
          <h1>Contact Manager</h1>
          <p className="subtitle">Manage, search, and organize contacts in MongoDB.</p>
        </div>
        <div className="count-pill">
          {filteredContacts.length} {filteredContacts.length === 1 ? 'contact' : 'contacts'}
        </div>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {status && <div className="alert alert-success">{status}</div>}

      <section className="panel">
        <form onSubmit={handleSubmit} className="form-grid">
          <input
            name="name"
            placeholder="Full Name *"
            value={form.name}
            onChange={handleChange}
          />
          <input
            name="phone"
            placeholder="Phone Number *"
            value={form.phone}
            onChange={handleChange}
          />
          <input
            name="email"
            type="email"
            placeholder="Email Address *"
            value={form.email}
            onChange={handleChange}
          />
          <input
            name="notes"
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={handleChange}
          />

          <div className="actions full">
            <button type="submit" className="btn-primary">
              {editingId ? 'Update Contact' : 'Add Contact'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                  setError('');
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <div className="toolbar">
        <input
          placeholder="Search by name, email, phone, or notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="empty-state">Loading contacts...</div>
      ) : filteredContacts.length === 0 ? (
        <div className="empty-state">No contacts match your search yet.</div>
      ) : (
        <section className="contacts-grid">
          {filteredContacts.map((contact) => (
            <article key={contact._id} className="contact-card">
              <div className="contact-top">
                <div className="avatar">{getInitials(contact.name) || '?'}</div>
                <div>
                  <h2 className="contact-name">{contact.name}</h2>
                  <div className="contact-meta">{contact.phone}</div>
                  <div className="contact-meta">{contact.email}</div>
                </div>
              </div>

              {contact.notes && <p className="contact-notes">{contact.notes}</p>}

              <div className="card-actions">
                <button className="btn-ghost" onClick={() => handleEdit(contact)}>
                  Edit
                </button>
                <button className="btn-danger" onClick={() => handleDelete(contact._id)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}