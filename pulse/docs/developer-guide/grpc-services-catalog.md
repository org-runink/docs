---
type: API Reference
title: "PULSE gRPC Services Catalog (Full RPC Reference)"
description: "Developer catalog of every PULSE gRPC service and method in packages pulse.v1 and pulse.crm.v1, grouped by area, with request and response message names."
tags: [pulse, grpc, rpc, protobuf, api-reference, catalog]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: developer-guide
x-runink-order: 4
resource: "https://docs.runink.org/pulse/docs/developer-guide/grpc-services-catalog/"
related:
  - /pulse/docs/api-reference/
  - /pulse/docs/architecture/
---

# PULSE gRPC Services Catalog (Full RPC Reference)

Method-by-method reference of the gRPC services in the two PULSE packages, listed from the `.proto` files:

- **`pulse.v1`**: the services the app uses today. See the **API reference** pages by area.
- **`pulse.crm.v1`**: the CRM and marketing services, a deployment that does not serve them answers `Unimplemented`. See **CRM services: pipeline, triage and spend** and **Marketing services: channels, journeys, autonomy, experiments and presence**.

The shared `runink.ui.*` services are listed on **Shared components**. For each method's least role, request and notes, see the **API reference**.

## Package `pulse.v1`

### Activity

Source contract: `pulse/v1/activity.proto`

#### `pulse.v1.ActivityService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `SubscribeAgentActivity` | `SubscribeAgentActivityRequest` | stream `SubscribeAgentActivityResponse` |
| `ListFeaturedMessages` | `ListFeaturedMessagesRequest` | `ListFeaturedMessagesResponse` |

### Aicall

Source contract: `pulse/v1/aicall.proto`

#### `pulse.v1.AICallService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `PlaceAICall` | `PlaceAICallRequest` | `PlaceAICallResponse` |
| `GetAICall` | `GetAICallRequest` | `AICall` |
| `ListAICalls` | `ListAICallsRequest` | `ListAICallsResponse` |
| `GetLeadCallProfile` | `GetLeadCallProfileRequest` | `LeadCallProfile` |
| `RecordCallConsent` | `RecordCallConsentRequest` | `LeadCallProfile` |
| `RevokeCallConsent` | `RevokeCallConsentRequest` | `LeadCallProfile` |
| `SetLeadTimeZone` | `SetLeadTimeZoneRequest` | `LeadCallProfile` |
| `ListDoNotCall` | `ListDoNotCallRequest` | `ListDoNotCallResponse` |
| `AddDoNotCall` | `AddDoNotCallRequest` | `DoNotCallEntry` |
| `ListLeadFollowUps` | `ListLeadFollowUpsRequest` | `ListLeadFollowUpsResponse` |
| `DraftCallPlan` | `DraftCallPlanRequest` | `CallPlan` |
| `ListCallPlans` | `ListCallPlansRequest` | `ListCallPlansResponse` |
| `ApproveCallPlan` | `ApproveCallPlanRequest` | `CallPlan` |
| `RejectCallPlan` | `RejectCallPlanRequest` | `CallPlan` |
| `GetCallWorkflowSettings` | `GetCallWorkflowSettingsRequest` | `CallWorkflowSettings` |
| `SaveCallWorkflowSettings` | `CallWorkflowSettings` | `CallWorkflowSettings` |
| `GetCallPause` | `GetCallPauseRequest` | `CallPauseState` |
| `SetCallPause` | `SetCallPauseRequest` | `CallPauseState` |

### Attachments

Source contract: `pulse/v1/attachments.proto`

#### `pulse.v1.AuditAttachmentService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetAttachmentLimits` | `GetAttachmentLimitsRequest` | `AttachmentLimits` |
| `BeginAttachmentUpload` | `BeginAttachmentUploadRequest` | `BeginAttachmentUploadResponse` |
| `UploadAttachmentChunk` | `UploadAttachmentChunkRequest` | `UploadAttachmentChunkResponse` |
| `FinishAttachmentUpload` | `FinishAttachmentUploadRequest` | `AuditAttachment` |
| `GetAttachment` | `GetAttachmentRequest` | `AuditAttachment` |
| `ListAttachments` | `ListAttachmentsRequest` | `ListAttachmentsResponse` |
| `DeleteAttachment` | `DeleteAttachmentRequest` | `DeleteAttachmentResponse` |

### Attribution

Source contract: `pulse/v1/attribution.proto`

#### `pulse.v1.AttributionService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetAttribution` | `GetAttributionRequest` | `AttributionReport` |
| `GetAttributionSettings` | `GetAttributionSettingsRequest` | `AttributionSettings` |
| `SaveAttributionSettings` | `AttributionSettings` | `AttributionSettings` |

### Automation

Source contract: `pulse/v1/automation.proto`

#### `pulse.v1.AutomationService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListAutomations` | `ListAutomationsRequest` | `ListAutomationsResponse` |
| `SaveAutomation` | `SaveAutomationRequest` | `Automation` |
| `DeleteAutomation` | `DeleteAutomationRequest` | `google.protobuf.Empty` |
| `SetAutomationArmed` | `SetAutomationArmedRequest` | `Automation` |
| `DryRunAutomation` | `DryRunAutomationRequest` | `AutomationRun` |
| `RunAutomation` | `RunAutomationRequest` | `AutomationRun` |
| `ListAutomationRuns` | `ListAutomationRunsRequest` | `ListAutomationRunsResponse` |
| `ListAutomationSteps` | `ListAutomationStepsRequest` | `ListAutomationStepsResponse` |
| `ListAutomationProposals` | `ListAutomationProposalsRequest` | `ListAutomationProposalsResponse` |
| `DecideAutomationProposal` | `DecideAutomationProposalRequest` | `DecideAutomationProposalResponse` |
| `ListAutomationTasks` | `ListAutomationTasksRequest` | `ListAutomationTasksResponse` |
| `CompleteAutomationTask` | `CompleteAutomationTaskRequest` | `AutomationTask` |
| `GetTargetAutomation` | `GetTargetAutomationRequest` | `Automation` |
| `GetReengagement` | `google.protobuf.Empty` | `Reengagement` |
| `SaveReengagement` | `SaveReengagementRequest` | `Reengagement` |
| `GetMessagingConsent` | `google.protobuf.Empty` | `MessagingConsentState` |
| `SetMessagingConsent` | `SetMessagingConsentRequest` | `MessagingConsentState` |
| `ListMessageApprovals` | `google.protobuf.Empty` | `ListMessageApprovalsResponse` |
| `DecideMessageApproval` | `DecideMessageApprovalRequest` | `MessageApproval` |

### Autopilot

Source contract: `pulse/v1/autopilot.proto`

#### `pulse.v1.AutopilotService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListAutopilotAccounts` | `ListAutopilotAccountsRequest` | `ListAutopilotAccountsResponse` |
| `SetAutopilot` | `SetAutopilotRequest` | `AutopilotAccount` |
| `ListEngagement` | `ListEngagementRequest` | `ListEngagementResponse` |
| `DecideEngagementReply` | `DecideEngagementReplyRequest` | `EngagementItem` |
| `GetWeeklySummary` | `GetWeeklySummaryRequest` | `WeeklySummary` |
| `EmailWeeklySummary` | `EmailWeeklySummaryRequest` | `EmailWeeklySummaryResponse` |

#### `pulse.v1.AgencyService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListClients` | `ListClientsRequest` | `ListClientsResponse` |
| `CreateClient` | `CreateClientRequest` | `AgencyClient` |
| `ListClientMembers` | `ListClientMembersRequest` | `ListClientMembersResponse` |
| `SetClientMember` | `SetClientMemberRequest` | `ClientMember` |
| `RemoveClientMember` | `RemoveClientMemberRequest` | `ListClientMembersResponse` |

### Brand Palette

Source contract: `pulse/v1/brand_palette.proto`

#### `pulse.v1.BrandPaletteService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetBrandPalette` | `GetBrandPaletteRequest` | `BrandPalette` |
| `SetBrandPalette` | `SetBrandPaletteRequest` | `BrandPalette` |

### Brand Signals

Source contract: `pulse/v1/brand_signals.proto`

#### `pulse.v1.BrandSignalsService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetBrandSignals` | `GetBrandSignalsRequest` | `BrandSignals` |
| `ReadBrandSignals` | `ReadBrandSignalsRequest` | `BrandSignals` |
| `ProposeBrandCampaign` | `ProposeBrandCampaignRequest` | `ProposeBrandCampaignResponse` |

### Conscience

Source contract: `pulse/v1/conscience.proto`

#### `pulse.v1.ConscienceService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListRules` | `google.protobuf.Empty` | `ListConscienceRulesResponse` |
| `AddRule` | `ConscienceRule` | `ConscienceRule` |
| `UpdateRule` | `ConscienceRule` | `ConscienceRule` |
| `RemoveRule` | `RemoveConscienceRuleRequest` | `google.protobuf.Empty` |
| `ListVerdicts` | `ListConscienceVerdictsRequest` | `ListConscienceVerdictsResponse` |
| `ListPersonas` | `google.protobuf.Empty` | `ListConsciencePersonasResponse` |
| `CreatePersona` | `ConsciencePersona` | `ConsciencePersona` |
| `UpdatePersona` | `ConsciencePersona` | `ConsciencePersona` |
| `DeletePersona` | `DeleteConsciencePersonaRequest` | `google.protobuf.Empty` |
| `RollbackPersona` | `RollbackPersonaRequest` | `PersonaChangeResult` |
| `ListPersonaChanges` | `google.protobuf.Empty` | `ListPersonaChangesResponse` |
| `DecidePersonaChange` | `DecidePersonaChangeRequest` | `DecidePersonaChangeResponse` |

### Conscience Trace

Source contract: `pulse/v1/conscience_trace.proto`

#### `pulse.v1.ConscienceTraceService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetActionTrace` | `GetActionTraceRequest` | `ActionTrace` |
| `ListActionTraces` | `ListActionTracesRequest` | `ListActionTracesResponse` |
| `ListNotSent` | `ListNotSentRequest` | `ListNotSentResponse` |
| `RecordTraceFeedback` | `RecordTraceFeedbackRequest` | `RecordTraceFeedbackResponse` |
| `RememberFromAction` | `ActionMemoryRequest` | `ActionMemoryResponse` |
| `ForgetFromAction` | `ActionMemoryRequest` | `ActionMemoryResponse` |

### Content Plan

Source contract: `pulse/v1/content_plan.proto`

#### `pulse.v1.ContentPlanService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ProposeContentPlan` | `ProposeContentPlanRequest` | `ContentPlan` |
| `GetContentPlan` | `GetContentPlanRequest` | `ContentPlan` |

### Content Report

Source contract: `pulse/v1/content_report.proto`

#### `pulse.v1.ContentReportService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ReportContent` | `ReportContentRequest` | `ReportContentResponse` |
| `ListContentReports` | `ListContentReportsRequest` | `ListContentReportsResponse` |
| `MarkContentReportSeen` | `MarkContentReportSeenRequest` | `ContentReport` |

### Content Scenarios

Source contract: `pulse/v1/content_scenarios.proto`

#### `pulse.v1.ContentResearchService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListContentScenarios` | `ListContentScenariosRequest` | `ListContentScenariosResponse` |
| `GetResearchTuning` | `GetResearchTuningRequest` | `ResearchTuning` |
| `SaveResearchTuning` | `SaveResearchTuningRequest` | `ResearchTuning` |
| `RetuneContentScenarios` | `RetuneContentScenariosRequest` | `RetuneContentScenariosResponse` |

### Erasure

Source contract: `pulse/v1/erasure.proto`

#### `pulse.v1.ErasureService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListPendingErasures` | `ListPendingErasuresRequest` | `ListPendingErasuresResponse` |
| `ConfirmPendingErasures` | `ConfirmPendingErasuresRequest` | `ConfirmPendingErasuresResponse` |

### Export

Source contract: `pulse/v1/export.proto`

#### `pulse.v1.DataExportService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `RequestDataExport` | `RequestDataExportRequest` | `RequestDataExportResponse` |
| `GetDataExportStatus` | `GetDataExportStatusRequest` | `GetDataExportStatusResponse` |
| `DownloadDataExport` | `DownloadDataExportRequest` | `DownloadDataExportResponse` |
| `DeleteDataExport` | `DeleteDataExportRequest` | `DeleteDataExportResponse` |

### First Response

Source contract: `pulse/v1/first_response.proto`

#### `pulse.v1.FirstResponseService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetFirstResponse` | `GetFirstResponseRequest` | `FirstResponseState` |
| `SaveFirstResponse` | `SaveFirstResponseRequest` | `FirstResponseState` |
| `DecideFirstResponse` | `DecideFirstResponseRequest` | `FirstResponseDraft` |

### Gbp

Source contract: `pulse/v1/gbp.proto`

#### `pulse.v1.GoogleBusinessService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `StartGBPConnect` | `StartGBPConnectRequest` | `StartGBPConnectResponse` |
| `GetGBP` | `GetGBPRequest` | `GBPStatus` |
| `SetGBPLocations` | `SetGBPLocationsRequest` | `GBPStatus` |
| `SyncGBP` | `SyncGBPRequest` | `GBPStatus` |
| `ListGBPReviews` | `ListGBPReviewsRequest` | `GBPReviews` |
| `ApproveGBPReply` | `ApproveGBPReplyRequest` | `GBPReview` |
| `DismissGBPReply` | `DismissGBPReplyRequest` | `GBPReview` |
| `CreateGBPPost` | `CreateGBPPostRequest` | `CreateGBPPostResponse` |
| `ProposeReviewRequest` | `ProposeReviewRequestRequest` | `ProposeReviewRequestResponse` |

### Growth Plan

Source contract: `pulse/v1/growth_plan.proto`

#### `pulse.v1.GrowthPlanService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetGrowthPlan` | `GetGrowthPlanRequest` | `GrowthPlan` |
| `MakeGrowthPlan` | `MakeGrowthPlanRequest` | `GrowthPlan` |
| `UpdateGrowthAction` | `UpdateGrowthActionRequest` | `GrowthPlan` |
| `ReasonGrowthValues` | `ReasonGrowthValuesRequest` | `GrowthPlan` |
| `SetGrowthOverride` | `SetGrowthOverrideRequest` | `GrowthPlan` |
| `SaveGrowthReview` | `SaveGrowthReviewRequest` | `GrowthPlan` |

#### `pulse.v1.InboundService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListInbound` | `ListInboundRequest` | `InboundBoard` |
| `SetInboundStatus` | `SetInboundStatusRequest` | `InboundLead` |

### Image

Source contract: `pulse/v1/image.proto`

#### `pulse.v1.ImageService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetImageStatus` | `GetImageStatusRequest` | `ImageStatus` |
| `SetImageSettings` | `SetImageSettingsRequest` | `ImageStatus` |
| `GenerateImage` | `GenerateImageRequest` | `ImageJob` |
| `GetImageJob` | `GetImageJobRequest` | `ImageJob` |
| `ListGeneratedImages` | `ListGeneratedImagesRequest` | `ListGeneratedImagesResponse` |
| `ApproveGeneratedImage` | `ApproveGeneratedImageRequest` | `GeneratedImage` |
| `DiscardGeneratedImage` | `DiscardGeneratedImageRequest` | `DiscardGeneratedImageResponse` |

### Lipsync

Source contract: `pulse/v1/lipsync.proto`

#### `pulse.v1.LipSyncVideoService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `CreateLipSyncVideo` | `CreateLipSyncVideoRequest` | `LipSyncVideo` |
| `GetLipSyncVideo` | `GetLipSyncVideoRequest` | `LipSyncVideo` |
| `CancelLipSyncVideo` | `CancelLipSyncVideoRequest` | `LipSyncVideo` |
| `ListLipSyncVideos` | `ListLipSyncVideosRequest` | `ListLipSyncVideosResponse` |

### Market Memory

Source contract: `pulse/v1/market_memory.proto`

#### `pulse.v1.MarketMemoryService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListKnowledge` | `ListKnowledgeRequest` | `ListKnowledgeResponse` |
| `GetLearningStatus` | `GetLearningStatusRequest` | `LearningStatus` |
| `SetLearning` | `SetLearningRequest` | `LearningStatus` |
| `SetDrafting` | `SetDraftingRequest` | `LearningStatus` |
| `ForgetKnowledge` | `ForgetKnowledgeRequest` | `KnowledgeEntry` |
| `EditKnowledge` | `EditKnowledgeRequest` | `KnowledgeEntry` |
| `EraseKnowledge` | `EraseKnowledgeRequest` | `EraseKnowledgeResponse` |
| `GetKnowledgeNote` | `GetKnowledgeNoteRequest` | `KnowledgeNote` |
| `ExportKnowledge` | `ExportKnowledgeRequest` | `ExportKnowledgeResponse` |
| `ImportKnowledge` | `ImportKnowledgeRequest` | `ImportKnowledgeResponse` |

### Opportunities

Source contract: `pulse/v1/opportunities.proto`

#### `pulse.v1.OpportunityService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListOpportunities` | `ListOpportunitiesRequest` | `ListOpportunitiesResponse` |
| `FindOpportunities` | `FindOpportunitiesRequest` | `ListOpportunitiesResponse` |
| `MoveOpportunity` | `MoveOpportunityRequest` | `Opportunity` |
| `DismissOpportunity` | `DismissOpportunityRequest` | `Opportunity` |
| `DraftOpportunityResponse` | `DraftOpportunityResponseRequest` | `Opportunity` |
| `GetOpportunityPreferences` | `GetOpportunityPreferencesRequest` | `OpportunityPreferences` |
| `SaveOpportunityPreferences` | `OpportunityPreferences` | `OpportunityPreferences` |
| `ListFreelance` | `ListFreelanceRequest` | `FreelanceBoard` |
| `SaveFreelanceLead` | `SaveFreelanceLeadRequest` | `SaveFreelanceLeadResponse` |

### Outreach

Source contract: `pulse/v1/outreach.proto`

#### `pulse.v1.OutreachService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetOutreach` | `GetOutreachRequest` | `OutreachBoard` |
| `StartSequence` | `StartSequenceRequest` | `OutreachSequence` |
| `SetSequenceState` | `SetSequenceStateRequest` | `OutreachSequence` |
| `ApproveStep` | `ApproveStepRequest` | `OutreachSequence` |
| `CompleteStep` | `CompleteStepRequest` | `OutreachSequence` |
| `SaveOutreachSettings` | `OutreachSettings` | `OutreachSettings` |
| `Suppress` | `SuppressRequest` | `OutreachBoard` |
| `ListMeetings` | `ListMeetingsRequest` | `ListMeetingsResponse` |
| `ConfirmMeeting` | `ConfirmMeetingRequest` | `OutreachMeeting` |

### Owner Reach

Source contract: `pulse/v1/owner_reach.proto`

#### `pulse.v1.OwnerReachService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetOwnerReach` | `GetOwnerReachRequest` | `OwnerReach` |
| `SaveOwnerReach` | `SaveOwnerReachRequest` | `OwnerReach` |
| `ListOwnerQuestions` | `ListOwnerQuestionsRequest` | `ListOwnerQuestionsResponse` |
| `AnswerOwnerQuestion` | `AnswerOwnerQuestionRequest` | `OwnerQuestion` |
| `DismissOwnerQuestion` | `DismissOwnerQuestionRequest` | `OwnerQuestion` |

### Ownvoice

Source contract: `pulse/v1/ownvoice.proto`

#### `pulse.v1.OwnVoiceService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetOwnVoiceStatus` | `GetOwnVoiceStatusRequest` | `OwnVoiceStatus` |
| `SetOwnVoice` | `SetOwnVoiceRequest` | `OwnVoiceStatus` |
| `MakeOwnVoiceover` | `MakeOwnVoiceoverRequest` | stream `VoiceoverEvent` |

### Piece Audio

Source contract: `pulse/v1/piece_audio.proto`

#### `pulse.v1.PieceAudioService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetPieceAudio` | `GetPieceAudioRequest` | `PieceAudio` |

### Presenter

Source contract: `pulse/v1/presenter.proto`

#### `pulse.v1.PresenterVideoService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `CreatePresenterVideo` | `CreatePresenterVideoRequest` | `PresenterVideo` |
| `GetPresenterVideo` | `GetPresenterVideoRequest` | `PresenterVideo` |
| `ListPresenterVideos` | `ListPresenterVideosRequest` | `ListPresenterVideosResponse` |
| `DeletePresenterVideo` | `DeletePresenterVideoRequest` | `DeletePresenterVideoResponse` |

### Pulse

Source contract: `pulse/v1/pulse.proto`

#### `pulse.v1.DiagnosticService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `CreateDiagnostic` | `CreateDiagnosticRequest` | `Diagnostic` |
| `GetDiagnostic` | `GetDiagnosticRequest` | `Diagnostic` |
| `ListDiagnostics` | `ListDiagnosticsRequest` | `ListDiagnosticsResponse` |
| `GenerateDiagnostic` | `GenerateDiagnosticRequest` | stream `StreamChunk` |
| `ExportDiagnosticPDF` | `ExportDiagnosticPDFRequest` | `ExportDiagnosticPDFResponse` |
| `ApplyAuditActions` | `ApplyAuditActionsRequest` | `ApplyAuditActionsResponse` |

#### `pulse.v1.RadarService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `StartResearch` | `StartResearchRequest` | stream `StreamChunk` |
| `ListRadarResults` | `ListRadarResultsRequest` | `ListRadarResultsResponse` |
| `SuggestProfiles` | `SuggestProfilesRequest` | `SuggestProfilesResponse` |
| `UseRadarFeedback` | `UseRadarFeedbackRequest` | `google.protobuf.Empty` |
| `GetTrendingPosts` | `GetTrendingPostsRequest` | `GetTrendingPostsResponse` |
| `SubmitPostFeedback` | `SubmitPostFeedbackRequest` | `google.protobuf.Empty` |
| `DiscoverCompetitorChannels` | `DiscoverCompetitorChannelsRequest` | `DiscoverCompetitorChannelsResponse` |
| `DiscoverGuestOpportunities` | `DiscoverGuestOpportunitiesRequest` | `DiscoverGuestOpportunitiesResponse` |
| `DraftPartnershipOutreach` | `DraftPartnershipOutreachRequest` | stream `StreamChunk` |
| `ListPartnershipOutreach` | `ListPartnershipOutreachRequest` | `ListPartnershipOutreachResponse` |
| `ListDiscoveredChannels` | `ListDiscoveredChannelsRequest` | `ListDiscoveredChannelsResponse` |
| `ListTrendingPosts` | `ListTrendingPostsRequest` | `ListTrendingPostsResponse` |

#### `pulse.v1.AvatarService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `CreateAvatar` | `CreateAvatarRequest` | `Avatar` |
| `ListAvatars` | `ListAvatarsRequest` | `ListAvatarsResponse` |

#### `pulse.v1.ContentService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GenerateContent` | `GenerateContentRequest` | stream `StreamChunk` |
| `ListContent` | `ListContentRequest` | `ListContentResponse` |
| `UpdateContent` | `UpdateContentRequest` | `Content` |
| `SaveGeneratedContent` | `SaveGeneratedContentRequest` | `Content` |
| `ApproveContent` | `ApproveContentRequest` | `Content` |
| `RejectContent` | `RejectContentRequest` | `Content` |
| `ListCreatives` | `ListCreativesRequest` | `ListCreativesResponse` |
| `UpdateCreative` | `UpdateCreativeRequest` | `Creative` |
| `DeleteCreative` | `DeleteCreativeRequest` | `google.protobuf.Empty` |
| `GenerateCreative` | `GenerateCreativeRequest` | stream `StreamChunk` |
| `AttachContentMedia` | `AttachContentMediaRequest` | `AttachContentMediaResponse` |
| `DownloadContent` | `DownloadContentRequest` | `DownloadContentResponse` |
| `GetPublishOutcome` | `GetPublishOutcomeRequest` | `PublishOutcome` |
| `UpdateInstagramMentions` | `UpdateInstagramMentionsRequest` | `UpdateInstagramMentionsResponse` |

#### `pulse.v1.StudioService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GenerateWhitepaper` | `GenerateWhitepaperRequest` | stream `StreamChunk` |
| `GeneratePodcast` | `GeneratePodcastRequest` | stream `StreamChunk` |
| `GenerateShorts` | `GenerateShortsRequest` | stream `StreamChunk` |
| `GeneratePresentation` | `GeneratePresentationRequest` | stream `StreamChunk` |
| `GenerateInfographic` | `GenerateInfographicRequest` | stream `StreamChunk` |
| `GenerateReport` | `GenerateReportRequest` | stream `StreamChunk` |

#### `pulse.v1.CampaignService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `CreateCampaign` | `CreateCampaignRequest` | `Campaign` |
| `GetCampaign` | `GetCampaignRequest` | `Campaign` |
| `ListCampaigns` | `ListCampaignsRequest` | `ListCampaignsResponse` |
| `UpdateCampaign` | `UpdateCampaignRequest` | `Campaign` |
| `DeleteCampaign` | `DeleteCampaignRequest` | `google.protobuf.Empty` |
| `ArchiveCampaign` | `ArchiveCampaignRequest` | `Campaign` |
| `ListCampaignPlans` | `ListCampaignPlansRequest` | `ListCampaignPlansResponse` |
| `GetCampaignPlan` | `GetCampaignPlanRequest` | `CampaignPlan` |
| `AcceptCampaignProposal` | `AcceptCampaignProposalRequest` | `CampaignPlan` |
| `DismissCampaignProposal` | `DismissCampaignProposalRequest` | `CampaignPlan` |
| `DraftCampaignProposal` | `DraftCampaignProposalRequest` | `CampaignPlan` |
| `SetCampaignStatus` | `SetCampaignStatusRequest` | `Campaign` |

#### `pulse.v1.MetricsService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetMetricsSummary` | `GetMetricsSummaryRequest` | `MetricsSummary` |
| `GetDailyEvolution` | `GetDailyEvolutionRequest` | `DailyEvolutionResponse` |
| `GetChannelDistribution` | `GetChannelDistributionRequest` | `ChannelDistributionResponse` |
| `GetAgentReading` | `GetAgentReadingRequest` | `AgentReadingResponse` |
| `GetWorkLedger` | `GetWorkLedgerRequest` | `WorkLedger` |

#### `pulse.v1.IntegrationService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListIntegrations` | `ListIntegrationsRequest` | `ListIntegrationsResponse` |
| `ConfigureIntegration` | `ConfigureIntegrationRequest` | `Integration` |
| `TestConnection` | `TestConnectionRequest` | `TestConnectionResponse` |
| `DisconnectIntegration` | `DisconnectIntegrationRequest` | `google.protobuf.Empty` |
| `StartMailboxConnect` | `StartMailboxConnectRequest` | `StartMailboxConnectResponse` |
| `ListLinkedInOrganizations` | `ListLinkedInOrganizationsRequest` | `ListLinkedInOrganizationsResponse` |
| `SetLinkedInAuthor` | `SetLinkedInAuthorRequest` | `Integration` |
| `StartSocialConnect` | `StartSocialConnectRequest` | `StartSocialConnectResponse` |
| `ListSocialConnections` | `ListSocialConnectionsRequest` | `ListSocialConnectionsResponse` |
| `DisconnectSocial` | `DisconnectSocialRequest` | `DisconnectSocialResponse` |

#### `pulse.v1.LeadService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `SyncLeads` | `SyncLeadsRequest` | `SyncLeadsResponse` |
| `ListLeads` | `ListLeadsRequest` | `ListLeadsResponse` |
| `CreateLead` | `CreateLeadRequest` | `Lead` |
| `UpdateLeadStage` | `UpdateLeadStageRequest` | `Lead` |
| `GenerateOutreach` | `GenerateOutreachRequest` | stream `StreamChunk` |
| `ListOutreach` | `ListOutreachRequest` | `ListOutreachResponse` |
| `ScrapeLeads` | `ScrapeLeadsRequest` | stream `StreamChunk` |
| `SetLeadDeal` | `SetLeadDealRequest` | `Lead` |
| `GetLeadRevenue` | `GetLeadRevenueRequest` | `LeadRevenue` |
| `GetWebsiteForm` | `GetWebsiteFormRequest` | `WebsiteForm` |
| `RotateWebsiteForm` | `RotateWebsiteFormRequest` | `WebsiteFormSecret` |
| `SetWebsiteFormOrigins` | `SetWebsiteFormOriginsRequest` | `WebsiteForm` |
| `DisableWebsiteForm` | `DisableWebsiteFormRequest` | `WebsiteForm` |
| `GetEmailSendReadiness` | `GetEmailSendReadinessRequest` | `EmailSendReadiness` |
| `SendOutreachEmail` | `SendOutreachEmailRequest` | `SendOutreachEmailResponse` |
| `CheckReplies` | `CheckRepliesRequest` | `CheckRepliesResponse` |
| `SkipLeadStep` | `SkipLeadStepRequest` | `Lead` |
| `GetLeadSearchDefaults` | `GetLeadSearchDefaultsRequest` | `LeadSearchDefaults` |
| `ListOutreachSends` | `ListOutreachSendsRequest` | `ListOutreachSendsResponse` |

#### `pulse.v1.AnalyticsService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `SyncGaData` | `SyncGaDataRequest` | `SyncGaDataResponse` |
| `GetTrends` | `GetTrendsRequest` | `GetTrendsResponse` |
| `GetForecast` | `GetForecastRequest` | `GetForecastResponse` |

#### `pulse.v1.ModelService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `Complete` | `CompleteRequest` | stream `StreamChunk` |
| `GetModelStatus` | `google.protobuf.Empty` | `ModelStatus` |
| `SynthesizeSpeech` | `SynthesizeSpeechRequest` | `SynthesizeSpeechResponse` |
| `ConfirmAssistantAction` | `ConfirmAssistantActionRequest` | stream `AssistantActionEvent` |

#### `pulse.v1.IdentityService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `Login` | `LoginRequest` | `LoginResponse` |
| `Logout` | `google.protobuf.Empty` | `google.protobuf.Empty` |
| `GetCurrentUser` | `google.protobuf.Empty` | `User` |
| `DeleteAccount` | `DeleteAccountRequest` | `DeleteAccountResponse` |

#### `pulse.v1.ConfigService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetConfig` | `GetConfigRequest` | `AppConfig` |
| `UpdateConfig` | `UpdateConfigRequest` | `AppConfig` |

#### `pulse.v1.CourseService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GenerateCourse` | `GenerateCourseRequest` | `Course` |
| `ListCourses` | `google.protobuf.Empty` | `ListCoursesResponse` |

#### `pulse.v1.InfluencerService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListInfluencers` | `google.protobuf.Empty` | `ListInfluencersResponse` |
| `SaveInfluencer` | `SaveInfluencerRequest` | `Influencer` |
| `UpdateInfluencer` | `UpdateInfluencerRequest` | `Influencer` |
| `RemoveInfluencer` | `RemoveInfluencerRequest` | `google.protobuf.Empty` |

#### `pulse.v1.PublishingService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `SchedulePost` | `SchedulePostRequest` | `ScheduledPost` |
| `ListScheduledPosts` | `google.protobuf.Empty` | `ListScheduledPostsResponse` |
| `ListChannelReadiness` | `google.protobuf.Empty` | `ListChannelReadinessResponse` |
| `RemoveScheduledPost` | `RemoveScheduledPostRequest` | `google.protobuf.Empty` |
| `ReschedulePost` | `ReschedulePostRequest` | `ScheduledPost` |

#### `pulse.v1.InsightsService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `AnalyzeContentGaps` | `AnalyzeContentGapsRequest` | `ContentGapsResponse` |
| `GenerateContentStrategy` | `GenerateContentStrategyRequest` | `ContentStrategyResponse` |
| `GenerateStrategyRoadmap` | `GenerateStrategyRoadmapRequest` | `StrategyRoadmapResponse` |
| `GetAuditContentGaps` | `GetAuditContentGapsRequest` | `AuditContentGaps` |
| `ListOwnInsights` | `ListOwnInsightsRequest` | `ListOwnInsightsResponse` |

#### `pulse.v1.SelfHealService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetStatus` | `google.protobuf.Empty` | `SelfHealStatus` |

#### `pulse.v1.AuditPipelineService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `RunAudit` | `RunAuditRequest` | stream `AuditProgress` |
| `GetAuditRun` | `GetAuditRunRequest` | `AuditRun` |
| `ListAuditRuns` | `ListAuditRunsRequest` | `ListAuditRunsResponse` |
| `GetAuditAiVisibility` | `GetAuditAiVisibilityRequest` | `AuditAiVisibility` |
| `GetAuditFindings` | `GetAuditFindingsRequest` | `AuditFindings` |
| `DeleteAuditRuns` | `DeleteAuditRunsRequest` | `DeleteAuditRunsResponse` |
| `GetAuditAudience` | `GetAuditAudienceRequest` | `AuditAudience` |

#### `pulse.v1.EpicService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListEpics` | `ListEpicsRequest` | `ListEpicsResponse` |
| `DraftEpics` | `DraftEpicsRequest` | `ListEpicsResponse` |
| `UpdateEpic` | `UpdateEpicRequest` | `Epic` |
| `SetDoneCriterion` | `SetDoneCriterionRequest` | `Epic` |
| `ApproveMilestone` | `ApproveMilestoneRequest` | `Epic` |
| `ListApprovers` | `ListApproversRequest` | `ListApproversResponse` |

### Search Console

Source contract: `pulse/v1/search_console.proto`

#### `pulse.v1.SearchConsoleService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `StartSearchConsoleConnect` | `StartSearchConsoleConnectRequest` | `StartSearchConsoleConnectResponse` |
| `GetSearchConsole` | `GetSearchConsoleRequest` | `SearchConsoleStatus` |
| `SetSearchConsoleProperty` | `SetSearchConsolePropertyRequest` | `SearchConsoleStatus` |
| `SyncSearchConsole` | `SyncSearchConsoleRequest` | `SearchConsoleStatus` |
| `GetSearchVisibility` | `GetSearchVisibilityRequest` | `SearchVisibility` |

### Short Video

Source contract: `pulse/v1/short_video.proto`

#### `pulse.v1.ShortVideoService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `MakeShortVideo` | `MakeShortVideoRequest` | `ShortVideo` |
| `GetShortVideo` | `GetShortVideoRequest` | `ShortVideo` |
| `ListShortVideos` | `ListShortVideosRequest` | `ListShortVideosResponse` |
| `DiscardShortVideo` | `DiscardShortVideoRequest` | `ShortVideo` |
| `RegenerateShortVideo` | `RegenerateShortVideoRequest` | `ShortVideo` |

### Site Chat

Source contract: `pulse/v1/site_chat.proto`

#### `pulse.v1.SiteChatService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetSiteChat` | `GetSiteChatRequest` | `SiteChatSettings` |
| `UpdateSiteChat` | `UpdateSiteChatRequest` | `SiteChatSettings` |
| `RotateSiteChatKey` | `RotateSiteChatKeyRequest` | `SiteChatSettings` |
| `RevokeSiteChatKey` | `RevokeSiteChatKeyRequest` | `SiteChatSettings` |
| `ListSiteChatHandoffs` | `ListSiteChatHandoffsRequest` | `ListSiteChatHandoffsResponse` |
| `ResolveSiteChatHandoff` | `ResolveSiteChatHandoffRequest` | `SiteChatHandoff` |

### Site Preview

Source contract: `pulse/v1/site_preview.proto`

#### `pulse.v1.SitePreviewService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `PreviewSite` | `PreviewSiteRequest` | `SitePreview` |

### Site Repo

Source contract: `pulse/v1/site_repo.proto`

#### `pulse.v1.SiteRepoService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetSiteRepo` | `GetSiteRepoRequest` | `SiteRepo` |
| `ConnectSiteRepo` | `ConnectSiteRepoRequest` | `SiteRepo` |
| `CheckSiteRepo` | `CheckSiteRepoRequest` | `SiteRepo` |
| `DisconnectSiteRepo` | `DisconnectSiteRepoRequest` | `google.protobuf.Empty` |
| `ProposeSiteFix` | `ProposeSiteFixRequest` | `SiteProposal` |
| `ListSiteProposals` | `ListSiteProposalsRequest` | `ListSiteProposalsResponse` |
| `RefreshSiteProposals` | `ListSiteProposalsRequest` | `ListSiteProposalsResponse` |

### Skills

Source contract: `pulse/v1/skills.proto`

#### `pulse.v1.SkillService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListSkills` | `ListSkillsRequest` | `ListSkillsResponse` |
| `RunSkill` | `RunSkillRequest` | `RunSkillResponse` |

### Studio Formats

Source contract: `pulse/v1/studio_formats.proto`

#### `pulse.v1.StudioFormatService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListStudioFormats` | `ListStudioFormatsRequest` | `ListStudioFormatsResponse` |

### Twin

Source contract: `pulse/v1/twin.proto`

#### `pulse.v1.DigitalTwinService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListTwins` | `ListTwinsRequest` | `ListTwinsResponse` |
| `GetTwin` | `GetTwinRequest` | `Twin` |
| `CreateTwin` | `CreateTwinRequest` | `Twin` |
| `DeleteTwin` | `DeleteTwinRequest` | `DeleteTwinResponse` |
| `ListVoices` | `ListVoicesRequest` | `ListVoicesResponse` |
| `AddVoiceSample` | `stream AddVoiceSampleRequest` | `Voice` |
| `AddAppearance` | `stream AddAppearanceRequest` | `Appearance` |
| `UpdateTwin` | `UpdateTwinRequest` | `Twin` |
| `ListAppearances` | `ListAppearancesRequest` | `ListAppearancesResponse` |
| `RemoveAppearance` | `RemoveAppearanceRequest` | `RemoveAppearanceResponse` |
| `PreviewSpeech` | `PreviewSpeechRequest` | `PreviewSpeechResponse` |
| `SetTwinConsentRevoked` | `SetTwinConsentRevokedRequest` | `Twin` |
| `GetPersonaGreeting` | `GetPersonaGreetingRequest` | `PersonaGreeting` |

### Unified Inbox

Source contract: `pulse/v1/unified_inbox.proto`

#### `pulse.v1.UnifiedInboxService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetUnifiedInbox` | `GetUnifiedInboxRequest` | `UnifiedInbox` |

### Vendor Pitch

Source contract: `pulse/v1/vendor_pitch.proto`

#### `pulse.v1.VendorPitchService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetVendorPitch` | `GetVendorPitchRequest` | `VendorPitchState` |
| `SaveVendorPitch` | `SaveVendorPitchRequest` | `VendorPitchState` |
| `ListPartnerPitches` | `ListPartnerPitchesRequest` | `ListPartnerPitchesResponse` |
| `DecidePartnerPitch` | `DecidePartnerPitchRequest` | `PartnerPitch` |
| `GetVendorInsights` | `GetVendorInsightsRequest` | `VendorInsights` |
| `ReviewVendorDigest` | `ReviewVendorDigestRequest` | `VendorInsights` |
| `SaveInboxReading` | `SaveInboxReadingRequest` | `VendorPitchState` |

### Voiceover

Source contract: `pulse/v1/voiceover.proto`

#### `pulse.v1.VoiceoverService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `MakeVoiceover` | `MakeVoiceoverRequest` | stream `VoiceoverEvent` |
| `GetVoiceoverJob` | `GetVoiceoverJobRequest` | `VoiceoverJob` |
| `ListVoiceoverJobs` | `ListVoiceoverJobsRequest` | `ListVoiceoverJobsResponse` |
| `StopVoiceoverJob` | `StopVoiceoverJobRequest` | `VoiceoverJob` |
| `RetryVoiceoverJob` | `RetryVoiceoverJobRequest` | `VoiceoverJob` |
| `ListVoiceovers` | `ListVoiceoversRequest` | `ListVoiceoversResponse` |
| `DeleteVoiceover` | `DeleteVoiceoverRequest` | `DeleteVoiceoverResponse` |

### Weekly Loops

Source contract: `pulse/v1/weekly_loops.proto`

#### `pulse.v1.WeeklyLoopsService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetWeeklyLoops` | `GetWeeklyLoopsRequest` | `WeeklyLoops` |
| `SaveWeeklyLoops` | `SaveWeeklyLoopsRequest` | `WeeklyLoops` |
| `ListWeeklyProposals` | `ListWeeklyProposalsRequest` | `ListWeeklyProposalsResponse` |
| `DecideWeeklyProposal` | `DecideWeeklyProposalRequest` | `WeeklyProposal` |
| `SetAdvisor` | `SetAdvisorRequest` | `WeeklyLoops` |
| `SetMeetingDetection` | `SetMeetingDetectionRequest` | `WeeklyLoops` |
| `ListMeetingProposals` | `ListMeetingProposalsRequest` | `ListMeetingProposalsResponse` |
| `DecideMeetingProposal` | `DecideMeetingProposalRequest` | `MeetingProposal` |
| `SetShortsEngine` | `SetShortsEngineRequest` | `WeeklyLoops` |
| `SetRoadmapProposer` | `SetRoadmapProposerRequest` | `WeeklyLoops` |
| `SetRoadmapDrafting` | `SetRoadmapDraftingRequest` | `WeeklyLoops` |
| `SetYouTubeComments` | `SetYouTubeCommentsRequest` | `WeeklyLoops` |

## Package `pulse.crm.v1`

### Appmeta

Source contract: `pulse/crm/v1/appmeta.proto`

#### `pulse.crm.v1.AppMetaService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetStrings` | `GetAppStringsRequest` | `GetAppStringsResponse` |
| `ListAreas` | `ListAppAreasRequest` | `ListAppAreasResponse` |

#### `pulse.crm.v1.PublicAppMetaService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetPublicStrings` | `GetPublicStringsRequest` | `GetPublicStringsResponse` |

### Calendar

Source contract: `pulse/crm/v1/calendar.proto`

#### `pulse.crm.v1.CalendarService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListMonth` | `ListMonthRequest` | `MonthCalendar` |

### Channels

Source contract: `pulse/crm/v1/channels.proto`

#### `pulse.crm.v1.ChannelsService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `CheckDomainHealth` | `CheckDomainHealthRequest` | `DomainStatus` |
| `GetDomainStatus` | `GetDomainStatusRequest` | `DomainStatus` |
| `SaveDomainSettings` | `SaveDomainSettingsRequest` | `DomainStatus` |
| `ListTemplates` | `ListTemplatesRequest` | `ListTemplatesResponse` |
| `SaveTemplate` | `SaveTemplateRequest` | `MessageTemplate` |
| `SubmitTemplate` | `TemplateRef` | `MessageTemplate` |
| `DecideTemplate` | `DecideTemplateRequest` | `MessageTemplate` |
| `ListMessages` | `ListMessagesRequest` | `ListMessagesResponse` |
| `ApproveMessage` | `MessageRef` | `OutboundMessage` |
| `RejectMessage` | `MessageRef` | `OutboundMessage` |

### Consent

Source contract: `pulse/crm/v1/consent.proto`

#### `pulse.crm.v1.ConsentService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `CheckConsent` | `CheckConsentRequest` | `CheckConsentResponse` |
| `RecordConsent` | `RecordConsentRequest` | `ContactConsentRecord` |
| `LiftRestriction` | `LiftRestrictionRequest` | `ContactConsentRecord` |
| `ListConsent` | `ListConsentRequest` | `ListConsentResponse` |
| `RecordInboundReply` | `RecordInboundReplyRequest` | `RecordInboundReplyResponse` |
| `GetConsentSettings` | `GetConsentSettingsRequest` | `ConsentSettings` |
| `SaveConsentSettings` | `ConsentSettings` | `ConsentSettings` |
| `ExportContactConsent` | `ExportContactConsentRequest` | `ExportContactConsentResponse` |
| `EraseContactConsent` | `EraseContactConsentRequest` | `EraseContactConsentResponse` |

#### `pulse.crm.v1.SourceRevenueService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `RecordTouch` | `RecordTouchRequest` | `SourceTouch` |
| `GetContactSources` | `GetContactSourcesRequest` | `ContactSources` |
| `GetSourceRevenue` | `GetSourceRevenueRequest` | `SourceRevenueReport` |
| `GetShopperInterest` | `GetShopperInterestRequest` | `ShopperInterestReport` |

### Crm Timeline

Source contract: `pulse/crm/v1/crm_timeline.proto`

#### `pulse.crm.v1.CRMTimelineService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetContactTimeline` | `GetContactTimelineRequest` | `ContactTimeline` |
| `AddCRMNote` | `AddCRMNoteRequest` | `CRMNote` |
| `DeleteCRMNote` | `DeleteCRMNoteRequest` | `DeleteCRMNoteResponse` |
| `UpdateCRMNote` | `UpdateCRMNoteRequest` | `CRMNote` |
| `ListCRMNoteVersions` | `ListCRMNoteVersionsRequest` | `ListCRMNoteVersionsResponse` |
| `DetectDuplicates` | `DetectDuplicatesRequest` | `DetectDuplicatesResponse` |
| `ListMergeProposals` | `ListMergeProposalsRequest` | `ListMergeProposalsResponse` |
| `DecideMergeProposal` | `DecideMergeProposalRequest` | `MergeProposal` |
| `UndoMerge` | `UndoMergeRequest` | `MergeProposal` |
| `ListMergeAudit` | `ListMergeAuditRequest` | `ListMergeAuditResponse` |
| `ListCompanies` | `ListCompaniesRequest` | `ListCompaniesResponse` |
| `SetContactCompany` | `SetContactCompanyRequest` | `SetContactCompanyResponse` |

### Experiments

Source contract: `pulse/crm/v1/experiments.proto`

#### `pulse.crm.v1.ExperimentService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `CreateExperiment` | `CreateExperimentRequest` | `Experiment` |
| `StartExperiment` | `ExperimentRef` | `Experiment` |
| `UpdateExperiment` | `UpdateExperimentRequest` | `Experiment` |
| `GetExperiment` | `ExperimentRef` | `Experiment` |
| `ListExperiments` | `ListExperimentsRequest` | `ListExperimentsResponse` |
| `AssignVariant` | `AssignVariantRequest` | `Assignment` |
| `RecordExposure` | `RecordExposureRequest` | `Assignment` |
| `RecordOutcome` | `RecordOutcomeRequest` | `RecordOutcomeResponse` |
| `ReportVariantTotals` | `ReportVariantTotalsRequest` | `Experiment` |
| `EvaluateExperiment` | `ExperimentRef` | `ExperimentEvaluation` |
| `ConcludeExperiment` | `ExperimentRef` | `ConcludeExperimentResponse` |
| `StopExperiment` | `StopExperimentRequest` | `Experiment` |
| `ListExperimentProposals` | `ListExperimentProposalsRequest` | `ListExperimentProposalsResponse` |
| `DecideExperimentProposal` | `DecideExperimentProposalRequest` | `ExperimentProposal` |
| `GetExperimentLedger` | `ExperimentRef` | `ExperimentLedger` |

#### `pulse.crm.v1.CreativeLearningService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `RecordCreativeObservation` | `RecordCreativeObservationRequest` | `RecordCreativeObservationResponse` |
| `GetCreativeHints` | `GetCreativeHintsRequest` | `CreativeHints` |

### Geo

Source contract: `pulse/crm/v1/geo.proto`

#### `pulse.crm.v1.GeoReadinessService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListGeoTrend` | `ListGeoTrendRequest` | `GeoTrend` |

### Journeys

Source contract: `pulse/crm/v1/journeys.proto`

#### `pulse.crm.v1.MktJourneyService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListJourneyTemplates` | `ListJourneyTemplatesRequest` | `ListJourneyTemplatesResponse` |
| `GetContactJourneys` | `GetContactJourneysRequest` | `ContactJourneys` |
| `RecordJourneyEvent` | `RecordJourneyEventRequest` | `RecordJourneyEventResponse` |
| `ListPendingJourneySends` | `ListPendingJourneySendsRequest` | `ListPendingJourneySendsResponse` |
| `DecideJourneySend` | `DecideJourneySendRequest` | `JourneyPreparedSend` |
| `EraseContactJourneys` | `EraseContactJourneysRequest` | `EraseContactJourneysResponse` |

### Locale

Source contract: `pulse/crm/v1/locale.proto`

#### `pulse.crm.v1.LocaleService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListLocales` | `ListLocalesRequest` | `ListLocalesResponse` |
| `CheckLocaleOutput` | `CheckLocaleOutputRequest` | `LocaleVerdict` |
| `GenerateLocalized` | `GenerateLocalizedRequest` | `GenerateLocalizedResponse` |

### Mkt Autonomy

Source contract: `pulse/crm/v1/mkt_autonomy.proto`

#### `pulse.crm.v1.AutonomyService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetAutonomySettings` | `GetAutonomySettingsRequest` | `AutonomySettings` |
| `SaveAutonomySettings` | `SaveAutonomySettingsRequest` | `AutonomySettings` |
| `GetKillSwitches` | `GetKillSwitchesRequest` | `KillSwitches` |
| `EngageKillSwitch` | `AutonomyEngageKillSwitchRequest` | `KillSwitches` |
| `ReleaseKillSwitch` | `AutonomyReleaseKillSwitchRequest` | `KillSwitches` |
| `ListAutonomyAudit` | `ListAutonomyAuditRequest` | `ListAutonomyAuditResponse` |
| `CheckCopy` | `CheckCopyRequest` | `CheckCopyResponse` |
| `GetWeeklyOwnerReport` | `GetWeeklyOwnerReportRequest` | `WeeklyOwnerReport` |
| `ListWeeklyOwnerReports` | `ListWeeklyOwnerReportsRequest` | `ListWeeklyOwnerReportsResponse` |
| `DecideWeeklyOwnerReport` | `DecideWeeklyOwnerReportRequest` | `WeeklyOwnerReport` |
| `GetWeeklyRecap` | `GetWeeklyRecapRequest` | `WeeklyRecap` |

### Outbound

Source contract: `pulse/crm/v1/outbound.proto`

#### `pulse.crm.v1.SlackService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `SlackStatus` | `SlackStatusRequest` | `SlackStatusResponse` |
| `ConnectSlack` | `ConnectSlackRequest` | `SlackStatusResponse` |
| `DisconnectSlack` | `DisconnectSlackRequest` | `SlackStatusResponse` |
| `SetSlackNotifications` | `SetSlackNotificationsRequest` | `SlackStatusResponse` |
| `SendSlackNotification` | `SendSlackNotificationRequest` | `SendSlackNotificationResponse` |

#### `pulse.crm.v1.WordPressService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `WordPressStatus` | `WordPressStatusRequest` | `WordPressStatusResponse` |
| `ConnectWordPress` | `ConnectWordPressRequest` | `WordPressStatusResponse` |
| `DisconnectWordPress` | `DisconnectWordPressRequest` | `WordPressStatusResponse` |
| `SetWordPressPublishMode` | `SetWordPressPublishModeRequest` | `WordPressStatusResponse` |
| `QueueWordPressPost` | `QueueWordPressPostRequest` | `WordPressPost` |
| `ApproveWordPressPost` | `ApproveWordPressPostRequest` | `WordPressPost` |
| `ListWordPressPosts` | `ListWordPressPostsRequest` | `ListWordPressPostsResponse` |

### Pipeline

Source contract: `pulse/crm/v1/pipeline.proto`

#### `pulse.crm.v1.PipelineService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetPipeline` | `GetPipelineRequest` | `GetPipelineResponse` |
| `SavePipeline` | `SavePipelineRequest` | `GetPipelineResponse` |
| `ListDeals` | `ListDealsRequest` | `ListDealsResponse` |
| `GetDeal` | `GetDealRequest` | `Deal` |
| `CreateDeal` | `CreateDealRequest` | `Deal` |
| `MoveDeal` | `MoveDealRequest` | `Deal` |
| `RecordTouch` | `RecordDealTouchRequest` | `Deal` |
| `SetDealValue` | `SetDealValueRequest` | `Deal` |
| `UpdateDeal` | `UpdateDealRequest` | `Deal` |
| `ListDealOwners` | `ListDealOwnersRequest` | `ListDealOwnersResponse` |
| `CreateTask` | `CreateDealTaskRequest` | `DealTask` |
| `ListTasks` | `ListDealTasksRequest` | `ListDealTasksResponse` |
| `UpdateTask` | `UpdateDealTaskRequest` | `DealTask` |
| `ListReminders` | `ListDealRemindersRequest` | `ListDealRemindersResponse` |
| `GetTouchList` | `GetTouchListRequest` | `TouchList` |
| `StartTrial` | `StartTrialRequest` | `Trial` |
| `ListTrials` | `ListTrialsRequest` | `ListTrialsResponse` |
| `UpdateTrial` | `UpdateTrialRequest` | `Trial` |
| `ExportContact` | `ExportPipelineContactRequest` | `ExportPipelineContactResponse` |
| `EraseContact` | `ErasePipelineContactRequest` | `ErasePipelineContactResponse` |

### Presence

Source contract: `pulse/crm/v1/presence.proto`

#### `pulse.crm.v1.PresenceService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `SaveLandingForm` | `SaveLandingFormRequest` | `LandingForm` |
| `ListLandingForms` | `ListLandingFormsRequest` | `ListLandingFormsResponse` |
| `DeleteLandingForm` | `DeleteLandingFormRequest` | `google.protobuf.Empty` |
| `ProposeLandingPage` | `ProposeLandingPageRequest` | `LandingPageProposal` |
| `ListFormCaptures` | `ListFormCapturesRequest` | `ListFormCapturesResponse` |
| `GetReputation` | `GetReputationRequest` | `ReputationReport` |
| `ProposeReviewAsk` | `ProposeReviewAskRequest` | `ReviewAsk` |
| `ListReviewAsks` | `ListReviewAsksRequest` | `ListReviewAsksResponse` |
| `DecideReviewAsk` | `DecideReviewAskRequest` | `ReviewAsk` |
| `AddWatch` | `AddWatchRequest` | `WatchedPage` |
| `ListWatches` | `ListWatchesRequest` | `ListWatchesResponse` |
| `RemoveWatch` | `RemoveWatchRequest` | `google.protobuf.Empty` |
| `CheckWatches` | `CheckWatchesRequest` | `WhatChanged` |
| `GetWhatChanged` | `GetWhatChangedRequest` | `WhatChanged` |
| `GetRankingMovement` | `GetRankingMovementRequest` | `RankingMovement` |
| `GetContentGaps` | `GetContentGapsRequest` | `ContentGaps` |
| `RunAnswerProbes` | `RunAnswerProbesRequest` | `AnswerVisibility` |
| `GetAnswerVisibility` | `GetAnswerVisibilityRequest` | `AnswerVisibility` |

### Reasoning

Source contract: `pulse/crm/v1/reasoning.proto`

#### `pulse.crm.v1.ReasoningTraceService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ListGateVerdicts` | `ListGateVerdictsRequest` | `ListGateVerdictsResponse` |
| `ListAgentRuns` | `ListAgentRunsRequest` | `ListAgentRunsResponse` |
| `ListActionPages` | `ListActionPagesRequest` | `ListActionPagesResponse` |

### Shopify

Source contract: `pulse/crm/v1/shopify.proto`

#### `pulse.crm.v1.ShopifyService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ShopifyStatus` | `ShopifyStatusRequest` | `ShopifyStatusResponse` |
| `StartShopifyConnect` | `StartShopifyConnectRequest` | `StartShopifyConnectResponse` |
| `DisconnectShopify` | `DisconnectShopifyRequest` | `ShopifyStatusResponse` |
| `SetShopifyCartJourney` | `SetShopifyCartJourneyRequest` | `ShopifyStatusResponse` |

### Spend

Source contract: `pulse/crm/v1/spend.proto`

#### `pulse.crm.v1.SpendService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `GetBudget` | `GetBudgetRequest` | `Budget` |
| `SetCap` | `SetCapRequest` | `Budget` |
| `RemoveCap` | `RemoveCapRequest` | `Budget` |
| `RecordSpend` | `RecordSpendRequest` | `Budget` |
| `EngageKillSwitch` | `EngageKillSwitchRequest` | `KillSwitchState` |
| `ReleaseKillSwitch` | `ReleaseKillSwitchRequest` | `KillSwitchState` |
| `ProposeAllocation` | `ProposeAllocationRequest` | `ProposeAllocationResponse` |
| `ListProposals` | `ListProposalsRequest` | `ListProposalsResponse` |
| `DecideProposal` | `DecideProposalRequest` | `Proposal` |
| `ExecuteProposal` | `ExecuteProposalRequest` | `ExecuteProposalResponse` |
| `ImportSpend` | `ImportSpendRequest` | `ImportSpendResponse` |
| `GetSpendReport` | `GetSpendReportRequest` | `SpendReport` |
| `ProposeCampaignMoves` | `ProposeCampaignMovesRequest` | `ProposeCampaignMovesResponse` |
| `AdsConnectionStatus` | `AdsConnectionStatusRequest` | `AdsConnectionStatusResponse` |
| `StartMetaAdsConnect` | `StartMetaAdsConnectRequest` | `StartMetaAdsConnectResponse` |
| `DisconnectMetaAds` | `DisconnectMetaAdsRequest` | `AdsConnectionStatusResponse` |
| `ListMetaAdAccounts` | `ListMetaAdAccountsRequest` | `ListMetaAdAccountsResponse` |
| `SelectMetaAdAccount` | `SelectMetaAdAccountRequest` | `AdsConnectionStatusResponse` |
| `SyncMetaAds` | `SyncMetaAdsRequest` | `SyncMetaAdsResponse` |
| `ListMetaCampaigns` | `ListMetaCampaignsRequest` | `ListMetaCampaignsResponse` |
| `ListMetaAdsLedger` | `ListMetaAdsLedgerRequest` | `ListMetaAdsLedgerResponse` |

#### `pulse.crm.v1.AttributionCompareService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `CompareModels` | `CompareModelsRequest` | `CompareModelsResponse` |

#### `pulse.crm.v1.LeadScoreService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `TrainLeadModel` | `TrainLeadModelRequest` | `LeadModel` |
| `GetLeadModel` | `GetLeadModelRequest` | `LeadModel` |
| `ScoreLead` | `ScoreLeadRequest` | `LeadScore` |

### Triage

Source contract: `pulse/crm/v1/triage.proto`

#### `pulse.crm.v1.CrmTriageService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `TriageMessage` | `TriageMessageRequest` | `TriageDecision` |
| `ListTriage` | `ListTriageRequest` | `ListTriageResponse` |
| `GetTriage` | `GetTriageRequest` | `TriageDecision` |
| `DecideTriage` | `DecideTriageRequest` | `TriageDecision` |
| `GetTriageSettings` | `GetTriageSettingsRequest` | `TriageSettings` |
| `SaveTriageSettings` | `SaveTriageSettingsRequest` | `TriageSettings` |
| `ListTriageVendors` | `ListTriageVendorsRequest` | `ListTriageVendorsResponse` |
| `SetVendorSuppression` | `SetVendorSuppressionRequest` | `TriageVendor` |

### Viral

Source contract: `pulse/crm/v1/viral.proto`

#### `pulse.crm.v1.ViralHunterService`

| RPC Method | Request Message | Response Message |
|---|---|---|
| `ConnectTrendSource` | `ConnectTrendSourceRequest` | `TrendSource` |
| `ListTrendSources` | `ListTrendSourcesRequest` | `ListTrendSourcesResponse` |
| `DisconnectTrendSource` | `DisconnectTrendSourceRequest` | `DisconnectTrendSourceResponse` |
| `ImportTrendSignals` | `ImportTrendSignalsRequest` | `ImportTrendSignalsResponse` |
| `ImportTrendCsv` | `ImportTrendCsvRequest` | `ImportTrendSignalsResponse` |
| `SyncTrendSource` | `SyncTrendSourceRequest` | `ImportTrendSignalsResponse` |
| `ListTrends` | `ListTrendsRequest` | `ListTrendsResponse` |
| `SaveVideo` | `SaveVideoRequest` | `ViralVideo` |
| `GetVideo` | `GetVideoRequest` | `ViralVideo` |
| `ListVideos` | `ListVideosRequest` | `ListVideosResponse` |
| `DeleteVideo` | `DeleteVideoRequest` | `DeleteVideoResponse` |
| `ScoreVideo` | `ScoreVideoRequest` | `VideoScore` |
| `RecordVideoResult` | `RecordVideoResultRequest` | `VideoResult` |
| `GetCalibration` | `GetCalibrationRequest` | `CalibrationReport` |
