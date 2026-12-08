/// <reference types="vite/client" />

// Build-time settings for the documentation assistant. All optional: when they are not set the
// assistant says it is not available yet (see src/lib/docs/ask-client.ts).
interface ImportMetaEnv {
  /** Full URL of docsagent's ask endpoint, e.g. https://<host>/api/ask-doc */
  readonly VITE_ASK_ENDPOINT?: string;
  /** The public site key docsagent expects in X-Runink-Site-Key. */
  readonly VITE_ASK_SITE_KEY?: string;
  /** Older name: a base URL; "/api/ask-doc" is appended. */
  readonly VITE_DOCSAGENT_URL?: string;
  /** Older name of the site key. */
  readonly VITE_DOCS_SITE_KEY?: string;
}
