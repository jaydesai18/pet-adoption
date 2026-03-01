import React, { useEffect, useState, useCallback } from 'react';
import { getPets, getBreeds } from '../utils/api';
import PetCard from '../components/PetCard';
import Pagination from '../components/Pagination';

const SPECIES = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Fish', 'Reptile', 'Other'];

export default function Pets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [breeds, setBreeds] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ search: '', species: '', breed: '', minAge: '', maxAge: '' });
  const [search, setSearch] = useState('');

  const fetchPets = useCallback(async (currentPage, currentFilters) => {
    setLoading(true);
    try {
      const params = { page: currentPage, limit: 9, ...currentFilters };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await getPets(params);
      setPets(res.data.pets);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPets(page, filters);
  }, [page, filters, fetchPets]);

  useEffect(() => {
    getBreeds().then((res) => setBreeds(res.data.breeds)).catch(() => {});
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, search }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ search: '', species: '', breed: '', minAge: '', maxAge: '' });
    setSearch('');
    setPage(1);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-inner">
          <h1>Browse Pets 🐾</h1>
          <p>{total} pets available for adoption</p>
        </div>
      </div>

      <div className="container section" style={{ paddingTop: 32 }}>
        {/* Filters */}
        <div className="filters">
          <form onSubmit={handleSearch}>
            <div className="filters-grid">
              <div>
                <label className="form-label">Search</label>
                <input
                  className="form-control"
                  placeholder="Search by name or breed..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label">Species</label>
                <select className="form-control" name="species" value={filters.species} onChange={handleFilterChange}>
                  <option value="">All Species</option>
                  {SPECIES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Breed</label>
                <select className="form-control" name="breed" value={filters.breed} onChange={handleFilterChange}>
                  <option value="">All Breeds</option>
                  {breeds.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Max Age (years)</label>
                <input
                  className="form-control" type="number" name="maxAge"
                  placeholder="e.g. 5" min="0" value={filters.maxAge}
                  onChange={handleFilterChange}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                <button type="submit" className="btn btn-primary btn-sm">Search</button>
                <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>Clear</button>
              </div>
            </div>
          </form>
        </div>

        {loading ? (
          <div className="text-center" style={{ padding: 80 }}>
            <div className="spinner" style={{ margin: '0 auto' }} />
          </div>
        ) : pets.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🐾</div>
            <h3>No Pets Found</h3>
            <p>Try adjusting your search filters</p>
            <button className="btn btn-outline mt-4" onClick={clearFilters} style={{ marginTop: 16 }}>Clear Filters</button>
          </div>
        ) : (
          <>
            <div className="pet-grid">
              {pets.map((pet) => <PetCard key={pet._id} pet={pet} />)}
            </div>
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
