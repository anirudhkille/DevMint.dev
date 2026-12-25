import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ToolsNotFound() {
  return (
    <div className="bg-background min-h-screen px-5 py-16">
      <div className="mx-auto max-w-xl">
        <h1 className="text-xl font-semibold tracking-tight">Tool not found</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          The tool you are looking for does not exist or has moved.
        </p>
        <Button asChild className="mt-6">
          <Link href="/tools">Browse all tools</Link>
        </Button>
      </div>
    </div>
  );
}
