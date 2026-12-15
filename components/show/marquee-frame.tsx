export function MarqueeFrame({
  children,
  compact = false,
  className = "",
}: {
  children: React.ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={`show-marquee ${compact ? "show-marquee-compact" : ""} ${className}`}>
      <div className="show-bulbs" aria-hidden="true" />
      <div className="show-marquee-inner">{children}</div>
    </div>
  );
}
