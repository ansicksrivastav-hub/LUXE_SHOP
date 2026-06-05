import React from 'react';

export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--glass-border)',
      padding: '40px 80px',
      marginTop: 'auto',
      background: 'rgba(10, 12, 22, 0.9)',
      textAlign: 'center'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '24px',
        marginBottom: '24px'
      }}>
        <div style={{ textAlign: 'left' }}>
          <h3 className="gradient-text-accent" style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px' }}>LUXE SHOP</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '300px' }}>
            Next-generation full-stack e-commerce experience powered by state of the art artificial intelligence.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '40px' }}>
          <div>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '12px' }}>Shopping</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <li>Browse Catalog</li>
              <li>Featured Offers</li>
              <li>Terms of Service</li>
            </ul>
          </div>
          <div>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '12px' }}>AI Assist</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <li>Nova Assistant</li>
              <li>Custom Suggestions</li>
              <li>Semantic Search</li>
            </ul>
          </div>
        </div>
      </div>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        &copy; {new Date().getFullYear()} LUXE SHOP. All rights reserved.
      </p>
    </footer>
  );
}
