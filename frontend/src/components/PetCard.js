import React from 'react';
import { useNavigate } from 'react-router-dom';

const speciesEmoji = { Dog: '🐶', Cat: '🐱', Bird: '🐦', Rabbit: '🐰', Fish: '🐟', Reptile: '🦎', Other: '🐾' };

export default function PetCard({ pet }) {
  const navigate = useNavigate();
  const emoji = speciesEmoji[pet.species] || '🐾';

  return (
    <div className="card pet-card" onClick={() => navigate(`/pets/${pet._id}`)}>
      <div className="pet-card-img">
        {pet.photo && !pet.photo.startsWith('/uploads') ? (
          <img src={pet.photo} alt={pet.name} onError={(e) => { e.target.style.display='none'; }} />
        ) : pet.photo ? (
          <img src={`${process.env.REACT_APP_API_URL?.replace('/api','') || ''}${pet.photo}`} alt={pet.name}
            onError={(e) => { e.target.style.display='none'; }} />
        ) : (
          <span style={{ fontSize: '4rem' }}>{emoji}</span>
        )}
      </div>
      <div className="pet-card-body">
        <div className="flex items-center justify-between mb-4">
          <h3 className="pet-card-name">{pet.name}</h3>
          <span className={`status-badge status-${pet.status}`}>{pet.status}</span>
        </div>
        <p className="pet-card-breed">{pet.species} · {pet.breed}</p>
        <div className="pet-card-tags">
          <span className="tag">{pet.age} {pet.ageUnit || 'years'}</span>
          <span className="tag">{pet.gender}</span>
          {pet.vaccinated && <span className="tag green">💉 Vaccinated</span>}
          {pet.neutered && <span className="tag gray">✂️ Neutered</span>}
        </div>
        <button className="btn btn-primary w-full btn-sm">View Details →</button>
      </div>
    </div>
  );
}
