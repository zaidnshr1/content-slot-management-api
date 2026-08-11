import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, Matches } from 'class-validator';
import { ContentPlatform } from '../../rate-cards/dto/create-rate-card.dto';

export class CreateContentSlotDto {
  @ApiProperty({ example: 'Endorse Produk Skincare Brand X' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: '3f2a9c10-1b2c-4e5d-8f6a-9d0e1c2b3a4f' })
  @IsUUID()
  clientId: string;

  @ApiProperty({ example: '7a1b2c3d-4e5f-6789-0abc-def123456789', required: false })
  @IsOptional()
  @IsUUID()
  rateCardId?: string;

  @ApiProperty({ example: ContentPlatform.TIKTOK, enum: ContentPlatform })
  @IsEnum(ContentPlatform)
  platform: ContentPlatform;

  @ApiProperty({ example: '2026-08-20' })
  @IsDateString()
  scheduledDate: string;

  @ApiProperty({ example: '14:30' })
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'scheduledTime harus berformat HH:mm' })
  scheduledTime: string;

  @ApiProperty({ example: 'Brief telah dikirim melalui email klien', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
