/** A padlock drawn in CSS (see .lock-icon in globals.css). It takes the colour of the surrounding text. */
export function LockIcon({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`lock-icon ${className}`} />;
}
