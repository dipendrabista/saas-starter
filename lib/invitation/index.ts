/**
 * User Invitation Module
 * 
 * Main entry point for the user invitation system.
 * Provides invitation management and email functionality.
 */

export { invitationService, InvitationService } from './service';

export type {
  UserInvitation,
  CreateInvitationData,
  InvitationResponse,
  AcceptInvitationData,
  InvitationValidationResult,
  InvitationStats,
  InvitationEmailData,
} from './types';
