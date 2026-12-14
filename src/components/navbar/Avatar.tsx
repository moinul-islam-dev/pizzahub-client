export function Avatar({
  src,
  name,
  size = "h-10 w-10",
}: {
  src?: string | null;
  name?: string;
  size?: string;
}) {
  if (src) {
    return (
      <span
        className={`inline-block shrink-0 overflow-hidden rounded-full ${size}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="h-full w-full object-cover" />
      </span>
    );
  }

  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground ${size}`}
    >
      {(name || "P").charAt(0).toUpperCase()}
    </span>
  );
}
