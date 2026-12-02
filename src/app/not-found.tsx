import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { LogoMark } from "@/components/shell/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="flex max-w-sm flex-col items-center text-center">
        <LogoMark className="size-12" />
        <p className="mt-6 font-mono text-xs text-fg-subtle">404</p>
        <h1 className="mt-1 text-xl font-semibold">We couldn’t find that page</h1>
        <p className="mt-2 text-sm text-fg-muted">The household or record may have been archived, or the link is out of date.</p>
        <ButtonLink href="/dashboard" variant="primary" className="mt-6">
          <Compass aria-hidden />
          Back to dashboard
        </ButtonLink>
      </div>
    </main>
  );
}
