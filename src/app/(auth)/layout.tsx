/**
 * Auth screens are full-viewport background images with the headline sitting directly on the image
 * (no card, no backdrop). Stage 1 builds them. Until then this is a plain frame.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main className="grid min-h-dvh place-items-center p-6">{children}</main>;
}
