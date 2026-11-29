import React, { useState } from 'react';
import { Search, ExternalLink, CheckCircle, Tv, Music, Sparkles, X } from 'lucide-react';
import Button from '../common/Button';

export default function OttPlatformsSection({
  platforms = [],
  onSelectPlatform,
  pendingPlatformBanner = null,
  onDismissBanner,
  onSubscribe
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredPlatforms = platforms.filter((plat) => {
    const matchesCategory =
      selectedCategory === 'All' || plat.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch = plat.name.toLowerCase().includes(searchTerm.toLowerCase().trim());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="ott-section" style={{ marginBottom: '2rem' }}>
      {/* Return banner after opening external subscription link */}
      {pendingPlatformBanner && (
        <div
          className="ott-return-banner card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            padding: '1rem 1.25rem',
            marginBottom: '1.25rem',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16) 0%, rgba(6, 182, 212, 0.12) 100%)',
            border: '1px solid var(--primary)',
            boxShadow: '0 0 20px rgba(16, 185, 129, 0.25)',
            borderRadius: 'var(--radius-md)',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: '260px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'rgba(16, 185, 129, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)'
              }}
            >
              <Sparkles size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                Did you subscribe to <span style={{ color: '#34d399' }}>{pendingPlatformBanner.name}</span>? Record it now.
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Keep your renewal dates and expense logs synchronized
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ minHeight: '44px', padding: '0 1.25rem' }}
              onClick={() => onSelectPlatform(pendingPlatformBanner)}
            >
              Yes, record it
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ minHeight: '44px', padding: '0 1rem' }}
              onClick={onDismissBanner}
            >
              Not yet
            </button>
          </div>
        </div>
      )}

      {/* Header and Controls */}
      <div className="card" style={{ padding: '1.5rem', background: 'var(--bg-card)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.25rem'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
                OTT Platforms
              </h2>
              <span className="badge badge-income" style={{ fontSize: '0.75rem' }}>
                {platforms.length} Platforms
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Subscribe on the official provider website, then record your plan details below.
            </p>
          </div>

          {/* Category Filter Chips */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['All', 'Video', 'Music'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-outline'}`}
                style={{
                  minHeight: '44px',
                  padding: '0 1rem',
                  fontSize: '0.8125rem',
                  borderRadius: '9999px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem'
                }}
              >
                {cat === 'Video' && <Tv size={14} />}
                {cat === 'Music' && <Music size={14} />}
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Search bar */}
        <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '0.875rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none'
            }}
          />
          <input
            type="text"
            className="form-input"
            style={{
              paddingLeft: '2.5rem',
              paddingRight: searchTerm ? '2.5rem' : '1rem',
              minHeight: '44px',
              fontSize: '0.9rem'
            }}
            placeholder="Search OTT platforms (e.g., Netflix, Spotify, JioHotstar)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              style={{
                position: 'absolute',
                right: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px'
              }}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Platforms Grid */}
        {filteredPlatforms.length === 0 ? (
          <div
            style={{
              padding: '2rem',
              textAlign: 'center',
              color: 'var(--text-muted)',
              border: '1px dashed var(--border)',
              borderRadius: 'var(--radius-sm)'
            }}
          >
            No OTT platforms found matching "{searchTerm}" in category "{selectedCategory}".
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
              gap: '1rem'
            }}
          >
            {filteredPlatforms.map((plat) => {
              const isVideo = plat.category === 'Video';
              return (
                <div
                  key={plat.name}
                  className="ott-card"
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.125rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    transition: 'all 0.2s ease',
                    position: 'relative'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span
                        className="badge"
                        style={{
                          background: isVideo ? 'rgba(59, 130, 246, 0.12)' : 'rgba(163, 230, 53, 0.12)',
                          color: isVideo ? '#60a5fa' : '#a3e635',
                          border: `1px solid ${isVideo ? 'rgba(59, 130, 246, 0.3)' : 'rgba(163, 230, 53, 0.3)'}`,
                          fontSize: '0.7rem',
                          gap: '0.25rem'
                        }}
                      >
                        {isVideo ? <Tv size={12} /> : <Music size={12} />}
                        {plat.category}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', letterSpacing: '0.02em' }}>
                        Official
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                      {plat.name}
                    </h3>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                        textOverflow: 'ellipsis',
                        overflow: 'hidden',
                        whiteSpace: 'nowrap'
                      }}
                      title={plat.url}
                    >
                      {plat.url.replace(/^https?:\/\/(www\.)?/, '')}
                    </div>
                  </div>

                  {/* Action Buttons: Subscribe & I bought this */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{
                        minHeight: '44px',
                        width: '100%',
                        fontSize: '0.8125rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                      }}
                      onClick={() => onSubscribe(plat)}
                      title={`Open official ${plat.name} website`}
                    >
                      <span>Subscribe</span>
                      <ExternalLink size={14} />
                    </button>

                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{
                        minHeight: '44px',
                        width: '100%',
                        fontSize: '0.8125rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                      }}
                      onClick={() => onSelectPlatform(plat)}
                      title={`Record an existing or completed purchase for ${plat.name}`}
                    >
                      <CheckCircle size={14} />
                      <span>I bought this</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
