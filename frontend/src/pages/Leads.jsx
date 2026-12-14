
import { useEffect, useState } from 'react';
import api from '../api/axios';
import './Leads.css';

function Leads() {
  const initialForm = {
    full_name: '',
    phone: '',
    email: '',
    course_interested: '',
    source: 'walk_in',
  };

  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);

  // Fetch Leads
  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('leads/');
      setLeads(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load leads.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // Handle Form Inputs
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Create / Update Lead
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const payload = {
        ...form,
        email: form.email || null,
      };

      if (editingId !== null) {
        await api.patch(`leads/${editingId}/`, payload);
        setSuccess('Lead updated successfully!');
      } else {
        await api.post('leads/', payload);
        setSuccess('Lead created successfully!');
      }

      setForm(initialForm);
      setEditingId(null);

      await fetchLeads();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.detail ||
        (data ? JSON.stringify(data) : 'Unable to save lead.')
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit Lead
  const handleEdit = (lead) => {
    setEditingId(lead.id);

    setForm({
      full_name: lead.full_name,
      phone: lead.phone,
      email: lead.email || '',
      course_interested: lead.course_interested,
      source: lead.source,
    });

    setError('');
    setSuccess('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Cancel Edit
  const handleCancel = () => {
    setEditingId(null);
    setForm(initialForm);
    setError('');
    setSuccess('');
  };

  // Delete Lead
  const handleDelete = async (lead) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${lead.full_name}?`
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');
    setDeletingId(lead.id);

    try {
      await api.delete(`leads/${lead.id}/`);

      if (editingId === lead.id) {
        setEditingId(null);
        setForm(initialForm);
      }

      setSuccess('Lead deleted successfully!');

      await fetchLeads();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to delete lead.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Update Lead Status
  const handleStatusChange = async (leadId, newStatus) => {
    setError('');
    setSuccess('');
    setUpdatingStatusId(leadId);

    try {
      await api.patch(`leads/${leadId}/`, {
        status: newStatus,
      });

      setSuccess('Lead status updated successfully!');

      await fetchLeads();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.detail ||
        (data ? JSON.stringify(data) : 'Unable to update status.')
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  return (
    <div className="leads-container">

      <h1>Telecaller Lead Management</h1>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {success && (
        <p className="success-message">{success}</p>
      )}

      {/* Create / Edit Form */}

      <h2>
        {editingId !== null ? 'Edit Lead' : 'Create New Lead'}
      </h2>

      <form onSubmit={handleSubmit} className="lead-form">

        <label>Full Name</label>
        <input
          type="text"
          name="full_name"
          value={form.full_name}
          onChange={handleChange}
          placeholder="Enter full name"
          required
        />

        <label>Phone</label>
        <input
          type="tel"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="Enter phone number"
          maxLength="15"
          required
        />

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter email"
        />

        <label>Course Interested</label>
        <input
          type="text"
          name="course_interested"
          value={form.course_interested}
          onChange={handleChange}
          placeholder="Enter course"
          required
        />

        <label>Lead Source</label>
        <select
          name="source"
          value={form.source}
          onChange={handleChange}
        >
          <option value="walk_in">Walk In</option>
          <option value="website">Website</option>
          <option value="phone">Phone</option>
          <option value="referral">Referral</option>
        </select>

        <button type="submit" disabled={saving}>
          {saving
            ? 'Saving...'
            : editingId !== null
              ? 'Update Lead'
              : 'Create Lead'}
        </button>

        {editingId !== null && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
          >
            Cancel
          </button>
        )}

      </form>

      <hr />

      {/* Lead List */}

      <div className="lead-list-header">
        <h2>Total Leads: {leads.length}</h2>

        <button
          type="button"
          onClick={fetchLeads}
          disabled={loading}
        >
          Refresh Leads
        </button>
      </div>

      {loading ? (
        <p>Loading leads...</p>
      ) : leads.length === 0 ? (
        <p>No leads available.</p>
      ) : (
        <div className="table-container">

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Course</th>
                <th>Source</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td>{lead.full_name}</td>
                  <td>{lead.phone}</td>
                  <td>{lead.email || '-'}</td>
                  <td>{lead.course_interested}</td>
                  <td>{lead.source}</td>

                  {/* Status Update */}

                  <td>
                    <select
                      className="lead-status-select"
                      value={lead.status}
                      disabled={
                        lead.status === 'converted' ||
                        updatingStatusId === lead.id
                      }
                      onChange={(e) =>
                        handleStatusChange(
                          lead.id,
                          e.target.value
                        )
                      }
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="interested">Interested</option>
                      <option value="not_interested">Not Interested</option>
                      <option value="converted">Converted</option>
                    </select>
                  </td>

                  {/* Edit / Delete */}

                  <td className="lead-actions">
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => handleEdit(lead)}
                      disabled={
                        deletingId !== null ||
                        updatingStatusId !== null
                      }
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDelete(lead)}
                      disabled={
                        deletingId !== null ||
                        updatingStatusId !== null
                      }
                    >
                      {deletingId === lead.id
                        ? 'Deleting...'
                        : 'Delete'}
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>

        </div>
      )}

    </div>
  );
}

export default Leads;
