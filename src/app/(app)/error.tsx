"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/misc";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Hook point for an error reporter (Sentry, Datadog…).
    console.error(error);
  }, [error]);

  return (
    <Card>
      <EmptyState
        icon={<AlertTriangle />}
        title="This page couldn’t load"
        body={error.digest ? `Something went wrong on our side. Reference: ${error.digest}` : "Something went wrong while loading this page."}
        action={
          <Button variant="primary" onClick={reset}>
            Try again
          </Button>
        }
      />
    </Card>
  );
}
