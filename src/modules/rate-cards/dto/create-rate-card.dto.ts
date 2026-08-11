import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export enum ContentPlatform {
  INSTAGRAM = 'INSTAGRAM',
  TIKTOK = 'TIKTOK',
  YOUTUBE = 'YOUTUBE',
  TWITTER = 'TWITTER',
  OTHER = 'OTHER',
}

export class CreateRateCardDto {
  @ApiProperty({ example: 'Paket Endorse Feed Instagram + Story' })
  @IsString()
  @IsNotEmpty()
  packageName: string;

  @ApiProperty({ example: ContentPlatform.INSTAGRAM, enum: ContentPlatform })
  @IsEnum(ContentPlatform)
  platform: ContentPlatform;

  @ApiProperty({ example: 2500000 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: '1 unggahan feed, 3 slide story, durasi tayang 24 jam', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
