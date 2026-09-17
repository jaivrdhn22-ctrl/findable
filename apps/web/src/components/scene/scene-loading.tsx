'use client';

interface SceneLoadingProps {
  message?: string;
}

export function SceneLoading({ message = 'Loading 3D view…' }: SceneLoadingProps) {
  return (
    <div className="flex h-[min(520px,60vh)] items-center justify-center rounded-lg border border-border bg-secondary/20">
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

interface SceneErrorProps {
  message: string;
  onRetry?: () => void;
}

export function SceneError({ message, onRetry }: SceneErrorProps) {
  return (
    <div className="flex h-[min(520px,60vh)] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-secondary/20 p-6 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function SceneEmpty({ message = 'No floors configured yet. Add structure to see your PG in 3D.' }: { message?: string }) {
  return (
    <div className="flex h-[min(520px,60vh)] items-center justify-center rounded-lg border border-dashed border-border bg-secondary/20 p-6 text-center">
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
