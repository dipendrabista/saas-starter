/**
 * Organization DTOs
 *
 * Data Transfer Objects for organization management
 */

import {
  IsString,
  IsOptional,
  IsUrl,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

export class CreateOrganizationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsUrl()
  logo?: string;

  @IsOptional()
  @IsUrl()
  website?: string;
}

export class UpdateOrganizationDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsUrl()
  logo?: string;

  @IsOptional()
  @IsUrl()
  website?: string;
}

export class OrganizationMemberDto {
  id: string;
  name: string | null;
  email: string;
  role: string;
  joinedAt: Date;
}

export class PendingInviteDto {
  id: string;
  email: string;
  role: string;
  expiresAt: Date;
  createdAt: Date;
}

export class OrganizationResponseDto {
  id: string;
  name: string;
  description: string | null;
  logo: string | null;
  website: string | null;
  slug: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  tenant: {
    id: string;
    name: string;
    slug: string;
  } | null;
  members: OrganizationMemberDto[];
  pendingInvites: PendingInviteDto[];
}
