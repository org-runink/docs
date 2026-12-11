# Release notes

## 20261209-205449 (d80f887)

**Release Notes**

This update consolidates the codebase structure by retiring legacy directories and configures the documentation site for dual-domain serving.

*   **Changed**
    *   Removed `core/`, `tide/`, and `forge/` directories, as these components are now located under `tidde/`.
    *   Configured the documentation site to serve from both the root domain (`docs.runink.org`) and the GitHub Pages subpath (`org-runink.github.io/docs/`).
    *   Updated `404.html` and `index.html` to act as client shells, ensuring the application loads for root and unknown paths.
    *   Deleted the `CNAME` file.

*   **Added**
    *   Added a CNAME record for `docs.runink.org`.

*   **Fixed**
    *   *(No fixes explicitly evidenced in the source)*

