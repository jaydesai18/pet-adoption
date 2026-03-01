import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPets } from '../utils/api';
import PetCard from '../components/PetCard';

export default function Home() {
  const navigate = useNavigate();
  const [featuredPets, setFeaturedPets] = useState([]);
  const [stats, setStats] = useState({ available: 0, adopted: 0 });

  useEffect(() => {
    getPets({ limit: 6 }).then((res) => {
      setFeaturedPets(res.data.pets);
      setStats({ available: res.data.total, adopted: 24 }); // demo adopted count
    }).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <h1>Find Your Perfect <span>Furry Friend</span></h1>
          <p>Every pet deserves a loving home. Browse our available animals and give a deserving pet their forever family.</p>
          <div className="hero-btns">
            <button className="hero-btn-primary" onClick={() => navigate('/pets')}>🐾 Browse Pets</button>
            <button className="hero-btn-outline" onClick={() => navigate('/register')}>Get Started</button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="section" style={{ background: 'white', padding: '48px 0' }}>
        <div className="container">
          <div className="stats-row">
            <div className="stat-card"><div className="stat-num">{stats.available}+</div><div className="stat-label">Pets Available</div></div>
            <div className="stat-card"><div className="stat-num">500+</div><div className="stat-label">Happy Adoptions</div></div>
            <div className="stat-card"><div className="stat-num">5</div><div className="stat-label">Species</div></div>
            <div className="stat-card"><div className="stat-num">100%</div><div className="stat-label">Love Guaranteed</div></div>
          </div>
        </div>
      </section>

      {/* Featured Pets */}
      <section className="section">
        <div className="container">
          <div className="text-center mb-6" style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: '2rem', marginBottom: 8 }}>Meet Our Pets 🐾</h2>
            <p style={{ color: 'var(--text-muted)' }}>These wonderful animals are looking for their forever homes</p>
          </div>
          <div className="pet-grid">
            {featuredPets.map((pet) => <PetCard key={pet._id} pet={pet} />)}
          </div>
          {featuredPets.length > 0 && (
            <div className="text-center mt-6" style={{ marginTop: 40 }}>
              <button className="btn btn-primary" onClick={() => navigate('/pets')}>
                View All Pets →
              </button>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="section" style={{ background: 'white' }}>
        <div className="container">
          <div className="text-center mb-6" style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: '2rem', marginBottom: 8 }}>How Adoption Works</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32 }}>
            {[
              { step: '01', icon: '🔍', title: 'Browse Pets', desc: 'Search through our available pets using filters for species, breed, and age.' },
              { step: '02', icon: '📝', title: 'Apply to Adopt', desc: 'Fill out our simple adoption application form for your chosen pet.' },
              { step: '03', icon: '✅', title: 'Get Approved', desc: 'Our team reviews your application and gets back to you quickly.' },
              { step: '04', icon: '🏠', title: 'Welcome Home', desc: 'Bring your new companion home and start your journey together!' },
            ].map((item) => (
              <div key={item.step} style={{ textAlign: 'center', padding: '16px' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>{item.icon}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>STEP {item.step}</div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{item.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'var(--primary-pale)', padding: '64px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: 12 }}>Ready to Find Your New Best Friend?</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>Create an account and start your adoption journey today.</p>
        <button className="btn btn-primary" style={{ padding: '14px 36px', fontSize: '1rem' }} onClick={() => navigate('/register')}>
          🐾 Start Adopting
        </button>
      </section>
    </div>
  );
}
