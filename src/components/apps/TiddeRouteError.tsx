import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TiddeRouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="py-12 text-center">
      <h1 className="text-lg font-semibold">This TIDDE page could not open</h1>
      <Button className="mt-4" variant="outline" onClick={async () => { await router.invalidate(); reset(); }}>
        <RefreshCw /> Try again
      </Button>
    </div>
  );
}