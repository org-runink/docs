import type { DocPage } from "./types";

export function createMarkdownExport(doc: Pick<DocPage, "product" | "guide" | "slug" | "rawMarkdown">) {
  return {
    filename: `${doc.product}-${doc.guide}-${doc.slug}.md`,
    blob: new Blob([doc.rawMarkdown], { type: "text/markdown;charset=utf-8" }),
  };
}

export async function deliverMarkdown(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}