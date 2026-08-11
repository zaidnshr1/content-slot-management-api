import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'sarah.influencer@gmail.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'KataSandiAman123' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'Sarah Amelia' })
  @IsString()
  @IsNotEmpty()
  fullName: string;
}
