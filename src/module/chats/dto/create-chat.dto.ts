import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateChatDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  title?: string;
}