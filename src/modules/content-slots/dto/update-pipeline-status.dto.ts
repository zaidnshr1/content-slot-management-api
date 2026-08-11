import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { PipelineStatus } from '../enums/pipeline-status.enum';

export class UpdatePipelineStatusDto {
  @ApiProperty({ example: PipelineStatus.SCRIPT_CREATED, enum: PipelineStatus })
  @IsEnum(PipelineStatus)
  pipelineStatus: PipelineStatus;
}
