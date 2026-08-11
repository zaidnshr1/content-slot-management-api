import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateInvoiceDto {
  @ApiProperty({ example: '3f2a9c10-1b2c-4e5d-8f6a-9d0e1c2b3a4f' })
  @IsUUID()
  clientId: string;

  @ApiProperty({ example: '9e8d7c6b-5a4f-3e2d-1c0b-a9f8e7d6c5b4' })
  @IsUUID()
  contentSlotId: string;

  @ApiProperty({ example: '7a1b2c3d-4e5f-6789-0abc-def123456789' })
  @IsUUID()
  rateCardId: string;

  @ApiProperty({ example: '2026-09-05' })
  @IsDateString()
  @IsNotEmpty()
  dueDate: string;
}
