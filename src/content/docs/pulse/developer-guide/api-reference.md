---
type: API Reference
title: "API reference"
description: "The API of Runink PULSE is gRPC: package pulse.v1 and the newer pulse.crm.v1, plus the shared runink.ui services. The contracts are the .proto files; browsers use gRPC-Web on the same port."
tags: [pulse, developer, api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: developer-guide
x-runink-group: "API Reference"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/api-reference/"
---


# API reference

The API of **Runink PULSE: Prescriptive Unified Lead & Social Engine** is **gRPC**. It has two packages: `pulse.v1`, which the deployed backend serves, and `pulse.crm.v1`, the CRM and marketing services, which are built but not served by the deployed backend yet (see **CRM services: pipeline, triage and spend** and **Marketing services: channels, journeys, autonomy, experiments and presence**). The contracts are PULSE's `.proto` files. gRPC-Web is available on the same port from an allowed origin. The few plain HTTP routes are listed under **HTTP endpoints**. To call the API, see **Calling the API**.

The `pulse.v1` service pages are generated from the protos and from the server's role table, and a check fails when they fall behind, so every method listed is one the server has. The two `pulse.crm.v1` pages are generated from the protos and from the Rust server's role table in the same way.

- **HTTP endpoints**
- **Brand analysis and audits**: Audit pipeline, diagnosis, research, Search Console, website repository
- **Leads, tenders and accounts**: Leads and public tenders, AI calls, Integrations, agencies
- **Campaigns and results**: Campaigns, plans, Autopilot, automations, metrics
- **Studio and content**: Content, Studio, skills, publishing
- **AI and platform**: Model, activity, identity, config, self-heal
- **Shared components**: Billing, Connections, Profile, Access, Voice, Comms
- **Common types**: commons.proto and unused types
- **CRM services: pipeline, triage and spend**: pipeline stages and the weekly touch list, inbound triage and vendor pitches, spend control, attribution, lead scoring (`pulse.crm.v1`)
- **Marketing services: channels, journeys, autonomy, experiments and presence**: email deliverability and SMS and WhatsApp channels, journeys, autonomy levels and the kill switch, experiments, presence (`pulse.crm.v1`)

## Conventions

- **Authentication.** Every method needs `authorization: Bearer <accessToken>`, except the ones whose least role is "none (public)" and gRPC reflection. Bearer is the only credential; a browser cookie session no longer exists. See **Calling the API**.
- **Roles.** Each method has a least role, read fresh from your account on every call: **viewer** for reads that spend no model time and change nothing, **editor** for anything that generates, writes, dials out or places a call, and **admin** for access and messaging settings. A call below your role fails with `PermissionDenied`. "Any signed-in" methods (who am I, sign out) work for an account with no role. Some methods check more than the role (an admin row, an arming switch); the page notes say which.
- **Scoping.** Data is scoped to the signed-in user. Request fields named `user_id` do not let you read another user's data.
- **Streaming.** AI generators return `stream StreamChunk`. See **Common types**.
- **Errors.** Standard gRPC status codes with a human-readable message. See **Troubleshooting**.
- **Wire rules.** The contract is additive only.

## Shared services

These come from Runink's shared component library and are documented on **Shared components**: `runink.ui.billing.v1.BillingService`, `runink.ui.datasources.v1.ConnectionsService` and `RunnersService`, `runink.ui.profile.v1.ProfileService`, `runink.ui.access.v1.AccessService` and `runink.ui.comms.v1.CommsService`.

Everything below this line is generated; edit above it only.

## Every service

| Service | Methods | Proto | Page |
| --- | --- | --- | --- |
| `pulse.v1.DiagnosticService` | 6 | `pulse.proto` | **Brand analysis and audits** |
| `pulse.v1.AuditPipelineService` | 7 | `pulse.proto` | **Brand analysis and audits** |
| `pulse.v1.AuditAttachmentService` | 7 | `attachments.proto` | **Brand analysis and audits** |
| `pulse.v1.SitePreviewService` | 1 | `site_preview.proto` | **Brand analysis and audits** |
| `pulse.v1.ContentResearchService` | 4 | `content_scenarios.proto` | **Brand analysis and audits** |
| `pulse.v1.InsightsService` | 5 | `pulse.proto` | **Brand analysis and audits** |
| `pulse.v1.RadarService` | 12 | `pulse.proto` | **Brand analysis and audits** |
| `pulse.v1.SearchConsoleService` | 5 | `search_console.proto` | **Brand analysis and audits** |
| `pulse.v1.GoogleBusinessService` | 9 | `gbp.proto` | **Brand analysis and audits** |
| `pulse.v1.BrandSignalsService` | 3 | `brand_signals.proto` | **Brand analysis and audits** |
| `pulse.v1.SiteChatService` | 6 | `site_chat.proto` | **Brand analysis and audits** |
| `pulse.v1.SiteRepoService` | 7 | `site_repo.proto` | **Brand analysis and audits** |
| `pulse.v1.CampaignService` | 12 | `pulse.proto` | **Campaigns and results** |
| `pulse.v1.ContentPlanService` | 2 | `content_plan.proto` | **Campaigns and results** |
| `pulse.v1.EpicService` | 6 | `pulse.proto` | **Campaigns and results** |
| `pulse.v1.AutopilotService` | 6 | `autopilot.proto` | **Campaigns and results** |
| `pulse.v1.AutomationService` | 19 | `automation.proto` | **Campaigns and results** |
| `pulse.v1.MetricsService` | 5 | `pulse.proto` | **Campaigns and results** |
| `pulse.v1.AnalyticsService` | 3 | `pulse.proto` | **Campaigns and results** |
| `pulse.v1.GrowthPlanService` | 6 | `growth_plan.proto` | **Campaigns and results** |
| `pulse.v1.ContentService` | 14 | `pulse.proto` | **Studio and content** |
| `pulse.v1.StudioService` | 6 | `pulse.proto` | **Studio and content** |
| `pulse.v1.StudioFormatService` | 1 | `studio_formats.proto` | **Studio and content** |
| `pulse.v1.SkillService` | 2 | `skills.proto` | **Studio and content** |
| `pulse.v1.AvatarService` | 2 | `pulse.proto` | **Studio and content** |
| `pulse.v1.CourseService` | 2 | `pulse.proto` | **Studio and content** |
| `pulse.v1.PublishingService` | 5 | `pulse.proto` | **Studio and content** |
| `pulse.v1.BrandPaletteService` | 2 | `brand_palette.proto` | **Studio and content** |
| `pulse.v1.DigitalTwinService` | 13 | `twin.proto` | **Studio and content** |
| `pulse.v1.PresenterVideoService` | 4 | `presenter.proto` | **Studio and content** |
| `pulse.v1.LipSyncVideoService` | 4 | `lipsync.proto` | **Studio and content** |
| `pulse.v1.ShortVideoService` | 5 | `short_video.proto` | **Studio and content** |
| `pulse.v1.VoiceoverService` | 7 | `voiceover.proto` | **Studio and content** |
| `pulse.v1.PieceAudioService` | 1 | `piece_audio.proto` | **Studio and content** |
| `pulse.v1.ImageService` | 7 | `image.proto` | **Studio and content** |
| `pulse.v1.OwnVoiceService` | 3 | `ownvoice.proto` | **Studio and content** |
| `pulse.v1.LeadService` | 19 | `pulse.proto` | **Leads, tenders and accounts** |
| `pulse.v1.InboundService` | 2 | `growth_plan.proto` | **Leads, tenders and accounts** |
| `pulse.v1.OutreachService` | 9 | `outreach.proto` | **Leads, tenders and accounts** |
| `pulse.v1.OpportunityService` | 9 | `opportunities.proto` | **Leads, tenders and accounts** |
| `pulse.v1.InfluencerService` | 4 | `pulse.proto` | **Leads, tenders and accounts** |
| `pulse.v1.AICallService` | 18 | `aicall.proto` | **Leads, tenders and accounts** |
| `pulse.v1.IntegrationService` | 10 | `pulse.proto` | **Leads, tenders and accounts** |
| `pulse.v1.AgencyService` | 5 | `autopilot.proto` | **Leads, tenders and accounts** |
| `pulse.v1.AttributionService` | 3 | `attribution.proto` | **Leads, tenders and accounts** |
| `pulse.v1.VendorPitchService` | 7 | `vendor_pitch.proto` | **Leads, tenders and accounts** |
| `pulse.v1.FirstResponseService` | 3 | `first_response.proto` | **Leads, tenders and accounts** |
| `pulse.v1.UnifiedInboxService` | 1 | `unified_inbox.proto` | **Leads, tenders and accounts** |
| `pulse.v1.ModelService` | 4 | `pulse.proto` | **AI and platform** |
| `pulse.v1.ActivityService` | 2 | `activity.proto` | **AI and platform** |
| `pulse.v1.IdentityService` | 4 | `pulse.proto` | **AI and platform** |
| `pulse.v1.ConfigService` | 2 | `pulse.proto` | **AI and platform** |
| `pulse.v1.SelfHealService` | 1 | `pulse.proto` | **AI and platform** |
| `pulse.v1.OwnerReachService` | 5 | `owner_reach.proto` | **AI and platform** |
| `pulse.v1.ContentReportService` | 3 | `content_report.proto` | **AI and platform** |
| `pulse.v1.WeeklyLoopsService` | 12 | `weekly_loops.proto` | **AI and platform** |
| `pulse.v1.ConscienceService` | 12 | `conscience.proto` | **AI and platform** |
| `pulse.v1.ConscienceTraceService` | 6 | `conscience_trace.proto` | **AI and platform** |
| `pulse.v1.MarketMemoryService` | 10 | `market_memory.proto` | **AI and platform** |
| `pulse.v1.ErasureService` | 2 | `erasure.proto` | **AI and platform** |
| `pulse.v1.DataExportService` | 4 | `export.proto` | **AI and platform** |

### Package `pulse.crm.v1`

| Service | Methods | Proto | Page |
| --- | --- | --- | --- |
| `pulse.crm.v1.PipelineService` | 18 | `pipeline.proto` | **CRM services: pipeline, triage and spend** |
| `pulse.crm.v1.CrmTriageService` | 8 | `triage.proto` | **CRM services: pipeline, triage and spend** |
| `pulse.crm.v1.SpendService` | 10 | `spend.proto` | **CRM services: pipeline, triage and spend** |
| `pulse.crm.v1.AttributionCompareService` | 1 | `spend.proto` | **CRM services: pipeline, triage and spend** |
| `pulse.crm.v1.LeadScoreService` | 3 | `spend.proto` | **CRM services: pipeline, triage and spend** |
| `pulse.crm.v1.ChannelsService` | 10 | `channels.proto` | **Marketing services: channels, journeys, autonomy, experiments and presence** |
| `pulse.crm.v1.MktJourneyService` | 6 | `journeys.proto` | **Marketing services: channels, journeys, autonomy, experiments and presence** |
| `pulse.crm.v1.AutonomyService` | 10 | `mkt_autonomy.proto` | **Marketing services: channels, journeys, autonomy, experiments and presence** |
| `pulse.crm.v1.ExperimentService` | 15 | `experiments.proto` | **Marketing services: channels, journeys, autonomy, experiments and presence** |
| `pulse.crm.v1.CreativeLearningService` | 2 | `experiments.proto` | **Marketing services: channels, journeys, autonomy, experiments and presence** |
| `pulse.crm.v1.PresenceService` | 18 | `presence.proto` | **Marketing services: channels, journeys, autonomy, experiments and presence** |
