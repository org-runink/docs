---
type: API Reference
title: "Studio and content"
description: "The services behind Studio (formats, skills, the library) and the content records that Campaigns show and publish. Package pulse.v1; the least role of each method is in its table.."
tags: [pulse, developer, api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: developer-guide
x-runink-group: "API Reference"
x-runink-order: 20
resource: "https://docs.runink.org/pulse/docs/api-reference/content/"
---

# Studio and content

The services behind **Studio** (formats, skills, the library) and the content
records that Campaigns show and publish. Package `pulse.v1`; the least role of
each method is in its table. See **Studio**.

## Notes

- **Our own models only.** Everything here generates on the platform's own models. Still images are `ImageService`'s: only a person asks for one, each is an "AI-generated" draft until a person approves it, and `GenerateCreative` for a still image answers `FailedPrecondition` and points there.
- **Skills.** Each content type is a skill with its own checks; drafts pass PULSE's safety rules and the plan gate, and land on the board with their scores in `content.metadata`.
- **Publishing queue.** `status` is `pending`, `publishing`, `posted`, `withheld` or `failed`. `reason_status` is `recorded`, `none`, `missing` or `unavailable`: never read an empty `reason` as "nothing to report" without checking it.
- **Speech** comes from the platform's speech service. When it is off, a method that needs speech answers `Unavailable` rather than silence.

- **Voice-over and own voice.** Voice-overs are the caller's own, saved in their library, labelled as a synthetic voice, and deleted with the account. `OwnVoiceService` is off three times over: the server switch `PULSE_OWN_VOICE`, the account's own switch in Settings, and the speech service having custom voices on. Only the caller's own consented recording from the twin flow is ever used.

Generated from the protos and the server's role table. Everything below this line is regenerated; edit above it only.

## ContentService

`pulse.v1.ContentService`, declared in `pulse.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GenerateContent` | `GenerateContentRequest` → stream `StreamChunk` | editor | GenerateContent streams AI-generated content for a specific channel and topic. |
| `ListContent` | `ListContentRequest` → `ListContentResponse` | viewer | ListContent returns paginated content pieces. |
| `UpdateContent` | `UpdateContentRequest` → `Content` | editor | UpdateContent edits a suggested draft's title/body/hashtags/CTA before it is approved or rejected. |
| `SaveGeneratedContent` | `SaveGeneratedContentRequest` → `Content` | editor | SaveGeneratedContent persists a piece of studio-generated content so it gets a content_id that Approve/Schedule can act on, and returns the stored Content. |
| `ApproveContent` | `ApproveContentRequest` → `Content` | editor | ApproveContent marks content as approved for publication. |
| `RejectContent` | `RejectContentRequest` → `Content` | editor | RejectContent marks content as rejected with reviewer notes. |
| `ListCreatives` | `ListCreativesRequest` → `ListCreativesResponse` | viewer | ListCreatives lists creative assets for a campaign or content piece. |
| `UpdateCreative` | `UpdateCreativeRequest` → `Creative` | editor | UpdateCreative updates a creative asset's metadata or content. |
| `DeleteCreative` | `DeleteCreativeRequest` → `google.protobuf.Empty` | editor | DeleteCreative soft-deletes a creative asset. |
| `GenerateCreative` | `GenerateCreativeRequest` → stream `StreamChunk` | editor | GenerateCreative generates a creative (a document or a podcast) from a prompt and persists it as a Creative, unlike CreateCreative, which only registers metadata for an already-uploaded asset. A still image is not available and returns Unimplemented. |
| `AttachContentMedia` | `AttachContentMediaRequest` → `AttachContentMediaResponse` | editor | AttachContentMedia attaches the caller's own uploaded photo or video (an AuditAttachmentService upload) to a piece as a creative, stored encrypted so Instagram can publish it as a post, Reel or Story. On an Instagram piece the file is checked against Instagram's documented rules first (FAILED_PRECONDITION with the reason in plain words). |
| `DownloadContent` | `DownloadContentRequest` → `DownloadContentResponse` | viewer | DownloadContent makes the caller's piece into files the person can post themselves, with or without a connected account: Instagram = the image(s) and caption.txt (caption, hashtags, alt text) in one .zip; a text channel = its text file. Missing assets are made on demand (an Instagram post's image). Nothing is published. |
| `GetPublishOutcome` | `GetPublishOutcomeRequest` → `PublishOutcome` | viewer | GetPublishOutcome says where the caller's approved piece stands on its channel: published, scheduled, sending, or withheld with the content ready to download (DownloadContent). Read-only; another user's piece is NotFound. |
| `UpdateInstagramMentions` | `UpdateInstagramMentionsRequest` → `UpdateInstagramMentionsResponse` | editor | UpdateInstagramMentions reads, adds or removes the accounts an Instagram piece mentions. A handle comes from what PULSE has on record (partners, leads, competitors when asked) or from the person; each added one is looked up with Instagram business discovery, and only a found one is tagged when the piece is posted. Nothing is published. |

Also uses **`StreamChunk`**, **`Channel`**, **`AssistantToolEvent`**, **`AssistantProposal`**, **`PaginationRequest`**, **`ContentStatus`**, **`PaginationResponse`**.

```proto
message GenerateContentRequest {
  Channel channel = 1;
  string topic = 2;
  string tone = 3;            // "professional", "casual", "bold", "educational"
  string target_audience = 4;
  string campaign_id = 5;     // optional - link to campaign
  string diagnostic_id = 6;   // optional - use diagnostic context
  string additional_context = 7;
  string language = 8;        // e.g. "pt-BR"
  // The strategy-roadmap item this piece is made for (CampaignService
  // GetCampaignPlan): the stored row is linked to it, so its status shows on
  // the roadmap card. Optional.
  string roadmap_item_id = 9;
}

message Content {
  string id = 1;
  string user_id = 2;
  Channel channel = 3;
  string title = 4;
  string body = 5;
  string hashtags = 6;
  string call_to_action = 7;
  ContentStatus status = 8;
  string campaign_id = 9;
  string tone = 10;
  string language = 11;
  string reviewer_notes = 12;
  map<string, string> metadata = 13;
  google.protobuf.Timestamp created_at = 14;
  google.protobuf.Timestamp updated_at = 15;
  google.protobuf.Timestamp published_at = 16;
  // Diagnostic this content was generated from, when GenerateContentRequest
  // set diagnostic_id — empty if generated without diagnostic context.
  string diagnostic_id = 17;
  // What the row is as stored ("campaign_brief", "social_post", a channel
  // name, ...): the channel enum cannot say that a row is not a post.
  string format = 18;
  // True when the body is only the brief it was planned from (an audit
  // suggestion's one line): nothing was written yet, so it cannot be
  // approved or scheduled until it is written.
  bool not_written = 19;
  // How the approval ended (ApproveContent only; unset on every other read).
  PublishOutcome publish_outcome = 20;
}

message ListContentRequest {
  PaginationRequest pagination = 1;
  ContentStatus status_filter = 2;
  Channel channel_filter = 3;
  string campaign_id = 4;
}

message ListContentResponse {
  repeated Content content = 1;
  PaginationResponse pagination = 2;
}

message UpdateContentRequest {
  string content_id = 1;
  string title = 2;
  string body = 3;
  string hashtags = 4;
  string call_to_action = 5;
}

message ApproveContentRequest {
  string content_id = 1;
  string reviewer_notes = 2;
}

message SaveGeneratedContentRequest {
  string title = 1;
  string body = 2;
  Channel channel = 3;      // optional; a sensible default is applied server-side
  string campaign_id = 4;   // optional
  string diagnostic_id = 5; // optional
  // The strategy-roadmap item this piece is made for; see
  // GenerateContentRequest.roadmap_item_id. Optional.
  string roadmap_item_id = 6;
  // The Studio format it was made as (a StudioFormat id, "whitepaper");
  // kept in the row's metadata as "studio_format" so the library files it
  // under what it is. Optional.
  string format = 7;
}

message RejectContentRequest {
  string content_id = 1;
  string reviewer_notes = 2;
  string rejection_reason = 3;
}

// Creative is a visual/media asset associated with content.
message Creative {
  string id = 1;
  string content_id = 2;
  string campaign_id = 3;
  string type = 4;          // "image", "video", "carousel", "story"
  string prompt = 5;        // AI generation prompt
  string url = 6;           // asset URL after generation/upload
  string alt_text = 7;
  string dimensions = 8;    // e.g. "1080x1080", "1920x1080"
  map<string, string> metadata = 9;
  google.protobuf.Timestamp created_at = 10;
  google.protobuf.Timestamp updated_at = 11;
  int32 duration = 12;      // video duration in seconds (if type == "video")
}

message ListCreativesRequest {
  string content_id = 1;
  string campaign_id = 2;
  PaginationRequest pagination = 3;
}

message ListCreativesResponse {
  repeated Creative creatives = 1;
  PaginationResponse pagination = 2;
}

message UpdateCreativeRequest {
  string id = 1;
  string prompt = 2;
  string alt_text = 3;
  string url = 4;
  string dimensions = 5;
}

message DeleteCreativeRequest {
  string id = 1;
}

message GenerateCreativeRequest {
  string prompt = 1;
  string content_id = 2;   // optional
  string campaign_id = 3;  // optional
  int32 width = 4;         // not used: a still image or a video is not made from a prompt
  int32 height = 5;        // not used: a still image or a video is not made from a prompt
  int32 duration = 6;      // not used: a video is made from a piece's script (ShortVideoService)
  // The kind of creative: a document format or "podcast". A still image or a
  // video is not made from a prompt (Unimplemented); a short video is made
  // from a piece's script by ShortVideoService.
  string format = 7;
  // Not used.
  int32 scene_count = 8;
  // Not used.
  int32 fps = 9;
  string avatar_id = 10;   // not used: a course module carries no generated video
  string voice_id = 11;
    string template_id = 12;
  string diagnostic_id = 13;
  string target_language = 14; // English, French, Spanish, Portuguese, etc.
}

message AttachContentMediaRequest {
  string content_id = 1;
  string attachment_id = 2;   // the caller's finished photo or video upload
  // What the piece is on Instagram: "post" | "reel" | "story"; "" keeps
  // what the piece already is.
  string instagram_kind = 3;
  int32 thumb_offset_ms = 4;  // optional Reel cover frame, in milliseconds
  string alt_text = 5;        // optional photo description (alt text)
}

message AttachContentMediaResponse {
  Creative creative = 1;
  string instagram_kind = 2;  // what the piece now publishes as on Instagram
  string missing = 3;         // what it still needs before it can publish ("" = ready)
}

message DownloadContentRequest {
  string content_id = 1;
}

// DownloadFile is one file at a signed, expiring /media/ URL that downloads
// it under name.
message DownloadFile {
  string name = 1;
  string url = 2;
  string mime_type = 3;
}

message DownloadContentResponse {
  // bundle is the whole piece in one file (.zip for Instagram, else the text).
  DownloadFile bundle = 1;
  // files are the same files one by one.
  repeated DownloadFile files = 2;
  // notes say what could not be made and why (e.g. text too long to draw).
  repeated string notes = 3;
}

// InstagramMention is one account an Instagram piece mentions (@handle in
// the caption) and, once Instagram confirmed it, tags (user_tags).
message InstagramMention {
  string handle = 1;  // the username, without the @
  // Where PULSE got it: "partner", "lead", "competitor", "brief" (the
  // person wrote it in what they asked for) or "you" (added in the editor).
  string source = 2;
  string who = 3;     // the name PULSE has on record for it ("" = none)
  // "verified": Instagram's business discovery found the account, so it is
  // tagged when the piece is posted. "not_checked": it could not be looked
  // up (reason says why); it stays in the caption and is not tagged.
  string state = 4;
  string reason = 5;
  string name = 6;    // the account's name as Instagram returned it
}

message UpdateInstagramMentionsRequest {
  string content_id = 1;
  string add = 2;     // a handle (or instagram.com link) to mention
  string remove = 3;  // a handle to stop mentioning
  bool recheck = 4;   // look every mention up on Instagram again
  // Also suggest competitors PULSE found (off unless the person asks).
  bool include_competitors = 5;
}

message UpdateInstagramMentionsResponse {
  repeated InstagramMention mentions = 1;
  // Accounts with a known Instagram handle the piece does not mention yet.
  repeated InstagramMention suggestions = 2;
}

// PublishOutcomeKind is how an approval or a send ended. Publishing is never
// a dead end: it ends published, on its way, or with the
// content ready to download.
enum PublishOutcomeKind {
  PUBLISH_OUTCOME_KIND_UNSPECIFIED = 0; // not approved, or nothing recorded
  PUBLISH_OUTCOME_PUBLISHED = 1;        // sent to the channel
  PUBLISH_OUTCOME_SCHEDULED = 2;        // queued: the publishing worker sends it at its time
  PUBLISH_OUTCOME_SENDING = 3;          // in flight right now
  // Not sent (publishing is off, no account, or the send failed): nothing was
  // lost and the piece can be downloaded with DownloadContent.
  PUBLISH_OUTCOME_DOWNLOAD_READY = 4;
}

// PublishReason is why a piece was not sent, for DOWNLOAD_READY.
enum PublishReason {
  PUBLISH_REASON_UNSPECIFIED = 0;
  PUBLISH_REASON_KILL_SWITCH = 1;       // the global publishing switch is off
  PUBLISH_REASON_CHANNEL_DISARMED = 2;  // this channel's own switch is off
  PUBLISH_REASON_NOT_ALLOWLISTED = 3;   // the owner may not publish on this deployment-wide channel
  PUBLISH_REASON_CHANNEL_OFF = 4;       // the owner switched the channel off in Settings
  PUBLISH_REASON_NOT_CONNECTED = 5;     // no account or token for the channel
  PUBLISH_REASON_NO_PUBLISHER = 6;      // PULSE has no way to send to this channel
  PUBLISH_REASON_WAITING_FOR_MEDIA = 7; // the piece lacks a photo or video the platform needs
  PUBLISH_REASON_SEND_FAILED = 8;       // the platform refused or the send failed
  PUBLISH_REASON_OTHER = 9;
}

message PublishOutcome {
  PublishOutcomeKind kind = 1;
  PublishReason reason = 2;       // set when kind is DOWNLOAD_READY
  string reason_text = 3;         // the recorded explanation, plain words
  string published_url = 4;       // set when kind is PUBLISHED and the platform gave a link
  google.protobuf.Timestamp scheduled_at = 5; // set when kind is SCHEDULED, if known
  // True when kind is DOWNLOAD_READY: call DownloadContent for the files.
  bool download_ready = 6;
  // Set when My rules withheld the piece: the id of the check, which the
  // conscience trace (ConscienceTraceService.GetActionTrace) answers with what
  // was checked. Empty for every other outcome.
  string action_id = 7;
}

message GetPublishOutcomeRequest {
  string content_id = 1;
}
```

## StudioService

Heavy generative content workflows: whitepapers, podcasts, shorts, etc.

`pulse.v1.StudioService`, declared in `pulse.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GenerateWhitepaper` | `GenerateWhitepaperRequest` → stream `StreamChunk` | editor |  |
| `GeneratePodcast` | `GeneratePodcastRequest` → stream `StreamChunk` | editor |  |
| `GenerateShorts` | `GenerateShortsRequest` → stream `StreamChunk` | editor |  |
| `GeneratePresentation` | `GeneratePresentationRequest` → stream `StreamChunk` | editor |  |
| `GenerateInfographic` | `GenerateInfographicRequest` → stream `StreamChunk` | editor |  |
| `GenerateReport` | `GenerateReportRequest` → stream `StreamChunk` | editor |  |

Also uses **`StreamChunk`**, **`ExtraSource`**, **`AssistantToolEvent`**, **`AssistantProposal`**, **`ExtraSourceKind`**.

```proto
message GenerateWhitepaperRequest {
  string topic = 1;
  string industry = 2;
  string length_preference = 3; // "short", "medium", "in-depth"
  // The page offered both for months and sent neither (owner, 2026-10-24:
  // Studio "had more relevant details" — now they reach the model).
  string tone = 4;     // "professional", "authoritative", "technical", "conversational"
  string language = 5; // "en", "es", "fr", "de", "zh", "pt"
  // Who it is for, what it should make them do (the Studio brief), and the
  // pages, links and notes the person attached (Browse / Scrape).
  ContentBrief brief = 6;
  repeated ExtraSource extra_sources = 7;
}

// ContentBrief is what every Studio piece is for: who reads it, what it should
// make them do, and how it sounds. An empty audience is the latest audit's.
message ContentBrief {
  string audience = 1;
  string goal = 2;           // "awareness", "leads", "sales", "education", "retention"
  string call_to_action = 3; // the one thing the reader should do next
  string tone = 4;           // "professional", "conversational", "bold", "technical"
  string language = 5;       // ISO 639-1, e.g. "en"
}

message GeneratePodcastRequest {
  string source_material = 1;
  string host_style = 2; // "conversational", "deep_dive", "news"
  int32 target_duration_minutes = 3;
  ContentBrief brief = 4;
}

message GenerateShortsRequest {
  string topic = 1;
  string target_platform = 2; // "youtube", "instagram"
  string visual_style = 3;
  ContentBrief brief = 4;
  int32 duration_seconds = 5; // 15, 30, 60, 90
  string hook_style = 6;      // "question", "bold_claim", "statistic", "story", "demo"
}

message GeneratePresentationRequest {
  string objective = 1;
  int32 slide_count = 2;
  string brand_colors = 3;
  ContentBrief brief = 4;
}

message GenerateInfographicRequest {
  string data_source = 1;
  string layout_style = 2; // "timeline", "comparison", "process"
  ContentBrief brief = 3;
}

message GenerateReportRequest {
  string timeframe = 1; // "last_30_days", "Q1_2024"
  repeated string highlight_metrics = 2;
  string export_format = 3; // "pdf", "csv"
  ContentBrief brief = 4;
}
```

## StudioFormatService

StudioFormatService — the ONE list of what Studio makes. Built on the server from the content-skill catalogue plus the generators this deployment really has; the Studio rail, the "Change format" menu and the library's categories all read it, so they cannot drift.

`pulse.v1.StudioFormatService`, declared in `studio_formats.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `ListStudioFormats` | `ListStudioFormatsRequest` → `ListStudioFormatsResponse` | viewer | Read only. |

```proto
message ListStudioFormatsRequest {}

message StudioFormat {
  // Stable id ("instagram_carousel", "whitepaper", …): the Studio card's
  // format, and ListSkills' format filter.
  string id = 1;
  // The rail and library group ("instagram", "youtube", "linkedin",
  // "facebook_x", "blog_email", "long_form", "learning", "visual").
  string group = 2;
  // What makes it: "skill" (only skills), or a non-skill generator: "post",
  // "whitepaper", "podcast", "presentation", "infographic", "report",
  // "course", "document" (a PDF), "video".
  string generator = 3;
  // The format id the generator is called with ("mind_map", "youtube"); "".
  string make_as = 4;
  // The skills that make it, the first is the default.
  repeated string skill_ids = 5;
  // Older format ids that now mean this entry (roadmap items, old links,
  // older library pieces): "slide_deck" → presentation.
  repeated string aliases = 6;
  // Content channels a generic "post" of this channel means
  // ("CHANNEL_INSTAGRAM" → instagram_post).
  repeated string channels = 7;
  // False when this deployment cannot make it right now; then
  // unavailable_code says why (measured on this server, never assumed).
  bool available = 8;
  // "media_storage_unavailable" | "".
  string unavailable_code = 9;
  string unavailable_detail = 10;
  // The default skill's purpose (English), for a format the app has no
  // words of its own for yet.
  string purpose = 11;
}

message ListStudioFormatsResponse {
  // In the order the rail shows them, grouped.
  repeated StudioFormat formats = 1;
  // The groups, in order.
  repeated string groups = 2;
}
```

## SkillService

SkillService — PULSE's content skills. A skill is one bounded run that writes a draft for a channel and format; the draft is checked and reviewed, and a draft that fails the review is never returned or saved. Nothing a skill writes is published or sent by itself: drafts land on the board for a person to approve, and publishing stays behind the deployment's and the channel's own publishing switches.

`pulse.v1.SkillService`, declared in `skills.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `ListSkills` | `ListSkillsRequest` → `ListSkillsResponse` | viewer | ListSkills lists the skills, optionally for one channel and/or format (the Studio card's format). Read only. |
| `RunSkill` | `RunSkillRequest` → `RunSkillResponse` | editor | RunSkill runs one skill (by id, or the first for channel+format) and, when save_draft is set, saves a kept draft to the board with its scores. |

```proto
message SkillInput {
  string name = 1;
  string description = 2;
  bool required = 3;
}

message SkillSummary {
  string id = 1;
  string channel = 2;
  repeated string content_types = 3;
  repeated string formats = 4;
  string purpose = 5;
  repeated SkillInput inputs = 6;
  // Scorer ids the draft is checked by (hook-score, caption-lint, …).
  repeated string checks = 7;
  // The result is a draft for approval only (comments, replies, DMs).
  bool draft_only = 8;
  // The channel switch that governs publishing an approved draft ("" = none).
  string publish_channel = 9;
}

message ListSkillsRequest {
  string channel = 1; // "instagram", "linkedin", … ("" = every channel)
  string format = 2;  // a Studio format ("post", "shorts", …; "" = any)
}

message ListSkillsResponse {
  repeated SkillSummary skills = 1;
}

message RunSkillRequest {
  // The skill to run. Empty: the first skill for channel + format.
  string skill_id = 1;
  map<string, string> inputs = 2;
  string channel = 3;
  string format = 4;
  // Save a kept draft to the board (Campaigns › Board) as pending review,
  // with its check scores in the content row's metadata.
  bool save_draft = 5;
  string campaign_id = 6;
  string roadmap_item_id = 7;
  // Instagram skills may also propose competitors PULSE found as mentions
  // (off by default: partners, leads and handles in the brief only).
  bool allow_competitor_mentions = 8;
}

message SkillCheck {
  string id = 1;
  double score = 2; // 0..100
  bool pass = 3;
  repeated string findings = 4;
  // The scorer could not run; never read as a pass.
  string error = 5;
}

message RunSkillResponse {
  string skill_id = 1;
  string title = 2;
  string draft_text = 3;
  repeated string hashtags = 4;
  // The draft in a structured text format.
  string output_toon = 5;
  repeated SkillCheck checks = 6;
  // Withheld by the review: no draft is returned or saved.
  bool withheld = 7;
  string reason = 8;
  // The review verdict: concur, dissent, unable, blocked or off.
  string verdict = 9;
  string verdict_reason = 10;
  bool revised = 11;
  // Honest gaps: a revision skipped for time, references left out, research
  // that found nothing.
  repeated string notes = 12;
  // The saved board row ("" when not saved).
  string content_id = 13;
  // A fingerprint of the run, for audit.
  string trace_head = 14;
  // A carousel draft's slides drawn as 1080x1350 PNGs, in slide order (URLs
  // signed for the app). Empty with slide_images_notes saying why.
  repeated SlideImage slide_images = 15;
  // Why there are no slide images, or what to know about them (the neutral
  // palette when PULSE has no brand colours).
  repeated string slide_images_notes = 16;
  // Each hashtag's size as measured from Instagram, in draft order. Empty when
  // the skill does not size hashtags.
  repeated HashtagSize hashtag_sizes = 17;
  // The draft read against the facts the run was sent (figures, dates and
  // names): checked (every checkable sentence held), flagged (kept as written;
  // grounding_claims lists the sentences to look at), withheld (most did not
  // hold; withheld and reason say so) or not_checked (nothing checkable, or the
  // check could not run: never read as checked). Empty: the check did not run.
  string grounding = 18;
  repeated string grounding_claims = 19;
  // The learned facts (market memory entry ids) this draft was informed by, in
  // rank order. Ids only: read the statements through MarketMemoryService.
  // Empty: none were used.
  repeated string memory_fact_ids = 20;
}

// One rendered carousel slide.
message SlideImage {
  int32 n = 1;        // slide number, from 1
  string url = 2;     // a signed /media/ URL (expires; never stored)
  string alt_text = 3;
  int32 width = 4;
  int32 height = 5;
}

// One hashtag's size: posts a day, measured from Instagram's hashtag search
// and recent media for the account's own connected professional account.
message HashtagSize {
  string tag = 1; // "#sourdough"
  // measured | not_measured | unreadable. not_measured: no connected account,
  // or the 30-hashtags-a-week budget is spent; unreadable: Instagram refused
  // (reason says what to reconnect with).
  string state = 2;
  // Set only when measured; absent is not 0.
  optional double posts_per_day = 3;
  string band = 4;   // niche | medium | broad (measured only)
  string reason = 5; // how it was measured, or why not
  int32 sample = 6;  // posts the figure counted
}
```

## AvatarService

Creating and managing personal avatars from uploaded photos for video gen.

`pulse.v1.AvatarService`, declared in `pulse.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `CreateAvatar` | `CreateAvatarRequest` → `Avatar` | editor |  |
| `ListAvatars` | `ListAvatarsRequest` → `ListAvatarsResponse` | viewer |  |

```proto
message Avatar {
  string id = 1;
  string name = 2;
  string image_url = 3;
  google.protobuf.Timestamp created_at = 4;
  string voice_url = 5;
}

message CreateAvatarRequest {
  string name = 1;
  string image_b64 = 2; // base64 encoded image data
  string voice_b64 = 3; // base64 encoded audio of the avatar's own voice
}

message ListAvatarsRequest {}

message ListAvatarsResponse {
  repeated Avatar avatars = 1;
}
```

## CourseService

SERVICE 14: CourseService (HeyGen-style Personalized Courses)

`pulse.v1.CourseService`, declared in `pulse.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GenerateCourse` | `GenerateCourseRequest` → `Course` | editor |  |
| `ListCourses` | `google.protobuf.Empty` → `ListCoursesResponse` | viewer |  |

```proto
message GenerateCourseRequest {
  string topic = 1;
  string avatar_id = 2; // not used: a course module carries no generated video
  int32 modules_count = 3;
  string voice_id = 4;
  string template_id = 5;
  string diagnostic_id = 6;
}

message Course {
  string id = 1;
  string title = 2;
  string description = 3;
  repeated CourseModule modules = 4;
}

message CourseModule {
  string id = 1;
  string title = 2;
  string video_url = 3;
  string script = 4;
  string quiz_json = 5;
}

message ListCoursesResponse {
  repeated Course courses = 1;
}
```

## PublishingService

SERVICE 16: PublishingService (Cacarejar-style Automation)

`pulse.v1.PublishingService`, declared in `pulse.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `SchedulePost` | `SchedulePostRequest` → `ScheduledPost` | editor |  |
| `ListScheduledPosts` | `google.protobuf.Empty` → `ListScheduledPostsResponse` | viewer |  |
| `ListChannelReadiness` | `google.protobuf.Empty` → `ListChannelReadinessResponse` | viewer | ListChannelReadiness says, for every channel, whether a post scheduled there now would go out, and if not why. The answer matches what publishing will actually do. |
| `RemoveScheduledPost` | `RemoveScheduledPostRequest` → `google.protobuf.Empty` | editor | RemoveScheduledPost deletes one of the caller's posts that has not gone out (never a posted or sending one). |
| `ReschedulePost` | `ReschedulePostRequest` → `ScheduledPost` | editor | ReschedulePost moves a waiting post to a new time, or queues a missed, withheld or failed one again at that time (its old row stays as history). |

Also uses **`Channel`**, **`PublishOutcome`**, **`PublishOutcomeKind`**, **`PublishReason`**.

```proto
// ChannelReadiness is one channel's publishing answer for the caller.
message ChannelReadiness {
  Channel channel = 1;
  // publisher is the channel's publisher key ("linkedin", "youtube",
  // "blog", …), or empty when PULSE has no publisher for this channel: its
  // content is drafted and scheduled, never sent.
  string publisher = 2;
  // publisher_note explains a publisher that exists and cannot post today,
  // or the absence of one. Empty when the publisher can post.
  string publisher_note = 3;
  // armed is the deployment's publishing switch AND the channel's own; armed_reason names
  // the layer that decided, in words.
  bool armed = 4;
  string armed_reason = 5;
  // owner_gated: the channel publishes with the deployment's credential, so
  // only allowlisted owners may publish through it. owner_allowed is whether
  // the caller is one; owner_reason says why not.
  bool owner_gated = 6;
  bool owner_allowed = 7;
  string owner_reason = 8;
  // The two layers of armed, apart, so a page can say which switch is off
  // without parsing armed_reason.
  bool kill_switch_on = 9;
  bool channel_switch_on = 10;
  // account_platform is the integration platform the publisher posts with as
  // the caller ("youtube", "instagram", "github"); empty when it posts with
  // the deployment's own credential or feed.
  string account_platform = 11;
  // deployment_ready: the deployment configuration the publisher needs is
  // present (configuration only, nothing is called); deployment_reason says
  // what is missing.
  bool deployment_ready = 12;
  string deployment_reason = 13;
  // publisher_blocker names why publisher_note is set: "video_generation"
  // (the publisher posts video and this deployment cannot make any),
  // "no_publisher", or empty.
  string publisher_blocker = 14;
  // channel_active: the caller keeps this channel Active in Settings (no
  // settings saved yet counts as active). Dispatch withholds an inactive
  // channel. channel_active_reason is set when the setting could not be read.
  bool channel_active = 15;
  string channel_active_reason = 16;
  // LinkedIn only. credential_source: "integration" (the caller's Settings
  // card token), "deployment" (the deployment's own token, used only when the
  // caller has no LinkedIn connection) or "" (none). author_kind: "person" or
  // "organization"; author_urn may be empty for a person whose id is read
  // from LinkedIn at posting time.
  string credential_source = 17;
  string author_kind = 18;
  string author_urn = 19;
}

message ListChannelReadinessResponse {
  repeated ChannelReadiness channels = 1;
}

// ScheduledPost is one row of the Publishing queue.
//
// reason/reason_status carry the OUTCOME'S EXPLANATION, following the same
// value+provenance pairing AuditCheck uses for status/notes. A row can stop
// short of publishing for reasons that demand different responses — publishing
// was switched off (withheld), the OAuth token is dead, the platform returned a
// quota error (both failed) — and `status` alone renders all three as one
// indistinguishable "it did not publish".
//
// reason_status exists so an ABSENT reason is never rendered as an empty
// string, which reads like "nothing to report":
//
//   "recorded"    — reason holds the recorded explanation.
//   "none"        — the outcome needs no explanation (pending/publishing/
//                   posted). An empty reason is correct here.
//   "missing"     — the outcome DEMANDS an explanation (withheld/failed) and
//                   none was recorded. Say the reason is missing; never blank.
//   "unavailable" — the reason could not be read at all (e.g. an older
//                   database restored from a backup). The row is still real;
//                   its explanation is simply not retrievable.
message ScheduledPost {
  string id = 1;
  string content_id = 2;
  Channel channel = 3;
  google.protobuf.Timestamp scheduled_at = 4;
  string status = 5;
  // reason is ONLY ever the recorded explanation, never prose about its own
  // absence — that is reason_status's job, so the two never have to be
  // disambiguated by inspecting the string.
  string reason = 6;
  // reason_status is "recorded" | "none" | "missing" | "unavailable".
  string reason_status = 7;
  // Where it went out ("" = not posted, or the platform gave no link).
  string published_url = 8;
  // Where the post came from: "campaign" (source_name is its name),
  // "checkup" (source_at is when that check-up ran), "autopilot", or ""
  // (scheduled by hand, or not known).
  string source = 9;
  string source_name = 10;
  google.protobuf.Timestamp source_at = 11;
  // not_connected: the send failed because the channel's account is not
  // connected, so PULSE will not post it (the person can download it).
  bool not_connected = 12;
  // When the post was queued (its row was written).
  google.protobuf.Timestamp created_at = 13;
  // When it went out, was withheld, failed or was missed; unset while it
  // waits, and for rows that ended before this was recorded.
  google.protobuf.Timestamp finished_at = 14;
  // Typed outcome of this row (derived from status and reason).
  PublishOutcome outcome = 15;
}

message SchedulePostRequest {
  string content_id = 1;
  Channel channel = 2;
  google.protobuf.Timestamp scheduled_at = 3;
  bool confirm_warning = 4; // the person confirmed a warning from My rules
}

message ListScheduledPostsResponse {
  repeated ScheduledPost posts = 1;
}

message RemoveScheduledPostRequest {
  string id = 1;
}

message ReschedulePostRequest {
  string id = 1;
  google.protobuf.Timestamp scheduled_at = 2;
}
```

## BrandPaletteService

BrandPaletteService — the colours and logo PULSE draws an account's carousels, post images and videos with (release 8). Read from the audited site (its CSS, theme colour and logo) when the audit runs; the owner may override any of them. Text colours are checked for WCAG AA contrast; a colour that fails is replaced by the nearest shade that passes and the note says so. With none known the palette is PULSE's neutral one.

`pulse.v1.BrandPaletteService`, declared in `brand_palette.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetBrandPalette` | `GetBrandPaletteRequest` → `BrandPalette` | viewer | The palette as drawn. Read only. |
| `SetBrandPalette` | `SetBrandPaletteRequest` → `BrandPalette` | editor | Sets (or clears) the owner's choices and returns the palette as drawn. |

```proto
message GetBrandPaletteRequest {}

// One colour as drawn.
message BrandColour {
  // "background", "text" or "accent".
  string role = 1;
  // "#RRGGBB", after the contrast check.
  string hex = 2;
  // Where it came from: "css", "theme_color", "logo", "owner",
  // "legibility" or "neutral".
  string source = 3;
  // The colour before the contrast check moved it ("" = kept as it was).
  string asked_hex = 4;
  // Why it was moved, in plain words ("" = kept).
  string note = 5;
}

message BrandPalette {
  // Background, text and accent, in that order. Empty when neutral.
  repeated BrandColour colours = 1;
  // The logo at a signed URL ("" = none).
  string logo_url = 2;
  // "site" or "owner" ("" = none).
  string logo_source = 3;
  // True when no brand colour is known: PULSE's neutral palette is used.
  bool neutral = 4;
  // The site the colours were read from ("" = none read yet).
  string site = 5;
  // What the person should know (the neutral palette, moved colours).
  repeated string notes = 6;
  // The owner's own choices, as set ("" = from the site).
  string own_background = 7;
  string own_text = 8;
  string own_accent = 9;
  // The owner chose no logo: none is drawn, not even the site's.
  bool no_logo = 10;
}

message SetBrandPaletteRequest {
  // "#RRGGBB"; "" = use the site's (or neutral) colour for that role.
  string background = 1;
  string text = 2;
  string accent = 3;
  // A new logo (PNG, JPEG or WebP, at most 2 MB); empty = keep the current.
  bytes logo = 4;
  // Drop the owner's logo, or their "no logo" (the site's, if any, is used
  // again).
  bool remove_logo = 5;
  // Drop every choice of the owner's.
  bool reset_all = 6;
  // Draw no logo at all, not even the site's (remove_logo undoes it).
  bool no_logo = 7;
}
```

## DigitalTwinService

DigitalTwinService — digital twins: a presenter (a name, a role, a language, a voice and, later, a face) for presentations and course materials.

Built in: a small set of personas whose voices are the voices the platform's text-to-speech reports, with their licences. They have no face image yet (a flat colour and initials). When text-to-speech cannot be reached the catalogue says so; nothing is made up.

Your own: the person adds audio and video of THEMSELVES as the base of their digital version. Every sample and every photo or video needs a recorded consent (text version, the statement spoken, when) or it is refused, and the consent can be withdrawn at any time: the media is then deleted. A person sees only their own twins and media (an agency's client is its own owner).

Custom voices and lip-synced video are NOT handled here: Preview of a custom voice says when it is unavailable, presenter videos are PresenterVideoService and a lip-synced one of the person's own face is LipSyncVideoService.

`pulse.v1.DigitalTwinService`, declared in `twin.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `ListTwins` | `ListTwinsRequest` → `ListTwinsResponse` | viewer | The built-in personas and the caller's own twins. |
| `GetTwin` | `GetTwinRequest` → `Twin` | viewer |  |
| `CreateTwin` | `CreateTwinRequest` → `Twin` | editor | Makes a twin of the caller's own from a voice (built-in or the caller's own custom voice) and optionally an appearance the caller added. |
| `DeleteTwin` | `DeleteTwinRequest` → `DeleteTwinResponse` | editor | Deletes a twin of the caller's own and its media. Built-in personas cannot be deleted. |
| `ListVoices` | `ListVoicesRequest` → `ListVoicesResponse` | viewer | Built-in voices (with licences) and the caller's own. |
| `AddVoiceSample` | stream `AddVoiceSampleRequest` → `Voice` | editor | Adds a voice sample (WAV, 3 to 60 seconds, at most 16 MB): the first message is the header (with the consent), the rest are chunks of bytes. |
| `AddAppearance` | stream `AddAppearanceRequest` → `Appearance` | editor | Adds a photo (PNG or JPEG, at most 10 MB) or a short video (MP4 or QuickTime, at most 60 seconds and 100 MB), same shape and same consent. |
| `UpdateTwin` | `UpdateTwinRequest` → `Twin` | editor | Changes one of the caller's own twins after it was made: its name, its language, a STOCK voice, and its appearance (an Appearance added with AddAppearance, or none). Fields left empty stay as they are. The consent semantics do not change: attaching needs an appearance whose consent is active, a twin whose consent was withdrawn takes no new voice or appearance (a withdrawn consent is not restored), and a replaced or cleared appearance is deleted like a withdrawn one (see RemoveAppearance). |
| `ListAppearances` | `ListAppearancesRequest` → `ListAppearancesResponse` | viewer | The caller's own photos and videos, newest first, and which twins use them. |
| `RemoveAppearance` | `RemoveAppearanceRequest` → `RemoveAppearanceResponse` | editor | Deletes one of the caller's own photos or videos: the file, the thumbnail, every lip-synced video and presenter video made from it and its consent record. Every twin that used it is left with initials only. |
| `PreviewSpeech` | `PreviewSpeechRequest` → `PreviewSpeechResponse` | editor | Speaks a short text in the twin's voice. |
| `SetTwinConsentRevoked` | `SetTwinConsentRevokedRequest` → `Twin` | editor | Withdraws (or confirms the withdrawal of) the consent behind a twin. The sample, photo or video is deleted; a withdrawn consent is not restored, record a new sample with a new consent instead. |
| `GetPersonaGreeting` | `GetPersonaGreetingRequest` → `PersonaGreeting` | viewer | A short spoken greeting from the twin: text, the audio (WAV) and mouth-movement values to animate an avatar with. Built-in personas speak their own line; a twin whose voice cannot greet directly uses the nearest stock voice, said in voice_name / voice_realtime. Cached: a repeat is instant. |

Also uses **`ErasureProgress`**, **`ErasureState`**.

```proto
// What the person agreed to, recorded when media is added.
message ConsentRecord {
  // The version of the consent text the person was shown (see
  // ListTwinsResponse.consent_text_version). An unknown version is refused.
  string text_version = 1;
  // The statement the person said or confirmed, as text (at least 10
  // characters).
  string statement_transcript = 2;
  // When the person recorded it, RFC 3339 (not in the future, not older than
  // 24 hours).
  string recorded_at = 3;
  // Set by the server on read: when PULSE accepted it, and when it was
  // withdrawn ("" = not withdrawn).
  string accepted_at = 4;
  string revoked_at = 5;
}

message Twin {
  string id = 1;
  string name = 2;
  // "Course instructor", "Product presenter"...
  string role = 3;
  // "en", "es", "fr" or "pt".
  string language = 4;
  bool built_in = 5;
  // The voice: a built-in voice id or the id of the caller's own.
  string voice_id = 6;
  bool voice_custom = 7;
  // False when the voice cannot be used now, with the reason in voice_note
  // (speech unavailable, no voice for the language, custom voices not
  // available, consent withdrawn).
  bool voice_available = 8;
  string voice_note = 9;
  string voice_licence = 10;
  string voice_attribution = 11;
  // "initials" (a flat colour and the initials), "photo" or "video".
  string appearance_kind = 12;
  string appearance_id = 13;
  string avatar_initials = 14;
  // "#RRGGBB".
  string avatar_colour = 15;
  // True when the twin's consent was withdrawn: it cannot speak.
  bool consent_revoked = 16;
  string created_at = 17;
  // The consents behind the twin's own media (none for a built-in persona).
  repeated ConsentRecord consents = 18;
  // The face shown for a built-in persona (empty for own-appearance twins:
  // they use the photo).
  AvatarStyle avatar = 19;
  // The voice by name (never the raw id), e.g. "Heart".
  string voice_name = 20;
  // True for a built-in voice; false for the caller's own voice.
  bool voice_realtime = 21;
  // A signed, expiring, owner-checked media URL of a small JPEG of the photo
  // (own-appearance twins only; empty for built-ins).
  string thumbnail_url = 22;
  // Set only on the reply to SetTwinConsentRevoked: whether the withdrawn recording is erased or still being erased.
  ErasureProgress erasure = 23;
}

// AvatarStyle — the face of a built-in persona. Colours are "#rrggbb"; the style
// fields are short names from a fixed set.
message AvatarStyle {
  string id = 1;
  string skin = 2;
  string hair = 3;
  string hair_style = 4;
  string accent = 5;
  string eye_style = 6;
  string mouth_style = 7;
  string shape = 8;
}

message GetPersonaGreetingRequest {
  string twin_id = 1;
  // "en", "fr", "es" or "pt"; empty = the twin's own language.
  string language = 2;
}

message PersonaGreeting {
  string text = 1;
  string language = 2;
  // The voice that spoke it, by name; a stock voice.
  string voice_name = 3;
  // WAV (PCM 16-bit).
  bytes wav = 4;
  int32 duration_ms = 5;
  // Mouth-movement values (one byte each, 0..255) in time with the audio.
  bytes mouth_levels = 6;
  // True when served from the cache.
  bool cached = 7;
}

message ListTwinsRequest {}

message ListTwinsResponse {
  repeated Twin twins = 1;
  // "ok", or why the built-in voices could not be read ("unavailable: ...").
  string catalogue_status = 2;
  // The consent text the person must be shown before adding media, and its
  // version.
  string consent_text_version = 3;
  string consent_text = 4;
  // Whether custom voices can speak now (false while the feature is unavailable).
  bool custom_voices_available = 5;
  // What built-in personas lack: said plainly.
  repeated string notes = 6;
}

message GetTwinRequest {
  string id = 1;
}

message CreateTwinRequest {
  string name = 1;
  string language = 2;
  string role = 3;
  // A built-in voice id (ListVoices) or the id of a voice the caller added.
  string voice_id = 4;
  // An appearance the caller added ("" = initials only).
  string appearance_id = 5;
}

message DeleteTwinRequest {
  string id = 1;
}

message DeleteTwinResponse {
  // Whether the twin's files are erased or hidden and still being erased.
  ErasureProgress erasure = 1;
}

message ListVoicesRequest {}

message Voice {
  string id = 1;
  string name = 2;
  string language = 3;
  // "female", "male" or "" (not stated).
  string gender = 4;
  bool custom = 5;
  // Built-in: the licence and attribution of the voice. Custom: empty.
  string licence = 6;
  string attribution = 7;
  // Custom: the sample's length in milliseconds.
  int64 duration_ms = 8;
  // False when the voice cannot be used now, and why.
  bool available = 9;
  string note = 10;
  ConsentRecord consent = 11;
  string created_at = 12;
}

message ListVoicesResponse {
  repeated Voice voices = 1;
  // "ok", or why the built-in voices could not be read ("unavailable: ...").
  string catalogue_status = 2;
}

message AddVoiceSampleHeader {
  // A label for the voice ("My voice").
  string name = 1;
  // "en", "es", "fr" or "pt": what the person speaks in the sample.
  string language = 2;
  ConsentRecord consent = 3;
}

message AddVoiceSampleRequest {
  oneof part {
    AddVoiceSampleHeader header = 1;
    // A chunk of the WAV file, in order (at most 1 MiB each).
    bytes chunk = 2;
  }
}

message Appearance {
  string id = 1;
  // "photo" or "video".
  string kind = 2;
  string content_type = 3;
  int64 size_bytes = 4;
  int64 duration_ms = 5;
  int32 width = 6;
  int32 height = 7;
  ConsentRecord consent = 8;
  string created_at = 9;
  // ListAppearances: the caller's twins that use this appearance.
  repeated string twin_ids = 10;
  // ListAppearances: a signed, expiring URL of a small JPEG of a photo (empty
  // for a video or a withdrawn appearance).
  string thumbnail_url = 11;
}

message UpdateTwinRequest {
  string id = 1;
  // "" = unchanged.
  string name = 2;
  // "en", "es", "fr" or "pt"; "" = unchanged. The twin's voice must speak it
  // (send voice_id too, or keep a stock voice that does).
  string language = 3;
  // A stock voice id (ListVoices, not custom); "" = unchanged. A twin that
  // speaks with the caller's own recorded voice keeps it.
  string voice_id = 4;
  // An appearance the caller added (AddAppearance); "" = unchanged. It replaces
  // the current one, which is deleted when no other twin uses it.
  string appearance_id = 5;
  // Removes the twin's appearance (deleted when no other twin uses it). Not
  // together with appearance_id.
  bool clear_appearance = 6;
}

message ListAppearancesRequest {}

message ListAppearancesResponse {
  repeated Appearance appearances = 1;
}

message RemoveAppearanceRequest {
  string id = 1;
}

message RemoveAppearanceResponse {}

message AddAppearanceHeader {
  string name = 1;
  ConsentRecord consent = 2;
}

message AddAppearanceRequest {
  oneof part {
    AddAppearanceHeader header = 1;
    // A chunk of the file, in order (at most 1 MiB each).
    bytes chunk = 2;
  }
}

message PreviewSpeechRequest {
  string twin_id = 1;
  // At most 300 characters.
  string text = 2;
}

message PreviewSpeechResponse {
  bytes audio = 1;
  string content_type = 2;
  string voice_id = 3;
}

message SetTwinConsentRevokedRequest {
  string twin_id = 1;
  bool revoked = 2;
}
```

## PresenterVideoService

PresenterVideoService — a presenter video for presentations and course materials: a digital twin's appearance image (a built-in persona's card, or the caller's own consented photo or video) beside slides drawn from the script, the twin's voice reading the narration, and the spoken words shown as captions.

What it is, said on every video in its kind: a twin with its own photo or video is a still picture with a voice-over ("presenter video, voice-over"); a built-in persona is a drawn face ("animated presenter (illustration), voice-over"). Neither is lip-synced, and lip_synced is false. A LIP-SYNCED video of the person's own face is made by LipSyncVideoService (lipsync.proto): it replaces the draft's file and the video then says "presenter video, lip-synced (AI-generated)" with lip_synced true.

The caller's own voice or appearance is used only while its consent is active: a twin whose consent was withdrawn is refused, and a video made with it is withdrawn (its file deleted) the next time it is read. Built-in personas need no consent.

A video is made in the background (a later one waits behind the one running). Read it with GetPresenterVideo until state is "ready", then download download_url (signed, expires: read the video again for a fresh one).

Limits, for every video: at most 40 slides, 6 points a slide, 1,500 characters of narration a slide, 2,400 words of narration in all, and 10 minutes (600 seconds) and 100 MB of finished video. Text that does not fit its place is refused with the slide named; it is never cut.

`pulse.v1.PresenterVideoService`, declared in `presenter.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `CreatePresenterVideo` | `CreatePresenterVideoRequest` → `PresenterVideo` | editor | Starts a presenter video of the caller's twin (a built-in persona or one of the caller's own) from the script. Returns at once, state "making". |
| `GetPresenterVideo` | `GetPresenterVideoRequest` → `PresenterVideo` | viewer | One of the caller's presenter videos: its state, progress, and once ready a signed download URL. |
| `ListPresenterVideos` | `ListPresenterVideosRequest` → `ListPresenterVideosResponse` | viewer | The caller's presenter videos, newest first, and the limits. |
| `DeletePresenterVideo` | `DeletePresenterVideoRequest` → `DeletePresenterVideoResponse` | editor | Deletes a presenter video and its file. One still being made is refused. |

Also uses **`ErasureProgress`**, **`ErasureState`**.

```proto
// One slide of the script.
message PresenterSlide {
  // Drawn large at the top of the slide. May be empty.
  string title = 1;
  // Short points drawn under the title (at most 6, 160 characters each).
  repeated string bullets = 2;
  // What the twin says while the slide is shown, also shown as captions
  // (required, at most 1,500 characters).
  string narration = 3;
}

message CreatePresenterVideoRequest {
  // A twin from DigitalTwinService (built-in or the caller's own).
  string twin_id = 1;
  // At most 120 characters; shown in the list.
  string title = 2;
  // 1 to 40 slides.
  repeated PresenterSlide slides = 3;
}

message PresenterVideo {
  string id = 1;
  string twin_id = 2;
  string title = 3;
  // "making", "ready", "failed" or "withdrawn" (the consent behind the twin's
  // own voice or appearance was withdrawn: the file is gone).
  string state = 4;
  // While making: which step it is on, and how many slides of it are done.
  string stage = 5;
  int32 done = 6;
  int32 total = 7;
  // Why a video failed or was withdrawn, in plain words.
  string reason = 8;
  // Ready only: a signed, expiring URL of the MP4 (an MP4 video file).
  string download_url = 9;
  double seconds = 10;
  int64 size_bytes = 11;
  int32 slide_count = 12;
  // "presenter video, voice-over" (a still presenter image) or "animated
  // presenter (illustration), voice-over" (a built-in persona's drawn face).
  string kind = 13;
  // False for the voice-over video. True only once LipSyncVideoService
  // replaced the file with the AI-generated lip-synced one.
  bool lip_synced = 14;
  // What the video is, in a sentence, to show beside it.
  string note = 15;
  string created_at = 16;
  string updated_at = 17;
  // While the video is still being made and the voice-over is complete: a
  // signed, expiring URL of the draft voice-over (audio/wav) the app can play
  // while the picture is encoded. Empty before the voice is complete and once
  // the video is ready or failed (the video holds the voice).
  string draft_audio_url = 18;
}

message GetPresenterVideoRequest {
  string id = 1;
}

message ListPresenterVideosRequest {}

// The limits of one video.
message PresenterLimits {
  int32 max_slides = 1;
  int32 max_bullets = 2;
  int32 max_title_chars = 3;
  int32 max_bullet_chars = 4;
  int32 max_narration_chars = 5;
  int32 max_words = 6;
  int32 max_seconds = 7;
  int64 max_bytes = 8;
}

message ListPresenterVideosResponse {
  repeated PresenterVideo videos = 1;
  PresenterLimits limits = 2;
  // "presenter video, voice-over": the kind of a still presenter video; each
  // video carries its own kind (see PresenterVideo.kind).
  string kind = 3;
  // What a still presenter video is and is not, in a sentence.
  string note = 4;
  // False when this server cannot make video now with the reason in unavailable_reason.
  bool available = 5;
  string unavailable_reason = 6;
}

message DeletePresenterVideoRequest {
  string id = 1;
}

message DeletePresenterVideoResponse {
  // Whether the video file is erased or hidden and still being erased.
  ErasureProgress erasure = 1;
}
```

## LipSyncVideoService

LipSyncVideoService makes a lip-synced presenter video of the caller's own twin from a script, using the person's own photo or short video.

A request runs in the background: 1. A voice-over presenter video is made first from the script (playable at once from PresenterVideoService). 2. The lip-synced version follows. It can take minutes for a minute of video; state, progress and an estimate ("about N minutes") are on every read. 3. When it is done the draft's file is replaced by the lip-synced video (the same presenter video id, now kind "presenter video, lip-synced (AI-generated)", lip_synced true). On a failure the draft is left untouched and error_message says why in plain words.

Every lip-synced video carries a visible "AI-generated" label; PULSE v1 offers no way to switch the label off.

Consent: only for the caller's OWN twin whose appearance consent is active. A withdrawn consent refuses the request, cancels a running one and deletes every derived video; deleting the twin does the same. Built-in personas have no real person and are refused here.

The feature can be unavailable; ListLipSyncVideos says so (available, unavailable_reason).

`pulse.v1.LipSyncVideoService`, declared in `lipsync.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `CreateLipSyncVideo` | `CreateLipSyncVideoRequest` → `LipSyncVideo` | editor | Starts a lip-synced presenter video of one of the caller's own twins from a script. Returns at once, state "drafting". |
| `GetLipSyncVideo` | `GetLipSyncVideoRequest` → `LipSyncVideo` | viewer | One request: state, progress, estimate, and once done a signed download URL. |
| `CancelLipSyncVideo` | `CancelLipSyncVideoRequest` → `LipSyncVideo` | editor | Cancels a request that is not finished; the draft stays as it is. |
| `ListLipSyncVideos` | `ListLipSyncVideosRequest` → `ListLipSyncVideosResponse` | viewer | The caller's requests for one twin, newest first, and whether a new one can be made now (with the reason when not). |

Also uses **`PresenterSlide`**.

```proto
message CreateLipSyncVideoRequest {
  // One of the caller's own twins (a built-in persona is refused).
  string twin_id = 1;
  // At most 120 characters; the draft's title.
  string title = 2;
  // The script: 1 to 40 slides, the same limits as PresenterVideoService.
  repeated PresenterSlide slides = 3;
}

message GetLipSyncVideoRequest {
  string id = 1;
}

message CancelLipSyncVideoRequest {
  string id = 1;
}

message ListLipSyncVideosRequest {
  string twin_id = 1;
}

message LipSyncVideo {
  string id = 1;
  string twin_id = 2;
  // The presenter video this request makes and then replaces the file of
  // (PresenterVideoService.GetPresenterVideo).
  string presenter_video_id = 3;
  string title = 4;
  // "drafting" (the voice-over draft), "queued" (waiting to start),
  // "running", "assembling", "done", "failed", "cancelled" or "withdrawn" (the consent was withdrawn or the
  // twin deleted: the video is gone).
  string state = 5;
  // Plain words for what is happening now, for example "waiting to start".
  string stage = 6;
  // 0 to 1 over the whole request.
  double progress = 7;
  // Which part of how many a long script is made in.
  int32 job = 8;
  int32 jobs = 9;
  // Estimated seconds left; 0 = unknown. Show it as "about N minutes".
  int32 eta_seconds = 10;
  // Requests ahead of this one; 0 = none or not waiting.
  int32 queue_position = 11;
  // A short closed code when failed, for example no_face, multiple_faces,
  // face_too_small, audio_too_long, busy, unavailable, consent_withdrawn
  // or internal.
  string error_code = 12;
  // The reason in plain words, for the person (failed, cancelled, withdrawn).
  string error_message = 13;
  // True when state is "done".
  bool ready = 14;
  // Done only: a signed, expiring URL of the lip-synced MP4 (read again for a fresh one).
  string video_url = 15;
  // Always "presenter video, lip-synced (AI-generated)".
  string kind = 16;
  // True when ready.
  bool lip_synced = 17;
  // Always true: the video carries a visible "AI-generated" label.
  bool ai_generated = 18;
  string created_at = 19;
  string updated_at = 20;
}

message ListLipSyncVideosResponse {
  repeated LipSyncVideo videos = 1;
  // False when a request cannot be made now, with the reason in plain words
  // in unavailable_reason: the feature is off or not reachable,
  // the twin's consent is withdrawn, it has no photo or video.
  bool available = 2;
  string unavailable_reason = 3;
  // "presenter video, lip-synced (AI-generated)".
  string kind = 4;
}
```

## ShortVideoService

SHORT VIDEOS: a short video made from a piece's script, from the account's own pictures and brand colours, with a voice and captions. Every short is a DRAFT: it waits in the approval queue and nothing is scheduled or published until a person approves the piece. A short made with a synthetic voice says so. All of it is per account; another account's shorts are never visible.

`pulse.v1.ShortVideoService`, declared in `short_video.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `MakeShortVideo` | `MakeShortVideoRequest` → `ShortVideo` | editor | Queue a short video for one of the caller's pieces. |
| `GetShortVideo` | `GetShortVideoRequest` → `ShortVideo` | viewer | One short video of the caller's, with its status. |
| `ListShortVideos` | `ListShortVideosRequest` → `ListShortVideosResponse` | viewer | The caller's short videos, newest first. |
| `DiscardShortVideo` | `DiscardShortVideoRequest` → `ShortVideo` | editor | Discard a short video and delete its file. |
| `RegenerateShortVideo` | `RegenerateShortVideoRequest` → `ShortVideo` | editor | Discard a short video and queue a new one for the same piece. |

```proto
message MakeShortVideoRequest {
  // The piece (draft) whose script the video is made from. Must be the caller's.
  string content_id = 1;
  // vertical (9:16, 720x1280, default), square (1:1, 720x720) or wide (16:9, 1280x720).
  string preset = 2;
  // mp4 (default) or webm.
  string container = 3;
}

message GetShortVideoRequest {
  string id = 1;
}

message ListShortVideosRequest {
  // Only the videos of this piece; empty = all of the caller's.
  string content_id = 1;
}

message ListShortVideosResponse {
  repeated ShortVideo videos = 1;
  // The deployment can make short videos (false = every request is refused
  // with the code below).
  bool available = 2;
  // Why not, as a code, when available is false.
  string unavailable_code = 3;
}

message DiscardShortVideoRequest {
  string id = 1;
}

message RegenerateShortVideoRequest {
  string id = 1;
}

message ShortVideo {
  string id = 1;
  string content_id = 2;
  // queued | composing | ready | failed | discarded
  string status = 3;
  // Why it failed, as a code the app says in the person's language: no_encoder,
  // encoder_not_allowed, script_invalid, script_too_long, no_pictures,
  // voice_failed, timed_out, busy, internal. Empty unless status is failed.
  string reason_code = 4;
  // vertical | square | wide
  string preset = 5;
  // mp4 | webm
  string container = 6;
  // Length in seconds once made.
  double seconds = 7;
  // The scenes finished and the scenes in all, for a progress bar.
  int32 scenes_done = 8;
  int32 scenes_total = 9;
  // A synthetic voice reads the script; the video is labelled so.
  bool ai_voice = 10;
  // The video has no voice (the speech service was unavailable).
  bool silent = 11;
  // The creative that holds the file (empty until ready).
  string creative_id = 12;
  // A short-lived link to play the file (empty until ready).
  string url = 13;
  // studio | engine
  string source = 14;
  google.protobuf.Timestamp created_at = 15;
  google.protobuf.Timestamp updated_at = 16;
}
```

## VoiceoverService

VOICE-OVER STUDIO: spoken audio from a script the person wrote or one PULSE made (a Studio piece). The built-in voices and their previews are DigitalTwinService.ListVoices and ModelService.SynthesizeSpeech. Every voice-over is the caller's own, is saved in their library, says it has a synthetic voice, and is deleted with the account. Voices recorded from a person are not used here.

`pulse.v1.VoiceoverService`, declared in `voiceover.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `MakeVoiceover` | `MakeVoiceoverRequest` → stream `VoiceoverEvent` | editor | Speaks a script in one or two built-in voices and saves the audio in the caller's library. The call creates a JOB that is kept (voiceover-jobs) and attaches to it: the stream reports progress, then the saved audio. If the client disconnects the job keeps running on the server and finishes into the library; GetVoiceoverJob / ListVoiceoverJobs show where it is. One active job per account. |
| `GetVoiceoverJob` | `GetVoiceoverJobRequest` → `VoiceoverJob` | viewer | One of the caller's voice-over jobs: queued, making (parts done of total), ready, failed, interrupted or stopped, with a reason code. |
| `ListVoiceoverJobs` | `ListVoiceoverJobsRequest` → `ListVoiceoverJobsResponse` | viewer | The caller's recent voice-over jobs, newest first. |
| `StopVoiceoverJob` | `StopVoiceoverJobRequest` → `VoiceoverJob` | editor | Stops one of the caller's queued or making jobs (a person's own action). Nothing is saved. |
| `RetryVoiceoverJob` | `RetryVoiceoverJobRequest` → `VoiceoverJob` | editor | Queues a failed, interrupted or stopped job again from the start (no partial audio is kept). It is the same job: the daily count does not change. |
| `ListVoiceovers` | `ListVoiceoversRequest` → `ListVoiceoversResponse` | viewer | The caller's voice-overs, newest first, with the limits and whether speech is available now. |
| `DeleteVoiceover` | `DeleteVoiceoverRequest` → `DeleteVoiceoverResponse` | editor | Deletes one of the caller's voice-overs and its audio file. |

```proto
message MakeVoiceoverRequest {
  // The words to speak. A script with speaker labels ("Host:", "Guest:") can use
  // two voices. At most limits.max_script_chars characters.
  string script = 1;
  // A name for the audio; empty = the script's first words. At most 80 characters.
  string title = 2;
  // A built-in voice id from DigitalTwinService.ListVoices (not a custom voice).
  string voice_id = 3;
  // The voice of the second speaker of a two-speaker script; empty = voice_id.
  string second_voice_id = 4;
  // en, fr, es or pt; empty = en. The voices must speak it.
  string language = 5;
  // relaxed, normal or brisk; empty = normal. Sets the pauses between sentences
  // and speakers; it does not change how fast a voice speaks.
  string pace = 6;
  // The Studio piece (the caller's own) this audio belongs to; empty = none.
  string content_id = 7;
}

message VoiceoverEvent {
  // checking, queued (waiting for a free speech slot), speaking, saving or done.
  string phase = 1;
  int32 parts_done = 2;
  int32 parts_total = 3;
  // Set when phase is done.
  Voiceover voiceover = 4;
  // The job this stream is attached to (VoiceoverJob.id).
  string job_id = 5;
}

message Voiceover {
  string id = 1;
  string title = 2;
  // The Studio piece it belongs to; empty = none.
  string content_id = 3;
  // A signed, expiring URL of the audio.
  string url = 4;
  // "wav".
  string format = 5;
  double seconds = 6;
  int64 size_bytes = 7;
  string language = 8;
  string voice_id = 9;
  string second_voice_id = 10;
  string pace = 11;
  int32 speakers = 12;
  int32 parts = 13;
  // Always "AI-generated voice": the audio is synthetic.
  string label = 14;
  bool ai_generated = 15;
  google.protobuf.Timestamp created_at = 16;
}

message VoiceoverLimits {
  int32 max_script_chars = 1;
  int32 max_speakers = 2;
  // Voice-overs the caller can still make today, and the daily limit.
  int32 daily_limit = 3;
  int32 daily_remaining = 4;
  int32 max_title_chars = 5;
}

message ListVoiceoversRequest {
  // Only the voice-overs of this Studio piece; empty = all of the caller's.
  string content_id = 1;
}

message ListVoiceoversResponse {
  repeated Voiceover voiceovers = 1;
  VoiceoverLimits limits = 2;
  // "ok", or why speech is not available ("unavailable: ...").
  string speech_status = 3;
}

message DeleteVoiceoverRequest {
  string id = 1;
}

message DeleteVoiceoverResponse {}

// A voice-over job: the work behind MakeVoiceover, kept on the server. The
// script text is never part of it (it is stored sealed and used only to make the
// audio).
message VoiceoverJob {
  string id = 1;
  // queued (waiting for a free speech slot), making, ready, failed, interrupted
  // (the server restarted while it was being made) or stopped (by the person).
  string state = 2;
  // For failed and interrupted: speech_unavailable, too_long,
  // storage_failed, interrupted, timed_out or internal; a speech service failure
  // carries its own voice_* code (voice_unreachable, voice_failed, ...).
  string reason_code = 3;
  // Parts spoken so far, and the total (0 until the script is split).
  int32 parts_done = 4;
  int32 parts_total = 5;
  // The part that could not be spoken, for reason voice_failed.
  int32 failed_part = 6;
  string title = 7;
  string content_id = 8;
  string language = 9;
  string voice_id = 10;
  string second_voice_id = 11;
  string pace = 12;
  google.protobuf.Timestamp created_at = 13;
  google.protobuf.Timestamp updated_at = 14;
  // Set when state is ready: the saved voice-over.
  Voiceover voiceover = 15;
}

message GetVoiceoverJobRequest {
  string id = 1;
}

message ListVoiceoverJobsRequest {}

message ListVoiceoverJobsResponse {
  repeated VoiceoverJob jobs = 1;
  // Voice-overs made at once on the whole server, and how many of the caller's
  // account at once (always 1).
  int32 max_parallel = 2;
  int32 max_per_account = 3;
  // "ok", or why speech is not available ("unavailable: ...").
  string speech_status = 4;
}

message StopVoiceoverJobRequest {
  string id = 1;
}

message RetryVoiceoverJobRequest {
  string id = 1;
}
```

## PieceAudioService

The state of the spoken audio of a written piece. A script piece a person asks for in Studio gets its audio with its video, made in the background as a voice-over (VoiceoverService lists and plays it). This says what happened to it, so the piece never shows an empty area: none, making, ready, or failed with a reason CODE (never a URL or a secret) the app says in words. Per account only.

`pulse.v1.PieceAudioService`, declared in `piece_audio.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetPieceAudio` | `GetPieceAudioRequest` → `PieceAudio` | viewer | The state of a piece's audio: none, making, ready or failed. |

```proto
message GetPieceAudioRequest {
  string content_id = 1;
}

message PieceAudio {
  string content_id = 1;
  // none | making | ready | failed
  string state = 2;
  // Why it failed: voice_disabled, voice_key_unreadable, voice_unauthorized,
  // voice_unreachable, voice_bad_reply, voice_failed, no_script,
  // script_too_long, daily_limit, storage_failed, interrupted.
  string reason_code = 3;
  // Length in seconds (ready only).
  double seconds = 4;
}
```

## ImageService

ImageService

Create still images for your content from a short description. Every image is a draft that carries an "AI-generated" label; nothing is published or attached to a send until a person approves it. Only a person asks for an image (an automated run never does), and only an editor or administrator.

`pulse.v1.ImageService`, declared in `image.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetImageStatus` | `GetImageStatusRequest` → `ImageStatus` | viewer | Whether image creation is available to the caller's account and why not (reader). |
| `SetImageSettings` | `SetImageSettingsRequest` → `ImageStatus` | editor | Turn image creation on or off for the caller's account (editor or administrator, a person only). |
| `GenerateImage` | `GenerateImageRequest` → `ImageJob` | editor | Ask for one to four images from a description (editor or administrator, a person only). |
| `GetImageJob` | `GetImageJobRequest` → `ImageJob` | viewer | Read a request and its progress (reader). |
| `ListGeneratedImages` | `ListGeneratedImagesRequest` → `ListGeneratedImagesResponse` | viewer | List the images made, newest first (reader). |
| `ApproveGeneratedImage` | `ApproveGeneratedImageRequest` → `GeneratedImage` | editor | Approve one draft image so it can be used with its piece (editor or administrator, a person only). |
| `DiscardGeneratedImage` | `DiscardGeneratedImageRequest` → `DiscardGeneratedImageResponse` | editor | Discard one image and delete its file (editor or administrator, a person only). |

```proto
message GetImageStatusRequest {}

message ImageStatus {
  // The server's switch is on and the image service is set up.
  bool available = 1;
  // Why it is not available, as a fixed code (not_configured, switched_off); empty when it is.
  string unavailable_code = 2;
  // The account turned image creation on. Default false.
  bool enabled = 3;
  // Pictures this account may still ask for today.
  int32 remaining_today = 4;
  // The most pictures one request may ask for.
  int32 max_per_request = 5;
  // The aspect presets: square, portrait, landscape, story.
  repeated string aspects = 6;
  // The style presets (codes), each tied to the account's brand colours.
  repeated string styles = 7;
  // The brand colours the pictures are made around, in words; empty = neutral tones.
  repeated string palette = 8;
  // The request text limit, in characters.
  int32 max_request_chars = 9;
}

message SetImageSettingsRequest {
  bool enabled = 1;
}

message GenerateImageRequest {
  // The piece the pictures are for (optional; empty = a standalone picture).
  string content_id = 1;
  string campaign_id = 2;
  // What the picture shows, in your own words.
  string prompt = 3;
  // square | portrait | landscape | story. Default square.
  string aspect = 4;
  // One of the style codes from GetImageStatus. Default brand_flat.
  string style = 5;
  // 1 to 4. Default 1.
  int32 count = 6;
}

message GetImageJobRequest {
  string id = 1;
}

message ImageJob {
  string id = 1;
  // queued | running | done | failed | refused
  string state = 2;
  // Why it did not come out, as a fixed code; empty otherwise.
  string reason_code = 3;
  string aspect = 4;
  string style = 5;
  int32 count = 6;
  // The images that came out so far.
  repeated GeneratedImage images = 7;
  // How many were refused or failed.
  int32 refused = 8;
  int32 failed = 9;
  string content_id = 10;
  // The description it was asked with (empty when it was refused).
  string prompt = 11;
  google.protobuf.Timestamp created_at = 12;
  google.protobuf.Timestamp updated_at = 13;
}

message ListGeneratedImagesRequest {
  // Only the images of this piece (empty = all of the account's).
  string content_id = 1;
  int32 page_size = 2;
}

message ListGeneratedImagesResponse {
  repeated GeneratedImage images = 1;
}

message GeneratedImage {
  string id = 1;
  string content_id = 2;
  // draft | approved
  string status = 3;
  // Always true: every image is labelled as AI-generated.
  bool ai_generated = 4;
  // A short-lived link to the image and to its small preview.
  string url = 5;
  string thumbnail_url = 6;
  int32 width = 7;
  int32 height = 8;
  string aspect = 9;
  string style = 10;
  string alt_text = 11;
  string prompt = 12;
  string job_id = 13;
  google.protobuf.Timestamp created_at = 14;
}

message ApproveGeneratedImageRequest {
  string id = 1;
}

message DiscardGeneratedImageRequest {
  string id = 1;
}

message DiscardGeneratedImageResponse {}
```

## OwnVoiceService

USE MY OWN VOICE in the Voice-over studio. OFF by default, three times: the server's switch PULSE_OWN_VOICE, the account's own switch (Settings), and the speech service itself having custom voices on. The voice is only ever the caller's OWN consented recording from the twin flow (DigitalTwinService.AddVoiceSample); no other person's voice is accepted anywhere. Every use is confirmed by the person ("This voice is yours. You confirm you are the speaker."). The audio is synthetic and says so.

`pulse.v1.OwnVoiceService`, declared in `ownvoice.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetOwnVoiceStatus` | `GetOwnVoiceStatusRequest` → `OwnVoiceStatus` | viewer | Whether "My voice" can be used now, and if not, why (a closed code); the account's switch; the caller's own consented samples; the limits. |
| `SetOwnVoice` | `SetOwnVoiceRequest` → `OwnVoiceStatus` | editor | Turns the account's own-voice switch on or off (a person only). |
| `MakeOwnVoiceover` | `MakeOwnVoiceoverRequest` → stream `VoiceoverEvent` | editor | Speaks a script in the caller's own voice (a person only), optionally with a built-in voice for a second speaker, and saves the AI-labelled audio in the caller's library. The speech service learns the voice for this one job and forgets it when the job ends, whatever the outcome. |

Also uses **`VoiceoverEvent`**, **`Voiceover`**.

```proto
message GetOwnVoiceStatusRequest {}

message OwnVoiceSample {
  // The twin voice asset (DigitalTwinService) the recording is stored as.
  string id = 1;
  string name = 2;
  // en, fr, es or pt: the language it was recorded in.
  string language = 3;
}

message OwnVoiceStatus {
  // True only when the voice can be used now.
  bool available = 1;
  // The account's own switch (default off).
  bool switch_on = 2;
  // "available", or why not: server_off (the operator's switch), not_on_this_server
  // (the speech service has custom voices off), speech_unreachable, switch_off (the
  // account's switch), no_sample (no consented recording of the caller's own voice).
  string state = 3;
  // The caller's own consented recordings that can be used (not withdrawn).
  repeated OwnVoiceSample samples = 4;
  // At most this many characters in an own-voice script.
  int32 max_script_chars = 5;
  // Own-voice voice-overs a day (PULSE_OWN_VOICE_DAILY_CAP) and how many are left today
  // (the lower of this and the shared voice-over limit).
  int32 daily_cap = 6;
  int32 daily_remaining = 7;
  // The version of the confirmation wording the screen shows with each use.
  string confirmation_version = 8;
}

message SetOwnVoiceRequest {
  bool enabled = 1;
}

message MakeOwnVoiceoverRequest {
  // The words to speak, at most max_script_chars characters. A script with speaker
  // labels ("Host:", "Guest:") speaks the first speaker in the caller's voice and
  // the second in second_voice_id.
  string script = 1;
  string title = 2;
  // The recording to use (OwnVoiceSample.id); empty = the most recent usable one.
  string sample_id = 3;
  // A built-in voice for the second speaker; empty = the caller's own voice too.
  string second_voice_id = 4;
  string language = 5;
  string pace = 6;
  string content_id = 7;
  // The person's confirmation for THIS use: "This voice is yours. You confirm you
  // are the speaker." Must be true.
  bool confirmed_own_voice = 8;
}
```
