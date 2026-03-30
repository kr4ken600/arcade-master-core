import { IsInt, IsOptional, Min } from 'class-validator';

export class CreateInvitationDto {
  @IsInt()
  @Min(1)
  @IsOptional()
  maxUses?: number;
}
