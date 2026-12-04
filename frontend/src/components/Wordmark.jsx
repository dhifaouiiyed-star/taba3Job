export default function Wordmark({ className = '', light = false }) {
  return (
    <span className={`inline-flex items-baseline gap-1.5 leading-none ${className}`}>
      <span
        aria-hidden="true"
        className="inline-block size-[0.42em] translate-y-[-0.08em] rounded-full bg-signal"
      />
      <span className={`font-display text-[1em] tracking-tight ${light ? 'text-paper-light' : 'text-ink'}`}>
        taba3<em className="italic">Job</em>
      </span>
    </span>
  );
}
