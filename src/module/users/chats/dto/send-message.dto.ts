
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import type { AIProviderName } from '../../../ai/interfaces/ai-provider.interface';

export class SendMessageDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20000)
  content!: string;

  @IsOptional()
  @IsIn(['GEMINI', 'OPENAI', 'CLAUDE'])
  provider?: AIProviderName;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  model?: string;
}
