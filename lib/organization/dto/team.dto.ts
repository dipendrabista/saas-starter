/**
 * Team Management DTOs
 * 
 * Data Transfer Objects for team management operations
 */

import { IsString, IsEmail, IsOptional, IsIn, IsNotEmpty } from 'class-validator';

export class InviteTeamMemberDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsOptional()
  @IsString()
  @IsIn(['OWNER', 'MEMBER'])
  role?: string = 'MEMBER';
}

export class AcceptInviteDto {
  @IsOptional()
  @IsString()
  message?: string;
}

export class UpdateMemberRoleDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(['OWNER', 'MEMBER'])
  role: string;
}

export class TeamMemberDto {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: string;
  joinedAt: Date;
  lastLoginAt: Date | null;
}

export class PendingInviteDto {
  id: string;
  email: string;
  role: string;
  expiresAt: Date;
  createdAt: Date;
}

export class InviteResponseDto {
  success: boolean;
  message: string;
}

export class AcceptInviteResponseDto {
  success: boolean;
  message: string;
  organizationId: string;
}
