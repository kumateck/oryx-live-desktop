import type * as Rnd from "@/shared/api/generated/rnd";

/** Names the log of requests shows for R&D calls. */
export const audit = { module: "R&D", subModule: "R&D" } as const;

// Short names for the generated types, so screens read in the module's own words.
export type Person = Rnd.DomainEntitiesRndTrialBatchesRndPersonDto;
export type Project = Rnd.DomainEntitiesRndProjectsRndProjectDto;
export type ProjectStatusValue = Rnd.DomainEntitiesRndProjectsRndProjectStatus;
export type Formula = Rnd.DomainEntitiesRndFormulationsRndFormulationDto;
export type FormulaItem = Rnd.DomainEntitiesRndFormulationsRndFormulationItemDto;
export type FormulaItemRequest = Rnd.DomainEntitiesRndFormulationsCreateRndFormulationItemRequest;
export type FormulaReview = Rnd.DomainEntitiesRndFormulationsRndFormulationReviewDto;
export type DocumentSummary = Rnd.DomainEntitiesRndDocumentsRndDocumentSummaryDto;
export type RndDocument = Rnd.DomainEntitiesRndDocumentsRndDocumentDto;
export type DocumentContent = Rnd.DomainEntitiesRndDocumentsRndDocumentContent;
export type ProcedureStage = Rnd.DomainEntitiesRndDocumentsRndProcedureStage;
export type TrialRow = Rnd.DomainEntitiesRndTrialBatchesRndTrialBatchDto;
export type Trial = Rnd.DomainEntitiesRndTrialBatchesRndTrialRecordDto;
export type Stage = Rnd.DomainEntitiesRndTrialBatchesRndTrialStageDto;
export type StageEntry = Rnd.DomainEntitiesRndTrialBatchesRndStageEntryDto;
export type TestRow = Rnd.DomainEntitiesRndTestRequestsRndTestRequestSummaryDto;
export type TestRequest = Rnd.DomainEntitiesRndTestRequestsRndTestRequestDto;
export type TestLine = Rnd.DomainEntitiesRndTestRequestsRndTestRequestTestDto;
export type TestDefinition = Rnd.DomainEntitiesRndTestRequestsCreateRndTestRequestTest;
export type Lot = Rnd.DomainEntitiesRndMaterialsRndMaterialLotDto;
export type TrialStock = Rnd.DomainEntitiesRndMaterialsRndTrialStockDto;
export type Weighing = Rnd.DomainEntitiesRndMaterialsRndWeighingDto;
export type Deviation = Rnd.DomainEntitiesRndDeviationsRndDeviationDto;
export type Method = Rnd.DomainEntitiesRndAnalyticalMethodsRndAnalyticalMethodDto;
export type Requirement = Rnd.DomainEntitiesRndAnalyticalMethodsRndMethodRequirementDto;
export type Chamber = Rnd.DomainEntitiesRndStabilityStudiesRndStabilityChamberDto;
export type StudyRow = Rnd.DomainEntitiesRndStabilityStudiesRndStabilityStudySummaryDto;
export type Study = Rnd.DomainEntitiesRndStabilityStudiesRndStabilityStudyDto;
export type Pull = Rnd.DomainEntitiesRndStabilityStudiesRndStabilityPullPointDto;
export type Series = Rnd.DomainEntitiesRndStabilityStudiesRndStabilitySeriesDto;
export type TransferRow = Rnd.DomainEntitiesRndTechnologyTransfersRndTechnologyTransferSummaryDto;
export type Transfer = Rnd.DomainEntitiesRndTechnologyTransfersRndTechnologyTransferDto;
export type DraftRow = Rnd.DomainEntitiesRndTechnologyTransfersRndProductionDraftSummaryDto;
export type ProductionDraft = Rnd.DomainEntitiesRndTechnologyTransfersRndProductionDraftDto;
export type BomLine = Rnd.DomainEntitiesRndTechnologyTransfersRndDraftBomLineDto;
export type Dossier = Rnd.DomainEntitiesRndDocumentsRndDossierDto;
export type Signature = Rnd.DomainEntitiesRndTrialBatchesRndSignatureDto;
export type HistoryEvent = Rnd.DomainEntitiesRndTrialBatchesRndEventDto;
