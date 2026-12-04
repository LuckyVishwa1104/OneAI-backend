import {
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class EditMessageDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20000)
  content!: string;
}