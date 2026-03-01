import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createPet, updatePet, getPet } from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import toast from 'react-hot-toast';

const SPECIES = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Fish', 'Reptile', 'Other'];

export default function PetForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [photo, setPhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [form, setForm] = useState({
    name: '', species: 'Dog', breed: '', age: '', ageUnit: 'years',
    gender: 'Male', description: '', color: '', weight: '', status: 'available',
    vaccinated: false, neutered: false, photo: '',
  });

  useEffect(() => {
    if (isEdit) {
      getPet(id).then((res) => {
        const p = res.data.pet;
        setForm({
          name: p.name, species: p.species, breed: p.breed,
          age: p.age, ageUnit: p.ageUnit || 'years', gender: p.gender,
          description: p.description, color: p.color || '', weight: p.weight || '',
          status: p.status, vaccinated: p.vaccinated, neutered: p.neutered,
          photo: p.photo || '',
        });
        if (p.photo) {
          const src = p.photo.startsWith('/uploads')
            ? `${process.env.REACT_APP_API_URL?.replace('/api', '') || ''}${p.photo}` : p.photo;
          setPreviewUrl(src);
        }
      }).finally(() => setFetching(false));
    }
  }, [id, isEdit]);

  const set = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (k !== 'photo') fd.append(k, v); });
      if (photo) fd.append('photo', photo);

      if (isEdit) {
        await updatePet(id, fd);
        toast.success('Pet updated successfully!');
      } else {
        await createPet(fd);
        toast.success('Pet added successfully!');
      }
      navigate('/admin/pets');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save pet');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main">
        <div style={{ maxWidth: 700 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/admin/pets')}>← Back</button>
            <h1 style={{ fontFamily: 'var(--font-display)' }}>{isEdit ? 'Edit Pet' : 'Add New Pet'}</h1>
          </div>

          <div className="card" style={{ padding: 28 }}>
            <form onSubmit={handleSubmit}>
              {/* Photo Upload */}
              <div className="form-group">
                <label className="form-label">Pet Photo</label>
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ width: 120, height: 120, borderRadius: 'var(--radius)', background: 'var(--primary-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                    {previewUrl ? <img src={previewUrl} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={() => setPreviewUrl('')} />
                      : <span style={{ fontSize: '2.5rem' }}>🐾</span>}
                  </div>
                  <div>
                    <input type="file" accept="image/*" id="photo-upload" style={{ display: 'none' }} onChange={handlePhotoChange} />
                    <label htmlFor="photo-upload" className="btn btn-outline btn-sm" style={{ cursor: 'pointer', marginBottom: 8 }}>
                      📷 Upload Photo
                    </label>
                    <p className="form-hint">Or provide a URL below (used if no file uploaded)</p>
                    <input className="form-control" placeholder="https://example.com/pet.jpg"
                      value={form.photo} onChange={set('photo')} style={{ marginTop: 8 }} />
                  </div>
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input className="form-control" required value={form.name} onChange={set('name')} placeholder="e.g. Buddy" />
                </div>
                <div className="form-group">
                  <label className="form-label">Species *</label>
                  <select className="form-control" value={form.species} onChange={set('species')}>
                    {SPECIES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Breed *</label>
                  <input className="form-control" required value={form.breed} onChange={set('breed')} placeholder="e.g. Golden Retriever" />
                </div>
                <div className="form-group">
                  <label className="form-label">Gender *</label>
                  <select className="form-control" value={form.gender} onChange={set('gender')}>
                    <option>Male</option><option>Female</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Age *</label>
                  <input className="form-control" type="number" required min="0" value={form.age} onChange={set('age')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Age Unit</label>
                  <select className="form-control" value={form.ageUnit} onChange={set('ageUnit')}>
                    <option value="years">Years</option><option value="months">Months</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Color</label>
                  <input className="form-control" value={form.color} onChange={set('color')} placeholder="e.g. Golden" />
                </div>
                <div className="form-group">
                  <label className="form-label">Weight (kg)</label>
                  <input className="form-control" type="number" min="0" step="0.1" value={form.weight} onChange={set('weight')} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-control" required rows={4} value={form.description} onChange={set('description')} placeholder="Describe the pet's personality, history, and ideal home..." />
              </div>

              {isEdit && (
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-control" value={form.status} onChange={set('status')}>
                    <option value="available">Available</option>
                    <option value="pending">Pending</option>
                    <option value="adopted">Adopted</option>
                  </select>
                </div>
              )}

              <div style={{ display: 'flex', gap: 20, marginBottom: 24 }}>
                <div className="checkbox-group">
                  <input type="checkbox" id="vaccinated" checked={form.vaccinated} onChange={set('vaccinated')} />
                  <label htmlFor="vaccinated" className="form-label" style={{ margin: 0 }}>💉 Vaccinated</label>
                </div>
                <div className="checkbox-group">
                  <input type="checkbox" id="neutered" checked={form.neutered} onChange={set('neutered')} />
                  <label htmlFor="neutered" className="form-label" style={{ margin: 0 }}>✂️ Neutered</label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="btn btn-outline" onClick={() => navigate('/admin/pets')}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : isEdit ? '✓ Update Pet' : '+ Add Pet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
