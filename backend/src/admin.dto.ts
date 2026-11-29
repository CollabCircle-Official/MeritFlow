import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
  Max,
  Min,
} from "class-validator";
export class UpdateMemberDto {
  @IsOptional() @IsString() @MinLength(1) designation?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) gitEmails?: string[];
}
export enum IdeaStatusDto {
  DRAFT = "DRAFT",
  PENDING_REVIEW = "PENDING_REVIEW",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  VOID = "VOID",
}
export enum IdeaAdoptionDto {
  PROPOSED = "PROPOSED",
  ACCEPTED = "ACCEPTED",
  IMPLEMENTED = "IMPLEMENTED",
  OUTCOME = "OUTCOME",
}
export class CreateIdeaDto {
  @IsString() @MinLength(3) title!: string;
  @IsString() @MinLength(10) description!: string;
  @IsString() memberId!: string;
  @IsString() repositoryId!: string;
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  referenceUrl?: string;
  @IsOptional() @IsDateString() occurredAt?: string;
  @IsOptional() @IsEnum(IdeaStatusDto) ideaStatus?: IdeaStatusDto;
  @IsOptional() @IsEnum(IdeaAdoptionDto) ideaAdoption?: IdeaAdoptionDto;
  @IsOptional() @IsString() reviewNote?: string;
}
export class UpdateIdeaDto {
  @IsOptional() @IsString() @MinLength(3) title?: string;
  @IsOptional() @IsString() @MinLength(10) description?: string;
  @IsOptional() @IsString() memberId?: string;
  @IsOptional() @IsString() repositoryId?: string;
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  referenceUrl?: string;
  @IsOptional() @IsDateString() occurredAt?: string;
  @IsOptional() @IsEnum(IdeaStatusDto) ideaStatus?: IdeaStatusDto;
  @IsOptional() @IsEnum(IdeaAdoptionDto) ideaAdoption?: IdeaAdoptionDto;
  @IsOptional() @IsString() reviewNote?: string;
}
export class ReviewIdeaDto {
  @IsEnum(IdeaStatusDto) ideaStatus!: IdeaStatusDto;
  @IsEnum(IdeaAdoptionDto) ideaAdoption!: IdeaAdoptionDto;
  @IsNumber() @Min(0) @Max(5) ideaScore!: number;
  @IsOptional() @IsString() reviewNote?: string;
}
