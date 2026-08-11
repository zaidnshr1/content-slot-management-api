import { PartialType } from '@nestjs/swagger';
import { CreateContentSlotDto } from './create-content-slot.dto';

export class UpdateContentSlotDto extends PartialType(CreateContentSlotDto) {}
