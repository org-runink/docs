import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createMarkdownExport, deliverMarkdown } from "@/lib/docs/export";
import type { DocPage } from "@/lib/docs/types";

export function ExportMarkdownButton({ doc }: { doc: DocPage }) {
  const handleExport = () => {
    const { blob, filename } = createMarkdownExport(doc);
    void deliverMarkdown(blob, filename).catch(() => {
      toast.error("Could not export this page. Please try again.");
    });
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="bg-card text-foreground hover:border-primary/45 hover:text-primary"
      onClick={handleExport}
    >
      <Download aria-hidden="true" />
      Export as markdown
    </Button>
  );
}