import { Link } from "@tanstack/react-router";
import { AlertTriangle, Check, Copy, Info, Lightbulb, OctagonAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { slugifyHeading } from "@/lib/docs/okf";
import { resolveDocLink, resolveImage } from "@/lib/docs/links";
import { withBase } from "@/lib/brand";

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Code copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy code");
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-lg border border-border bg-code-bg text-code-fg">
      <div className="flex items-center justify-between border-b border-border/30 px-3.5 py-1.5 text-xs text-code-fg/70">
        <span className="font-mono uppercase tracking-wider">{lang || "text"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs text-code-fg/80 transition-colors hover:bg-code-fg/10 hover:text-code-fg"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[0.84rem] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Callout({ kind, title, children }: { kind: string; title: string; children: ReactNode }) {
  const styles: Record<string, { box: string; icon: ReactNode; label: string }> = {
    info: {
      box: "border-tone-info/35 bg-tone-info-wash text-foreground",
      icon: <Info className="h-4 w-4 shrink-0 text-tone-info" />,
      label: title || "Note",
    },
    tip: {
      box: "border-tone-ok/35 bg-tone-ok-wash text-foreground",
      icon: <Lightbulb className="h-4 w-4 shrink-0 text-tone-ok" />,
      label: title || "Tip",
    },
    warning: {
      box: "border-tone-warn/35 bg-tone-warn-wash text-foreground",
      icon: <AlertTriangle className="h-4 w-4 shrink-0 text-tone-warn" />,
      label: title || "Warning",
    },
    danger: {
      box: "border-tone-danger/35 bg-tone-danger-wash text-foreground",
      icon: <OctagonAlert className="h-4 w-4 shrink-0 text-tone-danger" />,
      label: title || "Critical",
    },
  };

  const cfg = styles[kind] ?? styles["info"]!;

  return (
    <div className={`my-5 rounded-lg border px-4 py-3.5 ${cfg.box}`}>
      <div className="mb-1 flex items-center gap-2 text-sm font-semibold">
        {cfg.icon}
        <span>{cfg.label}</span>
      </div>
      <div className="text-sm leading-relaxed [&>p]:my-1.5">{children}</div>
    </div>
  );
}

// The page being rendered, so a link can be resolved against where it was written. Set at the
// start of every MarkdownRenderer render; rendering is synchronous, so it cannot go stale.
let currentDocId: string | undefined;

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Match code, bold, italic, or markdown links
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(<code key={key++}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(<strong key={key++}>{renderInline(token.slice(2, -2))}</strong>);
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(<em key={key++}>{renderInline(token.slice(1, -1))}</em>);
    } else if (token.startsWith("![")) {
      const imageMatch = /^!\[([^\]]*)\]\(([^)\s]+)[^)]*\)$/.exec(token);
      const publicPath = imageMatch ? resolveImage(imageMatch[2] ?? "", currentDocId ?? "") : undefined;
      if (imageMatch && publicPath) {
        nodes.push(
          <img
            key={key++}
            src={withBase(publicPath)}
            alt={imageMatch[1] ?? ""}
            loading="lazy"
            className="my-4 h-auto max-h-72 w-auto max-w-full rounded-md"
          />,
        );
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const label = linkMatch[1] ?? "";
        const href = linkMatch[2] ?? "#";
        const target = resolveDocLink(href, currentDocId ?? "");
        const docParts = target?.kind === "doc" ? target.id.split("/") : undefined;
        if (target?.kind === "doc" && docParts) {
          nodes.push(
            <Link
              key={key++}
              to="/$product/$guide/$slug"
              params={{
                product: docParts[0]!,
                guide: docParts[1]!,
                slug: docParts[2]!,
              }}
              hash={target.hash.replace(/^#/, "") || undefined}
            >
              {label}
            </Link>,
          );
        } else if (href.startsWith("http://") || href.startsWith("https://")) {
          nodes.push(
            <a key={key++} href={href} target="_blank" rel="noreferrer">
              {label}
            </a>,
          );
        } else {
          nodes.push(
            <a key={key++} href={href}>
              {label}
            </a>,
          );
        }
      } else {
        nodes.push(token);
      }
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

export function MarkdownRenderer({ content, docId }: { content: string; docId?: string }) {
  currentDocId = docId;
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  const seenHeadings = new Map<string, number>();
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Skip duplicate top-level H1 (rendered in page header)
    if (/^#\s+/.test(trimmed)) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i++;
      }
      i++; // consume closing fence
      blocks.push(<CodeBlock key={key++} code={codeLines.join("\n")} lang={lang} />);
      continue;
    }

    // GitBook callout or stepper: :::info Title ... :::
    const directiveMatch = /^:::(info|tip|warning|danger|steps)(?:\s+(.*))?$/.exec(trimmed);
    if (directiveMatch) {
      const kind = directiveMatch[1] ?? "info";
      const title = (directiveMatch[2] ?? "").trim();
      const innerLines: string[] = [];
      i++;
      while (i < lines.length && (lines[i] ?? "").trim() !== ":::") {
        innerLines.push(lines[i] ?? "");
        i++;
      }
      i++; // consume closing :::

      if (kind === "steps") {
        const stepItems: { heading: string; body: string[] }[] = [];
        for (const inner of innerLines) {
          const stepHead = /^\d+\.\s+(.*)$/.exec(inner.trim());
          if (stepHead) {
            stepItems.push({ heading: stepHead[1] ?? "", body: [] });
          } else if (stepItems.length > 0 && inner.trim()) {
            stepItems[stepItems.length - 1]!.body.push(inner.trim());
          }
        }
        blocks.push(
          <ol key={key++} className="my-5 space-y-4 border-l-2 border-border pl-6 list-none">
            {stepItems.map((step, idx) => (
              <li key={idx} className="relative">
                <span className="absolute -left-[2.15rem] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-primary/30 bg-tone-ok-wash font-mono text-xs font-semibold text-primary">
                  {idx + 1}
                </span>
                <div className="font-semibold text-foreground">{renderInline(step.heading)}</div>
                {step.body.map((b, bIdx) => (
                  <p key={bIdx} className="mt-1 text-sm text-muted-foreground">
                    {renderInline(b)}
                  </p>
                ))}
              </li>
            ))}
          </ol>,
        );
      } else {
        blocks.push(
          <Callout key={key++} kind={kind} title={title}>
            <MarkdownRenderer content={innerLines.join("\n")} />
          </Callout>,
        );
      }
      continue;
    }

    // Headings (H2, H3, H4)
    const headingMatch = /^(#{2,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = (headingMatch[1] ?? "##").length;
      const text = (headingMatch[2] ?? "").replace(/\s+#+\s*$/, "").trim();
      const baseId = slugifyHeading(text);
      const count = seenHeadings.get(baseId) ?? 0;
      seenHeadings.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count}`;

      if (level === 2) {
        blocks.push(
          <h2 key={key++} id={id}>
            {renderInline(text)}
          </h2>,
        );
      } else if (level === 3) {
        blocks.push(
          <h3 key={key++} id={id}>
            {renderInline(text)}
          </h3>,
        );
      } else {
        blocks.push(
          <h4 key={key++} id={id} className="mt-4 mb-1.5 text-sm font-semibold text-foreground">
            {renderInline(text)}
          </h4>,
        );
      }
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push(<hr key={key++} className="my-6 border-border" />);
      i++;
      continue;
    }

    // GFM Table
    const nextLine = (lines[i + 1] ?? "").trim();
    if (trimmed.includes("|") && /^\|?[\s:-]+\|[\s|:-]*$/.test(nextLine)) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").trim().includes("|")) {
        rows.push(parseTableRow(lines[i] ?? ""));
        i++;
      }
      blocks.push(
        <div key={key++} className="my-5 overflow-x-auto rounded-lg border border-border">
          <table className="!my-0">
            <thead>
              <tr>
                {headers.map((h, hIdx) => (
                  <th key={hIdx}>{renderInline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="last:[&>td]:border-b-0">
                  {headers.map((_, cIdx) => (
                    <td key={cIdx}>{renderInline(row[cIdx] ?? "")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        quoteLines.push((lines[i] ?? "").trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote key={key++}>
          <p className="!my-0">{renderInline(quoteLines.join(" "))}</p>
        </blockquote>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={key++}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={key++}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() !== "" &&
      !/^(#{1,4}\s+|```|:::|[-*]\s+|\d+\.\s+|>\s?|---+$)/.test((lines[i] ?? "").trim())
    ) {
      // Stop if next line starts a table
      const cur = (lines[i] ?? "").trim();
      const nxt = (lines[i + 1] ?? "").trim();
      if (cur.includes("|") && /^\|?[\s:-]+\|[\s|:-]*$/.test(nxt)) break;
      paraLines.push(cur);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push(<p key={key++}>{renderInline(paraLines.join(" "))}</p>);
    } else {
      i++;
    }
  }

  return <div className="docs-prose">{blocks}</div>;
}