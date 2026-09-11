import React from 'react';

export default function DashboardPage() {
  return (
    <div style={{ padding: '2rem' }}>
      <header style={{ borderBottom: '1px solid #334155', paddingBottom: '1rem', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', color: '#f8fafc' }}>PG Property Dashboard</h1>
        <p style={{ margin: '0.4rem 0 0', color: '#94a3b8' }}>Web control center (scaffold)</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '10px', padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 0.5rem', color: '#38bdf8' }}>Property Analytics</h3>
          <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>Occupancy Rate: 83.3% (35/42 seats)</p>
        </div>

        <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '10px', padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 0.5rem', color: '#38bdf8' }}>Billing & Invoices</h3>
          <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>Total Rent Collected: ₹2,97,500</p>
        </div>

        <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '10px', padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 0.5rem', color: '#38bdf8' }}>Pending Join Requests</h3>
          <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>1 Request awaiting verification</p>
        </div>
      </div>
    </div>
  );
}
