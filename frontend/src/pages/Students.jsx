
import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import './Students.css';

function Students() {
  const initialEditForm = {
    full_name: '',
    phone: '',
    email: '',
    course: '',
  };

  const [students, setStudents] = useState([]);
  const [interestedLeads, setInterestedLeads] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [registeringId, setRegisteringId] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editForm, setEditForm] = useState(initialEditForm);

  // Fetch Students and Interested Leads
  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [studentResponse, leadResponse] = await Promise.all([
        api.get('students/'),
        api.get('leads/'),
      ]);

      setStudents(studentResponse.data);

      setInterestedLeads(
        leadResponse.data.filter(
          (lead) => lead.status === 'interested'
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load student information.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Register Interested Lead as Student
  const handleRegister = async (lead) => {
    const confirmed = window.confirm(
      `Register ${lead.full_name} as a student?`
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');
    setRegisteringId(lead.id);

    try {
      await api.post('students/', {
        lead: lead.id,
      });

      setSuccess(
        `${lead.full_name} registered successfully!`
      );

      await fetchData();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.detail ||
        (data ? JSON.stringify(data) : 'Unable to register student.')
      );
    } finally {
      setRegisteringId(null);
    }
  };

  // Open Student Details
  const handleView = (student) => {
    setSelectedStudent(student);
  };

  // Start Student Editing
  const handleEdit = (student) => {
    setEditingStudentId(student.id);

    setEditForm({
      full_name: student.full_name || '',
      phone: student.phone || '',
      email: student.email || '',
      course: student.course || '',
    });

    setSelectedStudent(null);
    setError('');
    setSuccess('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Handle Edit Form Inputs
  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  // Update Student
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (editingStudentId === null) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await api.patch(
        `students/${editingStudentId}/`,
        {
          ...editForm,
          email: editForm.email || null,
        }
      );

      setSuccess('Student updated successfully!');

      setEditingStudentId(null);
      setEditForm(initialEditForm);

      await fetchData();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.detail ||
        (data ? JSON.stringify(data) : 'Unable to update student.')
      );
    } finally {
      setSaving(false);
    }
  };

  // Cancel Editing
  const handleCancelEdit = () => {
    setEditingStudentId(null);
    setEditForm(initialEditForm);
    setError('');
    setSuccess('');
  };

  // Delete Student
  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.full_name}?`
    );

    if (!confirmed) return;

    setDeletingId(student.id);
    setError('');
    setSuccess('');

    try {
      await api.delete(`students/${student.id}/`);

      if (editingStudentId === student.id) {
        setEditingStudentId(null);
        setEditForm(initialEditForm);
      }

      if (selectedStudent?.id === student.id) {
        setSelectedStudent(null);
      }

      setSuccess('Student deleted successfully!');

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to delete student.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Available Course Names
  const courses = useMemo(() => {
    return [
      ...new Set(
        students
          .map((student) => student.course)
          .filter(Boolean)
      ),
    ].sort();
  }, [students]);

  // Search and Course Filtering
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch = [
        student.student_id,
        student.full_name,
        student.phone,
        student.email,
      ].some((value) =>
        String(value || '').toLowerCase().includes(searchValue)
      );

      const matchesCourse =
        !courseFilter || student.course === courseFilter;

      return matchesSearch && matchesCourse;
    });
  }, [students, search, courseFilter]);

  return (
    <div className="students-container">

      <div className="students-page-header">
        <div>
          <h1>Student Registration</h1>
          <p>Manage student registrations and records.</p>
        </div>

        <button
          type="button"
          className="students-refresh-btn"
          onClick={fetchData}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="student-alert student-error">
          {error}
        </div>
      )}

      {success && (
        <div className="student-alert student-success">
          {success}
        </div>
      )}

      {/* Student Summary */}

      <div className="student-summary">
        <div className="student-summary-card">
          <span>Total Students</span>
          <strong>{students.length}</strong>
        </div>

        <div className="student-summary-card">
          <span>Interested Leads</span>
          <strong>{interestedLeads.length}</strong>
        </div>

        <div className="student-summary-card">
          <span>Filtered Results</span>
          <strong>{filteredStudents.length}</strong>
        </div>
      </div>

      {/* Interested Leads Registration */}

      <section className="student-section">
        <div className="student-section-header">
          <div>
            <h2>Interested Leads</h2>
            <p>Register interested leads as students.</p>
          </div>
        </div>

        {loading ? (
          <p className="student-empty">Loading leads...</p>
        ) : interestedLeads.length === 0 ? (
          <p className="student-empty">
            No interested leads available for registration.
          </p>
        ) : (
          <div className="student-lead-grid">
            {interestedLeads.map((lead) => (
              <div className="student-lead-card" key={lead.id}>
                <div>
                  <h3>{lead.full_name}</h3>
                  <p>{lead.course_interested}</p>
                  <span>{lead.phone}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleRegister(lead)}
                  disabled={registeringId !== null}
                >
                  {registeringId === lead.id
                    ? 'Registering...'
                    : 'Register Student'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Student Form */}

      {editingStudentId !== null && (
        <section className="student-section">
          <h2>Edit Student</h2>

          <form
            className="student-edit-form"
            onSubmit={handleUpdate}
          >
            <div className="student-form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="full_name"
                value={editForm.full_name}
                onChange={handleEditChange}
                required
              />
            </div>

            <div className="student-form-group">
              <label>Phone</label>
              <input
                type="tel"
                name="phone"
                value={editForm.phone}
                onChange={handleEditChange}
                maxLength="15"
                required
              />
            </div>

            <div className="student-form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={editForm.email}
                onChange={handleEditChange}
              />
            </div>

            <div className="student-form-group">
              <label>Course</label>
              <input
                type="text"
                name="course"
                value={editForm.course}
                onChange={handleEditChange}
                required
              />
            </div>

            <div className="student-form-actions">
              <button
                type="submit"
                disabled={saving}
                className="student-primary-btn"
              >
                {saving ? 'Updating...' : 'Update Student'}
              </button>

              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={saving}
                className="student-cancel-btn"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Student List */}

      <section className="student-section">
        <div className="student-section-header">
          <div>
            <h2>Registered Students</h2>
            <p>View and manage all registered students.</p>
          </div>
        </div>

        {/* Search and Filter */}

        <div className="student-filters">
          <input
            type="search"
            placeholder="Search by name, phone or student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="">All Courses</option>

            {courses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="student-empty">Loading students...</p>
        ) : filteredStudents.length === 0 ? (
          <p className="student-empty">
            No students found.
          </p>
        ) : (
          <div className="student-table-wrapper">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Course</th>
                  <th>Registered By</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <strong>{student.student_id}</strong>
                    </td>

                    <td>{student.full_name}</td>
                    <td>{student.phone}</td>
                    <td>{student.email || '-'}</td>
                    <td>{student.course}</td>
                    <td>{student.registered_by_name || '-'}</td>

                    <td className="student-actions">
                      <button
                        type="button"
                        className="student-view-btn"
                        onClick={() => handleView(student)}
                        disabled={deletingId !== null}
                      >
                        View
                      </button>

                      <button
                        type="button"
                        className="student-edit-btn"
                        onClick={() => handleEdit(student)}
                        disabled={deletingId !== null}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="student-delete-btn"
                        onClick={() => handleDelete(student)}
                        disabled={deletingId !== null}
                      >
                        {deletingId === student.id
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
      </section>

      {/* Student Details Modal */}

      {selectedStudent && (
        <div
          className="student-modal-overlay"
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className="student-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="student-modal-header">
              <h2>Student Details</h2>

              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="student-details">
              <p>
                <strong>Student ID:</strong>
                <span>{selectedStudent.student_id}</span>
              </p>

              <p>
                <strong>Full Name:</strong>
                <span>{selectedStudent.full_name}</span>
              </p>

              <p>
                <strong>Phone:</strong>
                <span>{selectedStudent.phone}</span>
              </p>

              <p>
                <strong>Email:</strong>
                <span>{selectedStudent.email || '-'}</span>
              </p>

              <p>
                <strong>Course:</strong>
                <span>{selectedStudent.course}</span>
              </p>

              <p>
                <strong>Original Lead:</strong>
                <span>{selectedStudent.lead_name || '-'}</span>
              </p>

              <p>
                <strong>Registered By:</strong>
                <span>{selectedStudent.registered_by_name || '-'}</span>
              </p>

              <p>
                <strong>Registration Date:</strong>
                <span>
                  {selectedStudent.registration_date
                    ? new Date(
                        selectedStudent.registration_date
                      ).toLocaleString()
                    : '-'}
                </span>
              </p>
            </div>

            <button
              type="button"
              className="student-modal-close-btn"
              onClick={() => setSelectedStudent(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default Students;
