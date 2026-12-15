export function Alert({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-2xl border border-bad/30 bg-badbg px-4 py-3 text-sm text-bad">
      {children}
    </p>
  );
}
