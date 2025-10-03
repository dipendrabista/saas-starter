/**
 * User Invitation Types
 * 
 * Defines TypeScript interfaces for the user invitation system.
 */

export interface UserInvitation {
  id: string;
  tenantId: string;
  email: string;
  role: string;
  invitedBy: string;
  token: string;
  expiresAt: Date;
  acceptedAt?: Date;
  isAccepted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateInvitationData {
  email: string;
  role: string;
  invitedBy: string;
  tenantId: string;
  expiresInDays?: number;
}

export interface InvitationResponse {
  success: boolean;
  invitation?: UserInvitation;
  error?: string;
}

export interface AcceptInvitationData {
  token: string;
  password: string;
  name: string;
}

export interface InvitationValidationResult {
  isValid: boolean;
  invitation?: UserInvitation;
  error?: string;
  isExpired?: boolean;
  isAlreadyAccepted?: boolean;
}

// Invitation email data
export interface InvitationEmailData {
  email: string;
  inviterName: string;
  tenantName: string;
  invitationUrl: string;
  role: string;
  expiresIn: string;
}

// Invitation statistics
export interface InvitationStats {
  totalInvitations: number;
  pendingInvitations: number;
  acceptedInvitations: number;
  expiredInvitations: number;
  recentInvitations: UserInvitation[];
}
