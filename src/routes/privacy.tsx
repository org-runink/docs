import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { RuninkMark } from "@/components/RuninkMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { SITE_URL } from "@/lib/docs/seo";

const title = "Privacy & Cookie Policy — Runink Documentation";
const description =
  "How docs.runink.org handles visit analytics, consent choices, AI guide questions, and its strictly necessary hosting cookie.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/privacy` },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/privacy` }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Runink documentation home">
            <RuninkMark className="h-7 w-6" />
            <span className="font-semibold">docs.runink.org</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <Button asChild variant="ghost" size="sm" className="mb-6 -ml-3">
          <Link to="/">
            <ArrowLeft /> Back to documentation
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Privacy & Cookie Policy</h1>
        <p className="mt-3 text-sm text-muted-foreground">Effective December 3, 2026</p>
        <p className="mt-6 leading-relaxed text-muted-foreground">
          This policy explains what docs.runink.org records when you read our documentation, ask a
          guide a question, or choose an AI assistant. It applies to this documentation site, not
          to the separate Runink product applications.
        </p>

        <div className="mt-10 space-y-9">
          <section>
            <h2 className="text-xl font-semibold">Visitor analytics</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-muted-foreground">
              <p>
                If you allow analytics, this site uses Google Analytics. It sets cookies in your
                browser (names beginning <code>_ga</code>) and sends your IP address to Google,
                which can recognise you as a returning visitor. We ask Google to shorten the
                address before it is stored, but it still leaves this site.
              </p>
              <p>
                Nothing is loaded until you say yes. If you decline, or your browser sends a
                Global Privacy Control signal, the Google script is never fetched at all — not
                loaded-but-disabled — so nothing about your visit reaches Google. If you allow it
                and later change your mind, we delete those cookies.{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Google’s privacy policy
                </a>{" "}
                explains what it does with the data.
              </p>
              <p>
                It records the pages visited, where visitors came from, their country, browser,
                operating system and device type, how long they stay, how fast pages load, errors,
                and clicks. It also records our own Ask AI usage events: the product and guide
                concerned. These events never include your question or other personal data.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold">When actions are recorded</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-muted-foreground">
              <p>
                Where we ask first, we record clicks and other actions only after you accept.
                Elsewhere, we record them until you say no. If your browser sends a Global Privacy
                Control signal, we never record them.
              </p>
              <p>
                Your choice is saved in your browser for 6 months after you reject and 12 months
                after you accept.
              </p>
              <p>
                If you decline, we count nothing: this site has no second, cookieless analytics
                running alongside the one you were asked about.
              </p>
              <p>
                You can change your choice at any time using the <strong>Cookie settings</strong>{" "}
                button available on every page.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Hosting</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              These pages are static files served by GitHub Pages, which sets no cookie of its own.
              Like any web host, it receives the request itself — your IP address, the page asked
              for, and your browser’s user agent — in order to send the page back. If you decline
              analytics, this site stores one entry in your browser recording that choice, so we do
              not have to ask again; it is not a cookie and is never sent to a server.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">AI guide questions and chatbots</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-muted-foreground">
              <p>
                When you use <strong>Ask this guide</strong>, your question and the relevant
                passages of this documentation are sent to Runink’s own documentation service,
                which generates a cited answer on a model we run ourselves. The question is not
                sent to any third-party AI provider, and it is not used to train anything. Even so,
                please do not include confidential or sensitive personal information in a question.
              </p>
              <p>
                Your browser contacts that service directly. It receives the question, the page you
                asked it from, and your IP address as part of the request; it keeps no record of
                the question and sets no cookie. It counts requests per address for a few minutes
                at a time, so that one visitor cannot exhaust the service for everyone, and
                discards those counts as they expire.
              </p>
              <p>
                Documentation chatbot threads, drafts, and persona changes are session-only. They
                are kept in the open tab and cleared when you reload or close it; this site does not
                save them to a database or browser storage.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold">External AI assistants</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              The Ask AI menu can open ChatGPT, Claude, or Perplexity with a prompt and a link to the
              current guide. Information is sent to that provider only when you choose its link, and
              the provider handles it under its own privacy terms. Copying a prompt or opening direct
              Markdown does not send your question to those providers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Other technologies</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              This site does not use advertising tags, advertising cookies, sign-in cookies, or
              third-party analytics other than the services described above. A separate preference
              in your browser stores whether you chose the light or dark theme; it is not used to
              identify or track you.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
