---
type: Runbook
title: "GitHub Marketplace configuration"
description: "Install and configure TIDDE's GitHub App: repository access, console credentials, Actions secrets, device sign-in, verification, and Marketplace listing readiness."
okf_version: "0.3"
updated: "2026-12-06"
tags: [tidde, github, marketplace, github-app, configuration, actions, installation]
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 8
related:
  - /tidde/admin-guide/install-guide
  - /tidde/user-guide/devex-getting-started
  - /tidde/developer-guide/ci-workflows
  - /tidde/admin-guide/marketplace-and-cloud-deployments
---

# GitHub Marketplace configuration

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

TIDDE's GitHub App connects your repositories to your own TIDDE installation. It lets engineering agents read repository state, post reviews, open correction pull requests, and report their work in the console.

**Installing the App does not deploy TIDDE or start a hosted AI service.** You need a working TIDDE console, sovereign inference, and the workflows and runners for the capabilities you want to use.

## Availability and which setup to follow

The TIDDE source documents an existing GitHub App and a separate, proposed GitHub Marketplace listing. The App manifest sets `"public": false` and the listing notes record the live App as private (`.github/agent-app-manifest.json`, `docs/github-app-listing.md`). **This guide does not confirm that a Marketplace listing is live.** Ask your installation administrator for the current approved installation link; do not assume that searching Marketplace will find it.

| Your situation | What to do |
| --- | --- |
| Runink supplied an App installation link | Install the approved App, then connect your TIDDE console using your administrator's supported setup. |
| Runink supplied a published Marketplace listing | Open that listing, review its installation instructions, select your organization, and install the App. Then complete the console and workflow setup below. |
| You administer a deployment with its own GitHub App | Register the App from the deployment's committed manifest, install it, and configure its credentials. |
| You maintain Runink's public listing | Complete the listing-readiness checklist at the end; changing documentation alone does not publish or rename the App. |

The existing App's page is [github.com/apps/runink-core](https://github.com/apps/runink-core). The `runink-core` URL segment is a retained GitHub identifier, **not a separate product**; the product is Runink TIDDE. Use the identity approved for your deployment rather than copying an App ID into a different App's configuration. A private App may not be visible to visitors who lack access.

## Before you begin

- A TIDDE deployment with an administrator who can configure its GitHub integration. See the [host install guide](/tidde/admin-guide/install-guide).
- A GitHub organization owner, or someone GitHub permits to approve the requested installation. Organization-level permissions may require owner approval.
- A list of repositories the agents must access, including any shared workflow or agent-source repositories.
- Self-hosted GitHub Actions runners matching your workflows' labels, plus the required sovereign inference service. Installing the App does not register runners.
- For administrators of your own App: access to its settings and a secure way to provision its private key. Ordinary readers and CLI users do **not** need this key.

GitHub shows the requested permissions and repository selection during installation. Review these before approving access. See GitHub's installation guidance [1](https://docs.github.com/en/apps/using-github-apps/installing-a-github-app-from-github-marketplace-for-your-organizations).

## 1. Install the approved GitHub App

1. Open the installation link supplied by Runink or your deployment administrator. If a Marketplace listing has been published, use its installation action instead.
2. Choose the **organization that owns the repositories**, not your personal account by accident.
3. Review the App owner and requested permissions.
4. Choose **Only select repositories** when a limited set is sufficient. Include any shared source repositories needed by cross-repository workflows. Choose **All repositories** only when organization-wide coverage is intended and approved: the review, triage, self-heal and fixer workflows are shared across repositories, which is why Runink's own installation uses all repositories (`docs/github-app-setup.md`).
5. Complete installation. If approval is required, wait for the organization owner before testing.
6. In the organization's **Settings → GitHub Apps**, confirm that the installation is active and the expected repositories are selected.

Repository selection limits where repository permissions apply, not the scope of separately granted organization permissions.

If you cannot install through Marketplace, an organization member can request approval from the App's direct installation page, when the App is available to that organization. GitHub documents this distinction in its request flow [3](https://docs.github.com/en/apps/using-github-apps/requesting-a-github-app-from-your-organization-owner).

### If your deployment needs a new App

Use the repository's `.github/agent-app-manifest.json` as the source of truth. Submit that manifest using GitHub's App registration flow for the owning organization, review the prefilled settings, and confirm creation in your browser (GitHub only mints a private key through a browser confirmation, so this cannot be done headless). On the new App's settings page, record its **App ID**, record its **Client ID** if CLI device sign-in is needed, and generate a private key for secure administrator provisioning.

The manifest seeds a **new** App. Editing it does not update a live App's permissions, description, visibility, or URLs; the App owner must make those changes in GitHub and installation owners must approve any additional permissions. If the manifest's `name` is taken, change `name` before submitting.

## 2. Review the permissions

The manifest specifies these repository permissions. Compare them with the permissions GitHub actually displays for your App; the live registration governs access.

| Repository permission | Why TIDDE uses it |
| --- | --- |
| `contents: write` | Read source and push correction or coding-session branches. |
| `pull_requests: write` | Post reviews and open draft pull requests. |
| `issues: write` | Triage labels, file findings, and report instance lifecycle work. |
| `checks: read` | Read check-run state for reviews. |
| `actions: read` | Read agent-run status and failed workflow logs. |
| `metadata: read` | GitHub's required repository metadata permission. |

Some deployment capabilities need additional permissions: central verification reports through commit statuses (`statuses: write`; `docs/code-review.md`), and the runner pool needs organization self-hosted runner access. Do not grant these simply because the App is installed; enable only what the deployed feature requires.

GitHub recommends the minimum permissions needed for each capability [4](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app).

The App has **no webhooks** (`default_events` is empty): agents are triggered by GitHub Actions events, not App events. Do not invent a webhook URL or signing secret for this flow.

## 3. Connect the TIDDE console

The administrator configures the integration during the installation wizard's **Sign-in and payments** step: GitHub App ID, private key file, organization, and optionally a default repository (`owner/name`). The wizard's check action validates the integration when the deployed host can reach GitHub, and it checks the key's format without printing it (`grpc/internal/wizard/wizardgui/integrations_form.go`, `grpc/internal/wizard/integrations.go`). The App ID and organization go together: one without the other is refused. Leaving the fields empty keeps the integration off.

The console reads these settings (`rust/crates/tidde-console/src/s00b_auth_tenancy/ghapp.rs`):

| Setting | Purpose | Secret? |
| --- | --- | --- |
| `GITHUB_APP_ID`, else `TIDDE_GH_APP_ID` | App ID used by the console for installation-token access. | No |
| `GITHUB_APP_PRIVATE_KEY`, else `TIDDE_GH_APP_PRIVATE_KEY` | PEM private key used by the console to mint App installation tokens. | Yes |
| `TIDDE_GH_CLIENT_ID` | Client ID used for interactive CLI device sign-in. | No |

The first spelling wins when both are set. Use your release's supported wizard or secret provisioning mechanism; these names describe the service configuration, not values to paste into documentation or a repository.

The GitHub **organization** and default repository the agents work in are set on **Admin › Platform settings** (GitHub configuration). Saving needs an agent admin; see [Access and roles](/tidde/admin-guide/access-and-roles).

**Keep private keys out of source control, pull requests, issue comments, chat, screenshots, and diagnostic output.** Where the installer reads a key file, it is read by path from a file with mode `0600`, never embedded in an answers file or typed inline. Customers installing Runink's App should not create a lookalike App or request Runink's private key to work around missing setup: ask the deployment administrator to provision the supported connection.

The console's cross-repository reads (`/api/agents`, `/api/reviews`, `/api/lineage`) use the App's installation token. The older `CONSOLE_GITHUB_TOKEN` and `GITHUB_TOKEN` settings for the agent-run view are gone (`grpc/operators/tidde/internal/console/agentruns.go`); do not supply an expiring token in their place.

## 4. Configure GitHub Actions

For the reusable workflows, an organization administrator sets **Settings → Secrets and variables → Actions**:

| Name | Kind | Value |
| --- | --- | --- |
| `APP_ID` | Actions variable | Your approved App's numeric App ID. |
| `APP_PRIVATE_KEY` | Actions secret | The complete PEM key (including the BEGIN and END lines), added by an authorized App administrator in the GitHub UI. |

Limit secret access to the workflow repositories that need it and check your GitHub plan's organization-secret availability for private repositories. An organization-level secret is not automatically accessible to every repository or every triggering event. Forked pull requests and restricted workflow contexts must remain untrusted; do not weaken their protections to expose an App key.

These Actions names are distinct from the console's `GITHUB_APP_*` and `TIDDE_GH_*` settings. Configuring one does not configure the other. Some standalone jobs use their own names, for example the curator's `GITHUB_APP_ID` and `GITHUB_APP_PRIVATE_KEY`; consult the [developer loop reference](/tidde/developer-guide/doctor-and-dev-loop) for that job rather than renaming shared secrets.

Install the release's supported [CI workflows](/tidde/developer-guide/ci-workflows) and check that a compatible self-hosted runner is online. A same-repository review (`tidde-code-review.yml`) uses the workflow's own `github.token`; a cross-repository caller additionally needs the App token to check out TIDDE's reviewer source. A successful same-repository review alone does not prove the App is configured.

## 5. Enable CLI sign-in

The App owner enables **Device Flow** in the App's General settings. The CLI user receives the approved Client ID as `TIDDE_GH_CLIENT_ID` (not the App ID, and never the private key), then runs:

```sh
tidde auth login
tidde auth status
```

`tidde auth login` authorizes TIDDE against GitHub in a browser with the OAuth Device Flow; follow the instructions it prints. `tidde auth status` shows who the CLI is signed in as (`grpc/internal/cli/auth.go`). Installing the App on an organization and authorizing it as a user are different steps; installation does not sign you into the CLI or the TIDDE console. GitHub explains installation versus authorization in its direct-install guidance [2](https://docs.github.com/en/apps/using-github-apps/installing-a-github-app-from-a-third-party).

Continue with the [CLI quickstart](/tidde/user-guide/devex-getting-started) for a dry-run coding session. Interactive sessions use user credentials; do not substitute an installation token where a command requires a human identity.

## 6. Verify the complete connection

Use an approved test repository, with no sensitive test inputs, before expanding access.

1. Confirm the App installation includes the test repository and any shared agent-source repository it needs.
2. Confirm the console's GitHub integration check succeeds and the expected repositories appear in its agent, review, or lineage views. An empty history can be valid; a missing capability or access error is not a zero count.
3. Open a small test pull request. Confirm `tidde-code-review.yml` is triggered and picked up by a matching self-hosted runner.
4. Confirm the run can reach the sovereign model and produces a review. Comment `@tidde_review` or `@tidde_check` on the pull request to test an on-demand rerun.
5. Read the run or review back in TIDDE. Check that it identifies the correct organization, repository, commit, and outcome.
6. For a cross-repository workflow, separately verify its App-authenticated source checkout. This tests access that `github.token` in a same-repository run cannot establish.

Keep review and merge policy unchanged. An App's GitHub write permission does not override TIDDE's approval gates, repository branch protection, or the Build studio's owner setting: the studio's GitHub writes are refused unless `FORGE_OWNER_EMAIL` names the caller.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| The App or Marketplace page is unavailable | The App is private and a listing is only proposed. Obtain the current approved install link; confirm availability with the App owner. |
| Your organization is absent from the installation picker | Confirm the signed-in GitHub account, organization membership, owner approval, and whether the App may be installed there. |
| A repository is missing, or a cross-repository checkout fails | Check the installation's selected repositories and the workflow token's scope, including shared agent-source repositories. |
| Agent runs show "—" or request installation | Check the console's App credentials and organization; no readable history is not the same as no runs. |
| Actions cannot read `APP_PRIVATE_KEY` | Check repository access to the organization secret, plan restrictions, and whether the triggering event is allowed to receive secrets. Never print the key to debug it. |
| CLI sign-in fails | Check Device Flow and `TIDDE_GH_CLIENT_ID`; App ID and Client ID are not interchangeable. |
| A workflow stays queued | Check runner availability, labels, and runner group access. App installation does not provide compute. |
| Reviews work but console tracing fails | Same-repository review may use `github.token`; check the console's separate App configuration. |
| The Build studio refuses a GitHub write | Check `FORGE_OWNER_EMAIL` and the caller, not just the App installation. See [Studio troubleshooting](/tidde/user-guide/studio-troubleshooting). |
| Work stops after permission or key changes | Have installation owners approve updated permissions, securely provision the replacement key, and rerun verification. |

## Rotate, restrict, or remove access

- **Rotate a key:** an authorized App owner generates a replacement; administrators update every supported console and workflow consumer, verify them, and then revoke the old key. Never revoke first if a running deployment still depends on it.
- **Restrict repositories:** change the installation's repository selection and verify that intended workflows still have their shared-source access.
- **Suspend or uninstall:** use the organization's GitHub App settings to stop future App access. Review and remove unneeded local credentials and workflow secrets separately. Uninstalling does not roll back existing branches, reviews, issues, or deployed TIDDE resources.

## Marketplace listing readiness: for App owners

This is a publication checklist, not a claim that the listing has been approved (`docs/github-app-listing.md`):

- The App must be **public** before it can be listed; the manifest creates it private. Making it public is a GitHub-UI change by the App owner.
- Keep the display name **Runink TIDDE**. Renaming the live App can change its slug and installation links; it is not a documentation-only change.
- GitHub requires three URLs that resolve: **Terms of Service**, **Privacy Policy** and **Support**. Use the privacy policy and terms pages your organisation publishes for the app.
- Billing is handled outside GitHub (seats are bought from Runink); a Marketplace listing can be free with billing elsewhere. This guide does not create a GitHub billing integration or subscription entitlements.
- Keep the App description and Marketplace copy aligned, and link setup instructions to this guide. Explain clearly that users need their own configured TIDDE deployment; installation alone starts no hosted backend.
- Test installation, repository selection, console connection, a real workflow, support links, and removal before requesting publication review.

Changing App settings or submitting a listing takes place in GitHub, not in this documentation site. GitHub Marketplace configuration is separate from the [cloud Marketplace deployment guide](/tidde/admin-guide/marketplace-and-cloud-deployments), which covers GCP, Databricks, and Snowflake artifacts.

## Source and reference notes

TIDDE-specific configuration in this guide is checked against `docs/github-app-setup.md`, `docs/github-app-listing.md`, `.github/agent-app-manifest.json`, the console's App credential code and the install wizard. Live App visibility and Marketplace publication have not been independently verified. Your deployment's manifest and release configuration remain authoritative when they differ from these notes.
