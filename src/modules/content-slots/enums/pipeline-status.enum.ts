export enum PipelineStatus {
  BRIEF_RECEIVED = 'BRIEF_RECEIVED',
  SCRIPT_CREATED = 'SCRIPT_CREATED',
  IN_REVISION = 'IN_REVISION',
  READY_TO_POST = 'READY_TO_POST',
  COMPLETED = 'COMPLETED',
}

export const PIPELINE_STATUS_ORDER: PipelineStatus[] = [
  PipelineStatus.BRIEF_RECEIVED,
  PipelineStatus.SCRIPT_CREATED,
  PipelineStatus.IN_REVISION,
  PipelineStatus.READY_TO_POST,
  PipelineStatus.COMPLETED,
];
