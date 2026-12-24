/** The WOW! wordmark. The letters take the current text colour; the dot stays orange. */
export function Logo({ className, decorative = false }: { className?: string; decorative?: boolean }) {
  return (
    <svg className={className} viewBox="221 285 513 140" role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : 'WOW!'} aria-hidden={decorative || undefined}>
      <path fill="currentColor" stroke="currentColor" fillRule="evenodd" strokeWidth="2" strokeLinejoin="round" d="M223 295H260L277 363L294.5 295H327L344 363L361 295H398L363 417H328L310.5 349L292.5 417H258ZM454.7 291.8a63.7 63.7 0 1 0 0 127.4a63.7 63.7 0 1 0 0-127.4Zm0 34.2a29.5 29.5 0 1 1 0 59a29.5 29.5 0 1 1 0-59ZM511 295H545L561.5 363L578.5 295H611L627.5 363L643.5 295H680L647 417H610L594.5 349L578.5 417H541ZM689.5 289L732 287L713 375H688Z" />
      <circle cx="698" cy="404" r="19.5" fill="var(--orange)" />
    </svg>
  );
}
