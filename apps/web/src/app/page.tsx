import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="max-w-xl text-center">
        <p className="mb-3 text-sm uppercase tracking-widest text-primary">Findable</p>
        <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl">
          Your PG, digitally managed
        </h1>
        <p className="mb-8 text-muted-foreground">
          Owners operate their property through an interactive digital twin. Tenants manage their
          stay in one simple interface.
        </p>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link href="/login">
            <Button>Sign in</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
