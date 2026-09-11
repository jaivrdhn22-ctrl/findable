import Link from 'next/link';

export default function Home() {
  return (
    <main style={{ padding: '4rem 2rem', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2.5rem', color: '#38bdf8' }}>Findable Owner Console</h1>
      <p style={{ color: '#94a3b8', fontSize: '1.1rem', maxWidth: '600px', margin: '1rem auto 2rem' }}>
        Manage PG blueprints, track seat occupancy, automate rent billing, and handle join code approvals from your web browser.
      </p>
      <Link
        href="/dashboard"
        style={{
          display: 'inline-block',
          backgroundColor: '#0284c7',
          color: '#ffffff',
          padding: '0.8rem 1.6rem',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: 600,
        }}
      >
        Go to Owner Dashboard
      </Link>
    </main>
  );
}
