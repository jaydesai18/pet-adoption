import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPets, deletePet } from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import Pagination from '../../components/Pagination';
import toast from 'react-hot-toast';

const BASE_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || '';

export default function AdminPets() {
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const fetchPets = async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 12 };
      if (statusFilter) params.status = statusFilter;
      const res = await getPets(params);
      setPets(res.data.pets);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPets(page); }, [page, statusFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this pet?')) return;
    try {
      await deletePet(id);
      toast.success('Pet deleted');
      fetchPets(page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main">
        <div className="flex items-center justify-between" style={{ marginBottom: 24 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)' }}>Manage Pets</h1>
            <p style={{ color: 'var(--text-muted)' }}>{total} pets total</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/admin/pets/new')}>+ Add Pet</button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {['', 'available', 'pending', 'adopted'].map((s) => (
            <button key={s} className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => { setStatusFilter(s); setPage(1); }}>
              {s || 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center" style={{ padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : pets.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🐾</div>
            <h3>No pets found</h3>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/admin/pets/new')}>Add First Pet</button>
          </div>
        ) : (
          <>
            <table className="admin-table">
              <thead>
                <tr><th>Pet</th><th>Species / Breed</th><th>Age</th><th>Status</th><th>Added</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {pets.map((pet) => {
                  const imgSrc = pet.photo && !pet.photo.startsWith('/uploads') ? pet.photo
                    : pet.photo ? `${BASE_URL}${pet.photo}` : null;
                  return (
                    <tr key={pet._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="table-pet-img">
                            {imgSrc ? <img src={imgSrc} alt={pet.name} onError={(e) => { e.target.style.display = 'none'; }} /> : '🐾'}
                          </div>
                          <strong>{pet.name}</strong>
                        </div>
                      </td>
                      <td>{pet.species} · {pet.breed}</td>
                      <td>{pet.age} {pet.ageUnit || 'yrs'}</td>
                      <td><span className={`status-badge status-${pet.status}`}>{pet.status}</span></td>
                      <td>{new Date(pet.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="table-actions">
                          <button className="btn btn-outline btn-sm" onClick={() => navigate(`/pets/${pet._id}`)}>View</button>
                          <button className="btn btn-outline btn-sm" onClick={() => navigate(`/admin/pets/edit/${pet._id}`)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(pet._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
