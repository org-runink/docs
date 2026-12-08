import { getDoc, getProductMeta, searchDocs } from "@/lib/docs/registry";
import type { DocPage, GuideId, ProductId } from "@/lib/docs/types";

export interface CitedSource {
  title: string;
  path: string;
  guide: GuideId;
  isCurrent: boolean;
}

export interface GuideQuestionContext {
  product: ProductId;
  productName: string;
  currentDoc: DocPage;
  sources: CitedSource[];
  contextMarkdown: string;
}

const MAX_QUESTION_LENGTH = 1000;
const MAX_CURRENT_DOC_CHARS = 12000;
const MAX_RELATED_DOC_CHARS = 3500;
const MAX_RELATED_DOCS = 3;

export function validateGuideQuestion(raw: string): { ok: true; question: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Please enter a question about this guide." };
  }
  if (trimmed.length > MAX_QUESTION_LENGTH) {
    return { ok: false, error: `Keep your question under ${MAX_QUESTION_LENGTH} characters.` };
  }
  return { ok: true, question: trimmed };
}

export function buildGuideQuestionContext(
  product: string,
  guide: string,
  slug: string,
  question: string,
): GuideQuestionContext | null {
  const currentDoc = getDoc(product, guide, slug);
  if (!currentDoc) return null;

  const productMeta = getProductMeta(currentDoc.product);
  const relatedMatches = searchDocs(question, currentDoc.product)
    .map((hit) => hit.doc)
    .filter((candidate) => candidate.id !== currentDoc.id)
    .slice(0, MAX_RELATED_DOCS);

  const docsForPrompt = [currentDoc, ...relatedMatches];
  const sources: CitedSource[] = docsForPrompt.map((doc, idx) => ({
    title: doc.frontmatter.title,
    path: `/${doc.product}/${doc.guide}/${doc.slug}`,
    guide: doc.guide,
    isCurrent: idx === 0,
  }));

  const sections = docsForPrompt.map((doc, idx) => {
    const limit = idx === 0 ? MAX_CURRENT_DOC_CHARS : MAX_RELATED_DOC_CHARS;
    const excerpt = doc.body.length > limit ? `${doc.body.slice(0, limit)}\n[...truncated]` : doc.body;
    const path = `/${doc.product}/${doc.guide}/${doc.slug}`;
    const label = idx === 0 ? "CURRENT GUIDE PAGE" : "RELATED DOCUMENTATION PAGE";
    return `### ${label}: ${doc.frontmatter.title}\nPath: ${path}\nGuide: ${doc.guide}\n\n${excerpt}`;
  });

  return {
    product: currentDoc.product,
    productName: productMeta.name,
    currentDoc,
    sources,
    contextMarkdown: sections.join("\n\n---\n\n"),
  };
}