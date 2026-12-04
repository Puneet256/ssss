export default function ProgressRail({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center pb-4">
      <div className="h-px w-[min(70vw,48rem)] bg-gold/15">
        <div
          className="h-px bg-gold/70"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
