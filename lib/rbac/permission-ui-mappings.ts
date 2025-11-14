/**
 * Complete Permission UI Mappings
 * 
 * Auto-generated mapping of all 271 permissions to UI elements
 * Generated: 2025-10-17T08:32:53.484Z
 */

export interface PermissionUIMapping {
  page: string;
  uiElement: string;
  controls: string;
  example: string;
  category: 'View' | 'Create' | 'Edit' | 'Delete' | 'Data' | 'Manage' | 'General';
}

export const COMPLETE_PERMISSION_MAPPINGS: Record<string, PermissionUIMapping> = {
  "admin:access": {
    "page": "Admin Panel",
    "uiElement": "Feature",
    "controls": "General admin access",
    "example": "",
    "category": "General"
  },
  "admin:super_access": {
    "page": "Admin Panel",
    "uiElement": "Feature",
    "controls": "Super admin level access",
    "example": "",
    "category": "General"
  },
  "admin:view_panel": {
    "page": "Admin Panel",
    "uiElement": "View panel",
    "controls": "Access admin panel",
    "example": "panel display/section",
    "category": "View"
  },
  "admin:maintenance": {
    "page": "Admin Panel",
    "uiElement": "Maintenance Controls",
    "controls": "Enable/disable maintenance mode",
    "example": "Maintenance mode toggle buttons",
    "category": "Manage"
  },
  "admin:maintenance_schedule": {
    "page": "Admin Panel",
    "uiElement": "Schedule Maintenance",
    "controls": "Schedule future maintenance",
    "example": "Schedule maintenance form",
    "category": "Manage"
  },
  "admin:maintenance_bypass": {
    "page": "Admin Panel",
    "uiElement": "Bypass Rules",
    "controls": "Configure maintenance bypass rules",
    "example": "IP whitelist, user whitelist settings",
    "category": "Manage"
  },
  "analytics:export": {
    "page": "Analytics",
    "uiElement": "Export EXPORT Button",
    "controls": "Export analytics data",
    "example": "\"Export EXPORT\" button",
    "category": "Data"
  },
  "analytics:read": {
    "page": "Analytics",
    "uiElement": "Feature",
    "controls": "View analytics dashboards",
    "example": "",
    "category": "View"
  },
  "audit:export": {
    "page": "Audit Logs",
    "uiElement": "Export EXPORT Button",
    "controls": "Export audit logs",
    "example": "\"Export EXPORT\" button",
    "category": "Data"
  },
  "audit:export_csv": {
    "page": "Audit Logs",
    "uiElement": "Export CSV Button",
    "controls": "Can export audit logs to CSV format",
    "example": "\"Export CSV\" button",
    "category": "Data"
  },
  "audit:export_excel": {
    "page": "Audit Logs",
    "uiElement": "Export EXCEL Button",
    "controls": "Can export audit logs to Excel format",
    "example": "\"Export EXCEL\" button",
    "category": "Data"
  },
  "audit:export_json": {
    "page": "Audit Logs",
    "uiElement": "Export JSON Button",
    "controls": "Can export audit logs to JSON format",
    "example": "\"Export JSON\" button",
    "category": "Data"
  },
  "audit:filter": {
    "page": "Audit Logs",
    "uiElement": "Filter Filter",
    "controls": "Can use advanced filters (category, severity, date range)",
    "example": "filter filter dropdown",
    "category": "General"
  },
  "audit:filter_by_user": {
    "page": "Audit Logs",
    "uiElement": "User Filter",
    "controls": "Can filter audit logs by specific users",
    "example": "user filter dropdown",
    "category": "General"
  },
  "audit:read": {
    "page": "Audit Logs",
    "uiElement": "Feature",
    "controls": "Can view audit logs for their tenant",
    "example": "",
    "category": "View"
  },
  "audit:read_all": {
    "page": "Audit Logs",
    "uiElement": "Feature",
    "controls": "Can view audit logs across all tenants (Super Admin)",
    "example": "",
    "category": "View"
  },
  "audit:read_changes": {
    "page": "Audit Logs",
    "uiElement": "Feature",
    "controls": "Can view before/after changes in audit logs",
    "example": "",
    "category": "View"
  },
  "audit:read_critical": {
    "page": "Audit Logs",
    "uiElement": "Feature",
    "controls": "Can view critical severity audit events",
    "example": "",
    "category": "View"
  },
  "audit:read_details": {
    "page": "Audit Logs",
    "uiElement": "Feature",
    "controls": "Can open detailed view of audit log entries",
    "example": "",
    "category": "View"
  },
  "audit:read_metadata": {
    "page": "Audit Logs",
    "uiElement": "Feature",
    "controls": "Can view raw JSON metadata in audit logs",
    "example": "",
    "category": "View"
  },
  "audit:read_own": {
    "page": "Audit Logs",
    "uiElement": "Feature",
    "controls": "Can only view their own audit logs",
    "example": "",
    "category": "View"
  },
  "audit:read_sensitive": {
    "page": "Audit Logs",
    "uiElement": "Feature",
    "controls": "Can view sensitive fields (IP addresses, user agents, metadata)",
    "example": "",
    "category": "View"
  },
  "audit:search": {
    "page": "Audit Logs",
    "uiElement": "Search Box",
    "controls": "Can perform full-text search in audit logs",
    "example": "Search input field at top of list/table",
    "category": "General"
  },
  "audit:view_analytics": {
    "page": "Audit Logs",
    "uiElement": "View analytics",
    "controls": "View audit analytics",
    "example": "analytics display/section",
    "category": "View"
  },
  "audit:view_details": {
    "page": "Audit Logs",
    "uiElement": "Details View",
    "controls": "View detailed audit log information",
    "example": "Detail modal or page with full information",
    "category": "View"
  },
  "audit:view_reports": {
    "page": "Audit Logs",
    "uiElement": "View reports",
    "controls": "View audit reports",
    "example": "reports display/section",
    "category": "View"
  },
  "audit:view_stats": {
    "page": "Audit Logs",
    "uiElement": "View stats",
    "controls": "View audit statistics and metrics",
    "example": "stats display/section",
    "category": "View"
  },
  "audit_analytics:compare_tenants": {
    "page": "Audit Logs",
    "uiElement": "Feature",
    "controls": "Can compare audit activity across tenants (Super Admin)",
    "example": "",
    "category": "General"
  },
  "audit_analytics:read_all": {
    "page": "Audit Logs",
    "uiElement": "Feature",
    "controls": "Can view analytics across all tenants (Super Admin)",
    "example": "",
    "category": "View"
  },
  "audit_log:export": {
    "page": "Audit Logs",
    "uiElement": "Export EXPORT Button",
    "controls": "Export audit logs",
    "example": "\"Export EXPORT\" button",
    "category": "Data"
  },
  "billing:read": {
    "page": "Billing",
    "uiElement": "Feature",
    "controls": "View billing information",
    "example": "",
    "category": "View"
  },
  "billing:update": {
    "page": "Billing",
    "uiElement": "Update Update",
    "controls": "Modify billing settings",
    "example": "Update update form/button",
    "category": "Edit"
  },
  "dashboard:view": {
    "page": "Dashboard",
    "uiElement": "View view",
    "controls": "View basic dashboard",
    "example": "view display/section",
    "category": "View"
  },
  "dashboard:view_admin": {
    "page": "Dashboard",
    "uiElement": "View admin",
    "controls": "View admin dashboard",
    "example": "admin display/section",
    "category": "View"
  },
  "dashboard:view_member": {
    "page": "Dashboard",
    "uiElement": "View member",
    "controls": "View member dashboard",
    "example": "member display/section",
    "category": "View"
  },
  "dashboard:view_stats": {
    "page": "Dashboard",
    "uiElement": "View stats",
    "controls": "View dashboard statistics",
    "example": "stats display/section",
    "category": "View"
  },
  "dashboard:view_super_admin": {
    "page": "Dashboard",
    "uiElement": "View super admin",
    "controls": "View super admin dashboard",
    "example": "super_admin display/section",
    "category": "View"
  },
  "debug:view_user_info": {
    "page": "Other",
    "uiElement": "View user info",
    "controls": "View debug user information",
    "example": "user_info display/section",
    "category": "View"
  },
  "file:create": {
    "page": "Files",
    "uiElement": "Create Button",
    "controls": "Upload files",
    "example": "\"+ Create\" or \"+ New file\" button",
    "category": "Create"
  },
  "file:delete": {
    "page": "Files",
    "uiElement": "Delete Button",
    "controls": "Delete files",
    "example": "\"Delete\" or \"Remove\" button on card/row",
    "category": "Delete"
  },
  "file:read": {
    "page": "Files",
    "uiElement": "Feature",
    "controls": "View/download files",
    "example": "",
    "category": "View"
  },
  "file:update": {
    "page": "Files",
    "uiElement": "Update Update",
    "controls": "Update files",
    "example": "Update update form/button",
    "category": "Edit"
  },
  "organization:archive": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "Archive organization",
    "example": "",
    "category": "General"
  },
  "organization:assign_permissions": {
    "page": "Organizations",
    "uiElement": "Assign Action",
    "controls": "Assign permissions in organization",
    "example": "\"Assign\" button or dropdown selection",
    "category": "Manage"
  },
  "organization:configure_features": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "Configure organization features",
    "example": "",
    "category": "General"
  },
  "organization:create": {
    "page": "Organizations",
    "uiElement": "Create Button",
    "controls": "Create new organizations",
    "example": "\"+ Create\" or \"+ New organization\" button",
    "category": "Create"
  },
  "organization:create_projects": {
    "page": "Organizations",
    "uiElement": "Create Button",
    "controls": "Create projects in organization",
    "example": "\"+ Create\" or \"+ New organization\" button",
    "category": "Create"
  },
  "organization:create_roles": {
    "page": "Organizations",
    "uiElement": "Create Button",
    "controls": "Create custom organization roles",
    "example": "\"+ Create\" or \"+ New organization\" button",
    "category": "Create"
  },
  "organization:create_teams": {
    "page": "Organizations",
    "uiElement": "Create Button",
    "controls": "Create teams in organization",
    "example": "\"+ Create\" or \"+ New organization\" button",
    "category": "Create"
  },
  "organization:delete": {
    "page": "Organizations",
    "uiElement": "Delete Button",
    "controls": "Delete organizations",
    "example": "\"Delete\" or \"Remove\" button on card/row",
    "category": "Delete"
  },
  "organization:delete_projects": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "Delete projects from organization",
    "example": "",
    "category": "Delete"
  },
  "organization:delete_teams": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "Delete teams from organization",
    "example": "",
    "category": "Delete"
  },
  "organization:export_data": {
    "page": "Organizations",
    "uiElement": "Export DATA Button",
    "controls": "Export organization data",
    "example": "\"Export DATA\" button",
    "category": "Data"
  },
  "organization:invite_members": {
    "page": "Organizations",
    "uiElement": "Invite Button",
    "controls": "Invite members to organization",
    "example": "\"+ Invite\" or \"Send Invitation\" button",
    "category": "General"
  },
  "organization:leave": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "Leave organization",
    "example": "",
    "category": "General"
  },
  "organization:manage_api_keys": {
    "page": "Organizations",
    "uiElement": "Manage api keys Button",
    "controls": "Manage organization API keys",
    "example": "\"Manage api_keys\" button/section with full controls",
    "category": "Manage"
  },
  "organization:manage_billing": {
    "page": "Organizations",
    "uiElement": "Manage billing Button",
    "controls": "Manage organization billing",
    "example": "\"Manage billing\" button/section with full controls",
    "category": "Manage"
  },
  "organization:manage_integrations": {
    "page": "Organizations",
    "uiElement": "Manage integrations Button",
    "controls": "Manage organization integrations",
    "example": "\"Manage integrations\" button/section with full controls",
    "category": "Manage"
  },
  "organization:manage_projects": {
    "page": "Organizations",
    "uiElement": "Manage projects Button",
    "controls": "Manage organization projects",
    "example": "\"Manage projects\" button/section with full controls",
    "category": "Manage"
  },
  "organization:manage_roles": {
    "page": "Organizations",
    "uiElement": "Manage roles Button",
    "controls": "Manage organization roles",
    "example": "\"Manage roles\" button/section with full controls",
    "category": "Manage"
  },
  "organization:manage_teams": {
    "page": "Organizations",
    "uiElement": "Manage teams Button",
    "controls": "Manage organization teams",
    "example": "\"Manage teams\" button/section with full controls",
    "category": "Manage"
  },
  "organization:manage_webhooks": {
    "page": "Organizations",
    "uiElement": "Manage webhooks Button",
    "controls": "Manage organization webhooks",
    "example": "\"Manage webhooks\" button/section with full controls",
    "category": "Manage"
  },
  "organization:read": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "View organization details",
    "example": "",
    "category": "View"
  },
  "organization:remove_members": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "Remove members from organization",
    "example": "",
    "category": "Delete"
  },
  "organization:resend_invitations": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "Resend invitations",
    "example": "",
    "category": "General"
  },
  "organization:revoke_invitations": {
    "page": "Organizations",
    "uiElement": "Revoke Action",
    "controls": "Revoke pending invitations",
    "example": "\"Revoke\" or \"Remove\" button",
    "category": "Manage"
  },
  "organization:send_invitations": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "Send organization invitations",
    "example": "",
    "category": "General"
  },
  "organization:switch": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "Switch between organizations",
    "example": "",
    "category": "General"
  },
  "organization:unarchive": {
    "page": "Organizations",
    "uiElement": "Feature",
    "controls": "Unarchive organization",
    "example": "",
    "category": "General"
  },
  "organization:update": {
    "page": "Organizations",
    "uiElement": "Update Update",
    "controls": "Update organization details",
    "example": "Update update form/button",
    "category": "Edit"
  },
  "organization:update_branding": {
    "page": "Organizations",
    "uiElement": "Branding Update",
    "controls": "Update organization branding/logo",
    "example": "Update branding form/button",
    "category": "Edit"
  },
  "organization:update_member_roles": {
    "page": "Organizations",
    "uiElement": "Member_roles Update",
    "controls": "Update member roles in organization",
    "example": "Update member_roles form/button",
    "category": "Edit"
  },
  "organization:update_settings": {
    "page": "Organizations",
    "uiElement": "Settings Update",
    "controls": "Update organization settings",
    "example": "Update settings form/button",
    "category": "Edit"
  },
  "organization:view_analytics": {
    "page": "Organizations",
    "uiElement": "View analytics",
    "controls": "View organization analytics",
    "example": "analytics display/section",
    "category": "View"
  },
  "organization:view_api_keys": {
    "page": "Organizations",
    "uiElement": "View api keys",
    "controls": "View organization API keys",
    "example": "api_keys display/section",
    "category": "View"
  },
  "organization:view_archived": {
    "page": "Organizations",
    "uiElement": "View archived",
    "controls": "View archived organizations",
    "example": "archived display/section",
    "category": "View"
  },
  "organization:view_audit_logs": {
    "page": "Organizations",
    "uiElement": "View audit logs",
    "controls": "View organization audit logs",
    "example": "audit_logs display/section",
    "category": "View"
  },
  "organization:view_billing": {
    "page": "Organizations",
    "uiElement": "View billing",
    "controls": "View organization billing",
    "example": "billing display/section",
    "category": "View"
  },
  "organization:view_details": {
    "page": "Organizations",
    "uiElement": "Details View",
    "controls": "View organization details",
    "example": "Detail modal or page with full information",
    "category": "View"
  },
  "organization:view_invitations": {
    "page": "Organizations",
    "uiElement": "View invitations",
    "controls": "View pending invitations",
    "example": "invitations display/section",
    "category": "View"
  },
  "organization:view_list": {
    "page": "Organizations",
    "uiElement": "List/Table View",
    "controls": "View list of organizations",
    "example": "organization table/grid display",
    "category": "View"
  },
  "organization:view_member_activity": {
    "page": "Organizations",
    "uiElement": "View member activity",
    "controls": "View member activity within organization",
    "example": "member_activity display/section",
    "category": "View"
  },
  "organization:view_members": {
    "page": "Organizations",
    "uiElement": "View members",
    "controls": "View organization members",
    "example": "members display/section",
    "category": "View"
  },
  "organization:view_own": {
    "page": "Organizations",
    "uiElement": "View own",
    "controls": "View only own organization",
    "example": "own display/section",
    "category": "View"
  },
  "organization:view_page": {
    "page": "Organizations",
    "uiElement": "Page Access",
    "controls": "Access to Organizations page",
    "example": "Sidebar link \"Organizations\" visibility + page content access",
    "category": "View"
  },
  "organization:view_projects": {
    "page": "Organizations",
    "uiElement": "View projects",
    "controls": "View organization projects",
    "example": "projects display/section",
    "category": "View"
  },
  "organization:view_reports": {
    "page": "Organizations",
    "uiElement": "View reports",
    "controls": "View organization reports",
    "example": "reports display/section",
    "category": "View"
  },
  "organization:view_roles": {
    "page": "Organizations",
    "uiElement": "View roles",
    "controls": "View organization roles",
    "example": "roles display/section",
    "category": "View"
  },
  "organization:view_teams": {
    "page": "Organizations",
    "uiElement": "View teams",
    "controls": "View organization teams",
    "example": "teams display/section",
    "category": "View"
  },
  "organization:view_webhooks": {
    "page": "Organizations",
    "uiElement": "View webhooks",
    "controls": "View organization webhooks",
    "example": "webhooks display/section",
    "category": "View"
  },
  "organization_detail:manage_team_members": {
    "page": "Organization Details",
    "uiElement": "Manage team members Button",
    "controls": "Add/remove team members",
    "example": "\"Manage team_members\" button/section with full controls",
    "category": "Manage"
  },
  "organization_detail:view_dashboard": {
    "page": "Organization Details",
    "uiElement": "View dashboard",
    "controls": "View organization dashboard",
    "example": "dashboard display/section",
    "category": "View"
  },
  "organization_detail:view_page": {
    "page": "Organization Details",
    "uiElement": "Page Access",
    "controls": "Access to Organization Details page",
    "example": "Sidebar link \"Organization Details\" visibility + page content access",
    "category": "View"
  },
  "organization_detail:view_team_page": {
    "page": "Organization Details",
    "uiElement": "View team page",
    "controls": "View organization team page",
    "example": "team_page display/section",
    "category": "View"
  },
  "organization_setup:create_first_org": {
    "page": "Organization Setup",
    "uiElement": "Create Button",
    "controls": "Create first organization during setup",
    "example": "\"+ Create\" or \"+ New organization_setup\" button",
    "category": "Create"
  },
  "organization_setup:view_page": {
    "page": "Organization Setup",
    "uiElement": "Page Access",
    "controls": "Access to Organization Setup page",
    "example": "Sidebar link \"Organization Setup\" visibility + page content access",
    "category": "View"
  },
  "permission:grant": {
    "page": "RBAC",
    "uiElement": "Feature",
    "controls": "Grant permissions to roles/users",
    "example": "",
    "category": "General"
  },
  "permission:read": {
    "page": "RBAC",
    "uiElement": "Feature",
    "controls": "View permission definitions",
    "example": "",
    "category": "View"
  },
  "permission:revoke": {
    "page": "RBAC",
    "uiElement": "Revoke Action",
    "controls": "Revoke permissions from roles/users",
    "example": "\"Revoke\" or \"Remove\" button",
    "category": "Manage"
  },
  "profile:change_password": {
    "page": "Profile",
    "uiElement": "Feature",
    "controls": "Change account password",
    "example": "",
    "category": "General"
  },
  "profile:delete_account": {
    "page": "Profile",
    "uiElement": "Feature",
    "controls": "Delete user account",
    "example": "",
    "category": "Delete"
  },
  "profile:edit_basic_info": {
    "page": "Profile",
    "uiElement": "Basic_info Edit",
    "controls": "Edit basic profile information",
    "example": "basic_info input field (editable vs readonly)",
    "category": "Edit"
  },
  "profile:upload_avatar": {
    "page": "Profile",
    "uiElement": "Upload Button",
    "controls": "Upload profile picture",
    "example": "File upload button/dropzone",
    "category": "General"
  },
  "profile:view_page": {
    "page": "Profile",
    "uiElement": "Page Access",
    "controls": "Access to Profile page",
    "example": "Sidebar link \"Profile\" visibility + page content access",
    "category": "View"
  },
  "project:create": {
    "page": "Projects",
    "uiElement": "Create Button",
    "controls": "Create new projects",
    "example": "\"+ Create\" or \"+ New project\" button",
    "category": "Create"
  },
  "project:delete": {
    "page": "Projects",
    "uiElement": "Delete Button",
    "controls": "Delete projects",
    "example": "\"Delete\" or \"Remove\" button on card/row",
    "category": "Delete"
  },
  "project:read": {
    "page": "Projects",
    "uiElement": "Feature",
    "controls": "View projects",
    "example": "",
    "category": "View"
  },
  "project:update": {
    "page": "Projects",
    "uiElement": "Update Update",
    "controls": "Update projects",
    "example": "Update update form/button",
    "category": "Edit"
  },
  "rbac:assign_permission": {
    "page": "RBAC",
    "uiElement": "Assign Action",
    "controls": "Assign permissions to roles",
    "example": "\"Assign\" button or dropdown selection",
    "category": "Manage"
  },
  "rbac:assign_role": {
    "page": "RBAC",
    "uiElement": "Assign Action",
    "controls": "Assign roles to users",
    "example": "\"Assign\" button or dropdown selection",
    "category": "Manage"
  },
  "rbac:clone_role": {
    "page": "RBAC",
    "uiElement": "Clone/Copy Button",
    "controls": "Clone/duplicate roles",
    "example": "\"Clone\" or \"Duplicate\" button",
    "category": "General"
  },
  "rbac:create_permission": {
    "page": "RBAC",
    "uiElement": "Create Button",
    "controls": "Create new permissions",
    "example": "\"+ Create\" or \"+ New rbac\" button",
    "category": "Create"
  },
  "rbac:create_role": {
    "page": "RBAC",
    "uiElement": "Create Button",
    "controls": "Create new roles",
    "example": "\"+ Create\" or \"+ New rbac\" button",
    "category": "Create"
  },
  "rbac:create_template": {
    "page": "RBAC",
    "uiElement": "Create Button",
    "controls": "Create role templates",
    "example": "\"+ Create\" or \"+ New rbac\" button",
    "category": "Create"
  },
  "rbac:delete_permission": {
    "page": "RBAC",
    "uiElement": "Feature",
    "controls": "Delete permissions",
    "example": "",
    "category": "Delete"
  },
  "rbac:delete_role": {
    "page": "RBAC",
    "uiElement": "Feature",
    "controls": "Delete roles",
    "example": "",
    "category": "Delete"
  },
  "rbac:delete_template": {
    "page": "RBAC",
    "uiElement": "Feature",
    "controls": "Delete role templates",
    "example": "",
    "category": "Delete"
  },
  "rbac:edit_permission": {
    "page": "RBAC",
    "uiElement": "Permission Edit",
    "controls": "Edit existing permissions",
    "example": "permission input field (editable vs readonly)",
    "category": "Edit"
  },
  "rbac:edit_role": {
    "page": "RBAC",
    "uiElement": "Role Edit",
    "controls": "Edit existing roles",
    "example": "role input field (editable vs readonly)",
    "category": "Edit"
  },
  "rbac:edit_template": {
    "page": "RBAC",
    "uiElement": "Template Edit",
    "controls": "Edit role templates",
    "example": "template input field (editable vs readonly)",
    "category": "Edit"
  },
  "rbac:export_data": {
    "page": "RBAC",
    "uiElement": "Export DATA Button",
    "controls": "Export RBAC data (roles, permissions, assignments)",
    "example": "\"Export DATA\" button",
    "category": "Data"
  },
  "rbac:manage_users": {
    "page": "RBAC",
    "uiElement": "Manage users Button",
    "controls": "Manage users and their roles",
    "example": "\"Manage users\" button/section with full controls",
    "category": "Manage"
  },
  "rbac:revoke_permission": {
    "page": "RBAC",
    "uiElement": "Revoke Action",
    "controls": "Revoke permissions from roles",
    "example": "\"Revoke\" or \"Remove\" button",
    "category": "Manage"
  },
  "rbac:revoke_role": {
    "page": "RBAC",
    "uiElement": "Revoke Action",
    "controls": "Revoke roles from users",
    "example": "\"Revoke\" or \"Remove\" button",
    "category": "Manage"
  },
  "rbac:view_dashboard": {
    "page": "RBAC",
    "uiElement": "View dashboard",
    "controls": "View RBAC management dashboard",
    "example": "dashboard display/section",
    "category": "View"
  },
  "rbac:view_own_permissions": {
    "page": "RBAC",
    "uiElement": "View own permissions",
    "controls": "View own permissions",
    "example": "own_permissions display/section",
    "category": "View"
  },
  "rbac:view_own_role": {
    "page": "RBAC",
    "uiElement": "View own role",
    "controls": "View own role information",
    "example": "own_role display/section",
    "category": "View"
  },
  "rbac:view_page": {
    "page": "RBAC",
    "uiElement": "Page Access",
    "controls": "Access to RBAC page",
    "example": "Sidebar link \"RBAC\" visibility + page content access",
    "category": "View"
  },
  "rbac:view_permissions": {
    "page": "RBAC",
    "uiElement": "View permissions",
    "controls": "View list of permissions",
    "example": "permissions display/section",
    "category": "View"
  },
  "rbac:view_permissions_tab": {
    "page": "RBAC",
    "uiElement": "Permissions Tab",
    "controls": "View permissions tab in RBAC",
    "example": "\"Permissions\" tab button visibility",
    "category": "View"
  },
  "rbac:view_roles": {
    "page": "RBAC",
    "uiElement": "View roles",
    "controls": "View list of roles",
    "example": "roles display/section",
    "category": "View"
  },
  "rbac:view_roles_tab": {
    "page": "RBAC",
    "uiElement": "Roles Tab",
    "controls": "View roles tab in RBAC",
    "example": "\"Roles\" tab button visibility",
    "category": "View"
  },
  "rbac:view_templates": {
    "page": "RBAC",
    "uiElement": "View templates",
    "controls": "View role templates",
    "example": "templates display/section",
    "category": "View"
  },
  "rbac:view_templates_tab": {
    "page": "RBAC",
    "uiElement": "Templates Tab",
    "controls": "View templates tab in RBAC",
    "example": "\"Templates\" tab button visibility",
    "category": "View"
  },
  "rbac:view_users": {
    "page": "RBAC",
    "uiElement": "View users",
    "controls": "View users in RBAC context",
    "example": "users display/section",
    "category": "View"
  },
  "rbac:view_users_tab": {
    "page": "RBAC",
    "uiElement": "Users Tab",
    "controls": "View users tab in RBAC",
    "example": "\"Users\" tab button visibility",
    "category": "View"
  },
  "rbac_action:bulk_assign_roles": {
    "page": "RBAC - Actions",
    "uiElement": "Assign Action",
    "controls": "Bulk assign roles to multiple users",
    "example": "\"Assign\" button or dropdown selection",
    "category": "Manage"
  },
  "rbac_action:bulk_revoke_roles": {
    "page": "RBAC - Actions",
    "uiElement": "Revoke Action",
    "controls": "Bulk revoke roles from users",
    "example": "\"Revoke\" or \"Remove\" button",
    "category": "Manage"
  },
  "rbac_action:clear_cache": {
    "page": "RBAC - Actions",
    "uiElement": "Feature",
    "controls": "Clear role hierarchy cache",
    "example": "",
    "category": "General"
  },
  "rbac_action:export_data": {
    "page": "RBAC - Actions",
    "uiElement": "Export DATA Button",
    "controls": "Export RBAC data (roles, permissions, assignments)",
    "example": "\"Export DATA\" button",
    "category": "Data"
  },
  "rbac_action:import_data": {
    "page": "RBAC - Actions",
    "uiElement": "Import Button",
    "controls": "Import RBAC data",
    "example": "\"Import\" button with file upload",
    "category": "Data"
  },
  "rbac_action:view_cache_status": {
    "page": "RBAC - Actions",
    "uiElement": "View cache status",
    "controls": "View cache status",
    "example": "cache_status display/section",
    "category": "View"
  },
  "rbac_advanced:create_custom_permission": {
    "page": "RBAC - Advanced",
    "uiElement": "Create Button",
    "controls": "Create custom permissions",
    "example": "\"+ Create\" or \"+ New rbac_advanced\" button",
    "category": "Create"
  },
  "rbac_advanced:manage_role_hierarchy": {
    "page": "RBAC - Advanced",
    "uiElement": "Manage role hierarchy Button",
    "controls": "Manage role hierarchy levels",
    "example": "\"Manage role_hierarchy\" button/section with full controls",
    "category": "Manage"
  },
  "rbac_advanced:manage_system_roles": {
    "page": "RBAC - Advanced",
    "uiElement": "Manage system roles Button",
    "controls": "Manage system-level roles (super admin only)",
    "example": "\"Manage system_roles\" button/section with full controls",
    "category": "Manage"
  },
  "rbac_advanced:view_permission_dependencies": {
    "page": "RBAC - Advanced",
    "uiElement": "View permission dependencies",
    "controls": "View permission dependencies",
    "example": "permission_dependencies display/section",
    "category": "View"
  },
  "rbac_permission:assign_to_role": {
    "page": "RBAC - Permissions",
    "uiElement": "Assign Action",
    "controls": "Assign permission to role",
    "example": "\"Assign\" button or dropdown selection",
    "category": "Manage"
  },
  "rbac_permission:create": {
    "page": "RBAC - Permissions",
    "uiElement": "Create Button",
    "controls": "Create new permission",
    "example": "\"+ Create\" or \"+ New rbac_permission\" button",
    "category": "Create"
  },
  "rbac_permission:delete": {
    "page": "RBAC - Permissions",
    "uiElement": "Delete Button",
    "controls": "Delete permission",
    "example": "\"Delete\" or \"Remove\" button on card/row",
    "category": "Delete"
  },
  "rbac_permission:edit": {
    "page": "RBAC - Permissions",
    "uiElement": "Edit Edit",
    "controls": "Edit permission details",
    "example": "edit input field (editable vs readonly)",
    "category": "Edit"
  },
  "rbac_permission:filter_by_resource": {
    "page": "RBAC - Permissions",
    "uiElement": "Resource Filter",
    "controls": "Filter permissions by resource",
    "example": "resource filter dropdown",
    "category": "General"
  },
  "rbac_permission:revoke_from_role": {
    "page": "RBAC - Permissions",
    "uiElement": "Revoke Action",
    "controls": "Revoke permission from role",
    "example": "\"Revoke\" or \"Remove\" button",
    "category": "Manage"
  },
  "rbac_permission:search": {
    "page": "RBAC - Permissions",
    "uiElement": "Search Box",
    "controls": "Search permissions",
    "example": "Search input field at top of list/table",
    "category": "General"
  },
  "rbac_permission:view_details": {
    "page": "RBAC - Permissions",
    "uiElement": "Details View",
    "controls": "View permission details",
    "example": "Detail modal or page with full information",
    "category": "View"
  },
  "rbac_permission:view_list": {
    "page": "RBAC - Permissions",
    "uiElement": "List/Table View",
    "controls": "View permissions list",
    "example": "rbac_permission table/grid display",
    "category": "View"
  },
  "rbac_role:clone": {
    "page": "RBAC - Roles",
    "uiElement": "Clone/Copy Button",
    "controls": "Clone existing role",
    "example": "\"Clone\" or \"Duplicate\" button",
    "category": "General"
  },
  "rbac_role:create": {
    "page": "RBAC - Roles",
    "uiElement": "Create Button",
    "controls": "Create new role",
    "example": "\"+ Create\" or \"+ New rbac_role\" button",
    "category": "Create"
  },
  "rbac_role:create_system_role": {
    "page": "RBAC - Roles",
    "uiElement": "Create Button",
    "controls": "Create system-level role (super admin only)",
    "example": "\"+ Create\" or \"+ New rbac_role\" button",
    "category": "Create"
  },
  "rbac_role:delete": {
    "page": "RBAC - Roles",
    "uiElement": "Delete Button",
    "controls": "Delete role",
    "example": "\"Delete\" or \"Remove\" button on card/row",
    "category": "Delete"
  },
  "rbac_role:edit": {
    "page": "RBAC - Roles",
    "uiElement": "Edit Edit",
    "controls": "Edit role details",
    "example": "edit input field (editable vs readonly)",
    "category": "Edit"
  },
  "rbac_role:export": {
    "page": "RBAC - Roles",
    "uiElement": "Export EXPORT Button",
    "controls": "Export role data",
    "example": "\"Export EXPORT\" button",
    "category": "Data"
  },
  "rbac_role:manage_permissions": {
    "page": "RBAC - Roles",
    "uiElement": "Manage permissions Button",
    "controls": "Manage role permissions",
    "example": "\"Manage permissions\" button/section with full controls",
    "category": "Manage"
  },
  "rbac_role:view_details": {
    "page": "RBAC - Roles",
    "uiElement": "Details View",
    "controls": "View role details",
    "example": "Detail modal or page with full information",
    "category": "View"
  },
  "rbac_role:view_list": {
    "page": "RBAC - Roles",
    "uiElement": "List/Table View",
    "controls": "View roles list",
    "example": "rbac_role table/grid display",
    "category": "View"
  },
  "rbac_role:view_users": {
    "page": "RBAC - Roles",
    "uiElement": "View users",
    "controls": "View users assigned to role",
    "example": "users display/section",
    "category": "View"
  },
  "rbac_stats:view_overview": {
    "page": "RBAC - Stats",
    "uiElement": "View overview",
    "controls": "View RBAC statistics overview",
    "example": "overview display/section",
    "category": "View"
  },
  "rbac_stats:view_permission_usage": {
    "page": "RBAC - Stats",
    "uiElement": "View permission usage",
    "controls": "View permission usage stats",
    "example": "permission_usage display/section",
    "category": "View"
  },
  "rbac_stats:view_role_distribution": {
    "page": "RBAC - Stats",
    "uiElement": "View role distribution",
    "controls": "View role distribution chart",
    "example": "role_distribution display/section",
    "category": "View"
  },
  "rbac_template:apply": {
    "page": "RBAC - Templates",
    "uiElement": "Feature",
    "controls": "Apply template to create role",
    "example": "",
    "category": "General"
  },
  "rbac_template:create": {
    "page": "RBAC - Templates",
    "uiElement": "Create Button",
    "controls": "Create role template",
    "example": "\"+ Create\" or \"+ New rbac_template\" button",
    "category": "Create"
  },
  "rbac_template:delete": {
    "page": "RBAC - Templates",
    "uiElement": "Delete Button",
    "controls": "Delete role template",
    "example": "\"Delete\" or \"Remove\" button on card/row",
    "category": "Delete"
  },
  "rbac_template:edit": {
    "page": "RBAC - Templates",
    "uiElement": "Edit Edit",
    "controls": "Edit role template",
    "example": "edit input field (editable vs readonly)",
    "category": "Edit"
  },
  "rbac_template:view_list": {
    "page": "RBAC - Templates",
    "uiElement": "List/Table View",
    "controls": "View role templates",
    "example": "rbac_template table/grid display",
    "category": "View"
  },
  "rbac_user:assign_role": {
    "page": "RBAC - Users",
    "uiElement": "Assign Action",
    "controls": "Assign role to user",
    "example": "\"Assign\" button or dropdown selection",
    "category": "Manage"
  },
  "rbac_user:filter_by_role": {
    "page": "RBAC - Users",
    "uiElement": "Role Filter",
    "controls": "Filter users by role",
    "example": "role filter dropdown",
    "category": "General"
  },
  "rbac_user:filter_by_status": {
    "page": "RBAC - Users",
    "uiElement": "Status Filter",
    "controls": "Filter users by status",
    "example": "status filter dropdown",
    "category": "General"
  },
  "rbac_user:revoke_role": {
    "page": "RBAC - Users",
    "uiElement": "Revoke Action",
    "controls": "Revoke role from user",
    "example": "\"Revoke\" or \"Remove\" button",
    "category": "Manage"
  },
  "rbac_user:search": {
    "page": "RBAC - Users",
    "uiElement": "Search Box",
    "controls": "Search users",
    "example": "Search input field at top of list/table",
    "category": "General"
  },
  "rbac_user:toggle_status": {
    "page": "RBAC - Users",
    "uiElement": "Toggle Button",
    "controls": "Activate/deactivate user",
    "example": "Toggle switch or status button",
    "category": "General"
  },
  "rbac_user:view_details": {
    "page": "RBAC - Users",
    "uiElement": "Details View",
    "controls": "View user details and permissions",
    "example": "Detail modal or page with full information",
    "category": "View"
  },
  "rbac_user:view_list": {
    "page": "RBAC - Users",
    "uiElement": "List/Table View",
    "controls": "View users list",
    "example": "rbac_user table/grid display",
    "category": "View"
  },
  "rbac_user:view_permissions": {
    "page": "RBAC - Users",
    "uiElement": "View permissions",
    "controls": "View user permissions",
    "example": "permissions display/section",
    "category": "View"
  },
  "role:assign": {
    "page": "RBAC",
    "uiElement": "Assign Action",
    "controls": "Assign roles to users",
    "example": "\"Assign\" button or dropdown selection",
    "category": "Manage"
  },
  "role:create": {
    "page": "RBAC",
    "uiElement": "Create Button",
    "controls": "Create custom roles",
    "example": "\"+ Create\" or \"+ New role\" button",
    "category": "Create"
  },
  "role:delete": {
    "page": "RBAC",
    "uiElement": "Delete Button",
    "controls": "Remove custom roles",
    "example": "\"Delete\" or \"Remove\" button on card/row",
    "category": "Delete"
  },
  "role:read": {
    "page": "RBAC",
    "uiElement": "Feature",
    "controls": "View role definitions",
    "example": "",
    "category": "View"
  },
  "role:update": {
    "page": "RBAC",
    "uiElement": "Update Update",
    "controls": "Modify role definitions",
    "example": "Update update form/button",
    "category": "Edit"
  },
  "settings:delete": {
    "page": "Settings",
    "uiElement": "Delete Button",
    "controls": "Delete settings/configurations",
    "example": "\"Delete\" or \"Remove\" button on card/row",
    "category": "Delete"
  },
  "settings:manage_notifications": {
    "page": "Settings",
    "uiElement": "Manage notifications Button",
    "controls": "Manage notification settings",
    "example": "\"Manage notifications\" button/section with full controls",
    "category": "Manage"
  },
  "settings:read": {
    "page": "Settings",
    "uiElement": "Feature",
    "controls": "View settings",
    "example": "",
    "category": "View"
  },
  "settings:update": {
    "page": "Settings",
    "uiElement": "Update Update",
    "controls": "Update settings",
    "example": "Update update form/button",
    "category": "Edit"
  },
  "settings:update_preferences": {
    "page": "Settings",
    "uiElement": "Preferences Update",
    "controls": "Update user preferences",
    "example": "Update preferences form/button",
    "category": "Edit"
  },
  "settings:view_page": {
    "page": "Settings",
    "uiElement": "Page Access",
    "controls": "Access to Settings page",
    "example": "Sidebar link \"Settings\" visibility + page content access",
    "category": "View"
  },
  "subscription:cancel": {
    "page": "Subscription",
    "uiElement": "Feature",
    "controls": "Cancel subscription",
    "example": "",
    "category": "General"
  },
  "subscription:change_plan": {
    "page": "Subscription",
    "uiElement": "Feature",
    "controls": "Change subscription plan",
    "example": "",
    "category": "General"
  },
  "subscription:read": {
    "page": "Subscription",
    "uiElement": "Feature",
    "controls": "View subscription information",
    "example": "",
    "category": "View"
  },
  "subscription:update": {
    "page": "Subscription",
    "uiElement": "Update Update",
    "controls": "Update subscription plan",
    "example": "Update update form/button",
    "category": "Edit"
  },
  "subscription:update_payment_method": {
    "page": "Subscription",
    "uiElement": "Payment_method Update",
    "controls": "Update payment method",
    "example": "Update payment_method form/button",
    "category": "Edit"
  },
  "subscription:view_billing_history": {
    "page": "Subscription",
    "uiElement": "View billing history",
    "controls": "View billing history and invoices",
    "example": "billing_history display/section",
    "category": "View"
  },
  "subscription:view_page": {
    "page": "Subscription",
    "uiElement": "Page Access",
    "controls": "Access to Subscription page",
    "example": "Sidebar link \"Subscription\" visibility + page content access",
    "category": "View"
  },
  "subscription:view_plans": {
    "page": "Subscription",
    "uiElement": "View plans",
    "controls": "View available subscription plans",
    "example": "plans display/section",
    "category": "View"
  },
  "super_admin:edit_tenant": {
    "page": "Super Admin",
    "uiElement": "Tenant Edit",
    "controls": "Edit tenant settings",
    "example": "tenant input field (editable vs readonly)",
    "category": "Edit"
  },
  "super_admin:manage_tenant_status": {
    "page": "Super Admin",
    "uiElement": "Manage tenant status Button",
    "controls": "Activate/deactivate tenants",
    "example": "\"Manage tenant_status\" button/section with full controls",
    "category": "Manage"
  },
  "super_admin:view_dashboard": {
    "page": "Super Admin",
    "uiElement": "View dashboard",
    "controls": "Access super admin dashboard",
    "example": "dashboard display/section",
    "category": "View"
  },
  "super_admin:view_tenant_details": {
    "page": "Super Admin",
    "uiElement": "View tenant details",
    "controls": "View specific tenant details",
    "example": "tenant_details display/section",
    "category": "View"
  },
  "super_admin:view_tenant_users": {
    "page": "Super Admin",
    "uiElement": "View tenant users",
    "controls": "View users in any tenant",
    "example": "tenant_users display/section",
    "category": "View"
  },
  "super_admin:view_tenants": {
    "page": "Super Admin",
    "uiElement": "View tenants",
    "controls": "View all tenants in system",
    "example": "tenants display/section",
    "category": "View"
  },
  "system_settings:read": {
    "page": "Other",
    "uiElement": "Feature",
    "controls": "View system configuration",
    "example": "",
    "category": "View"
  },
  "system_settings:update": {
    "page": "Other",
    "uiElement": "Update Update",
    "controls": "Modify system configuration",
    "example": "Update update form/button",
    "category": "Edit"
  },
  "team:create": {
    "page": "Teams",
    "uiElement": "Create Button",
    "controls": "Create teams",
    "example": "\"+ Create\" or \"+ New team\" button",
    "category": "Create"
  },
  "team:delete": {
    "page": "Teams",
    "uiElement": "Delete Button",
    "controls": "Delete teams",
    "example": "\"Delete\" or \"Remove\" button on card/row",
    "category": "Delete"
  },
  "team:read": {
    "page": "Teams",
    "uiElement": "Feature",
    "controls": "View teams",
    "example": "",
    "category": "View"
  },
  "team:update": {
    "page": "Teams",
    "uiElement": "Update Update",
    "controls": "Update teams",
    "example": "Update update form/button",
    "category": "Edit"
  },
  "tenant_management:activate_tenant": {
    "page": "Tenant Management",
    "uiElement": "Feature",
    "controls": "Activate/reactivate tenants",
    "example": "",
    "category": "General"
  },
  "tenant_management:cancel_tenant_subscription": {
    "page": "Tenant Management",
    "uiElement": "Feature",
    "controls": "Cancel tenant subscription",
    "example": "",
    "category": "General"
  },
  "tenant_management:change_tenant_plan": {
    "page": "Tenant Management",
    "uiElement": "Feature",
    "controls": "Change tenant subscription plan",
    "example": "",
    "category": "General"
  },
  "tenant_management:configure_tenant_domain": {
    "page": "Tenant Management",
    "uiElement": "Feature",
    "controls": "Configure custom domain for tenant",
    "example": "",
    "category": "General"
  },
  "tenant_management:create_tenant": {
    "page": "Tenant Management",
    "uiElement": "Create Button",
    "controls": "Create new tenants",
    "example": "\"+ Create\" or \"+ New tenant_management\" button",
    "category": "Create"
  },
  "tenant_management:delete_tenant": {
    "page": "Tenant Management",
    "uiElement": "Feature",
    "controls": "Delete tenants (soft delete)",
    "example": "",
    "category": "Delete"
  },
  "tenant_management:export_tenant_list": {
    "page": "Tenant Management",
    "uiElement": "Export TENANT_LIST Button",
    "controls": "Export tenant list (CSV, Excel)",
    "example": "\"Export TENANT_LIST\" button",
    "category": "Data"
  },
  "tenant_management:filter_tenants": {
    "page": "Tenant Management",
    "uiElement": "Tenants Filter",
    "controls": "Filter tenants by plan, status, date",
    "example": "tenants filter dropdown",
    "category": "General"
  },
  "tenant_management:generate_tenant_reports": {
    "page": "Tenant Management",
    "uiElement": "Feature",
    "controls": "Generate tenant reports",
    "example": "",
    "category": "General"
  },
  "tenant_management:impersonate_tenant": {
    "page": "Tenant Management",
    "uiElement": "Feature",
    "controls": "Login as tenant admin (super admin only)",
    "example": "",
    "category": "General"
  },
  "tenant_management:manage_tenant_api_keys": {
    "page": "Tenant Management",
    "uiElement": "Manage tenant api keys Button",
    "controls": "Manage tenant API keys",
    "example": "\"Manage tenant_api_keys\" button/section with full controls",
    "category": "Manage"
  },
  "tenant_management:manage_tenant_features": {
    "page": "Tenant Management",
    "uiElement": "Manage tenant features Button",
    "controls": "Enable/disable features for tenant",
    "example": "\"Manage tenant_features\" button/section with full controls",
    "category": "Manage"
  },
  "tenant_management:manage_tenant_limits": {
    "page": "Tenant Management",
    "uiElement": "Manage tenant limits Button",
    "controls": "Set usage limits for tenant",
    "example": "\"Manage tenant_limits\" button/section with full controls",
    "category": "Manage"
  },
  "tenant_management:manage_tenant_organizations": {
    "page": "Tenant Management",
    "uiElement": "Manage tenant organizations Button",
    "controls": "Manage tenant organizations",
    "example": "\"Manage tenant_organizations\" button/section with full controls",
    "category": "Manage"
  },
  "tenant_management:manage_tenant_users": {
    "page": "Tenant Management",
    "uiElement": "Manage tenant users Button",
    "controls": "Add/remove users from tenant",
    "example": "\"Manage tenant_users\" button/section with full controls",
    "category": "Manage"
  },
  "tenant_management:search_tenants": {
    "page": "Tenant Management",
    "uiElement": "Feature",
    "controls": "Search tenants by name, subdomain, email",
    "example": "",
    "category": "General"
  },
  "tenant_management:suspend_tenant": {
    "page": "Tenant Management",
    "uiElement": "Feature",
    "controls": "Suspend/deactivate tenants",
    "example": "",
    "category": "General"
  },
  "tenant_management:update_settings": {
    "page": "Tenant Management",
    "uiElement": "Settings Update",
    "controls": "Manage tenant settings, branding, and configuration",
    "example": "Update settings form/button",
    "category": "Edit"
  },
  "tenant_management:update_tenant": {
    "page": "Tenant Management",
    "uiElement": "Tenant Update",
    "controls": "Update tenant information",
    "example": "Update tenant form/button",
    "category": "Edit"
  },
  "tenant_management:update_tenant_settings": {
    "page": "Tenant Management",
    "uiElement": "Tenant_settings Update",
    "controls": "Update tenant settings and configuration",
    "example": "Update tenant_settings form/button",
    "category": "Edit"
  },
  "tenant_management:view_all_tenants": {
    "page": "Tenant Management",
    "uiElement": "List/Table View",
    "controls": "View all tenants in the system",
    "example": "tenant_management table/grid display",
    "category": "View"
  },
  "tenant_management:view_dashboard": {
    "page": "Tenant Management",
    "uiElement": "View dashboard",
    "controls": "View tenant management dashboard",
    "example": "dashboard display/section",
    "category": "View"
  },
  "tenant_management:view_tenant_analytics": {
    "page": "Tenant Management",
    "uiElement": "View tenant analytics",
    "controls": "View tenant analytics and insights",
    "example": "tenant_analytics display/section",
    "category": "View"
  },
  "tenant_management:view_tenant_audit_logs": {
    "page": "Tenant Management",
    "uiElement": "View tenant audit logs",
    "controls": "View tenant-specific audit logs",
    "example": "tenant_audit_logs display/section",
    "category": "View"
  },
  "tenant_management:view_tenant_billing": {
    "page": "Tenant Management",
    "uiElement": "View tenant billing",
    "controls": "View tenant billing information",
    "example": "tenant_billing display/section",
    "category": "View"
  },
  "tenant_management:view_tenant_details": {
    "page": "Tenant Management",
    "uiElement": "View tenant details",
    "controls": "View detailed tenant information",
    "example": "tenant_details display/section",
    "category": "View"
  },
  "tenant_management:view_tenant_organizations": {
    "page": "Tenant Management",
    "uiElement": "View tenant organizations",
    "controls": "View organizations within tenant",
    "example": "tenant_organizations display/section",
    "category": "View"
  },
  "tenant_management:view_tenant_stats": {
    "page": "Tenant Management",
    "uiElement": "View tenant stats",
    "controls": "View tenant statistics and metrics",
    "example": "tenant_stats display/section",
    "category": "View"
  },
  "tenant_management:view_tenant_subscription": {
    "page": "Tenant Management",
    "uiElement": "View tenant subscription",
    "controls": "View tenant subscription details",
    "example": "tenant_subscription display/section",
    "category": "View"
  },
  "tenant_management:view_tenant_users": {
    "page": "Tenant Management",
    "uiElement": "View tenant users",
    "controls": "View users within a tenant",
    "example": "tenant_users display/section",
    "category": "View"
  },
  "tenant_settings:copy_subdomain_url": {
    "page": "Tenant Settings",
    "uiElement": "Clone/Copy Button",
    "controls": "Copy subdomain URL to clipboard",
    "example": "\"Clone\" or \"Duplicate\" button",
    "category": "General"
  },
  "tenant_settings:edit_accent_color": {
    "page": "Tenant Settings",
    "uiElement": "Accent_color Edit",
    "controls": "Change accent brand color",
    "example": "accent_color input field (editable vs readonly)",
    "category": "Edit"
  },
  "tenant_settings:edit_custom_domain": {
    "page": "Tenant Settings",
    "uiElement": "Custom_domain Edit",
    "controls": "Configure custom domain",
    "example": "custom_domain input field (editable vs readonly)",
    "category": "Edit"
  },
  "tenant_settings:edit_logo": {
    "page": "Tenant Settings",
    "uiElement": "Logo Edit",
    "controls": "Upload and change tenant logo",
    "example": "logo input field (editable vs readonly)",
    "category": "Edit"
  },
  "tenant_settings:edit_name": {
    "page": "Tenant Settings",
    "uiElement": "Name Edit",
    "controls": "Edit tenant name",
    "example": "name input field (editable vs readonly)",
    "category": "Edit"
  },
  "tenant_settings:edit_primary_color": {
    "page": "Tenant Settings",
    "uiElement": "Primary_color Edit",
    "controls": "Change primary brand color",
    "example": "primary_color input field (editable vs readonly)",
    "category": "Edit"
  },
  "tenant_settings:edit_secondary_color": {
    "page": "Tenant Settings",
    "uiElement": "Secondary_color Edit",
    "controls": "Change secondary brand color",
    "example": "secondary_color input field (editable vs readonly)",
    "category": "Edit"
  },
  "tenant_settings:edit_subdomain": {
    "page": "Tenant Settings",
    "uiElement": "Subdomain Edit",
    "controls": "Change tenant subdomain",
    "example": "subdomain input field (editable vs readonly)",
    "category": "Edit"
  },
  "tenant_settings:edit_typography": {
    "page": "Tenant Settings",
    "uiElement": "Typography Edit",
    "controls": "Change font family and typography",
    "example": "typography input field (editable vs readonly)",
    "category": "Edit"
  },
  "tenant_settings:export_settings": {
    "page": "Tenant Settings",
    "uiElement": "Export SETTINGS Button",
    "controls": "Export tenant settings as JSON",
    "example": "\"Export SETTINGS\" button",
    "category": "Data"
  },
  "tenant_settings:import_settings": {
    "page": "Tenant Settings",
    "uiElement": "Import Button",
    "controls": "Import tenant settings from JSON",
    "example": "\"Import\" button with file upload",
    "category": "Data"
  },
  "tenant_settings:reset_to_defaults": {
    "page": "Tenant Settings",
    "uiElement": "Feature",
    "controls": "Reset settings to default values",
    "example": "",
    "category": "General"
  },
  "tenant_settings:save_basic": {
    "page": "Tenant Settings",
    "uiElement": "Save basic Button",
    "controls": "Save basic information changes",
    "example": "\"Save Changes\" button in basic section",
    "category": "General"
  },
  "tenant_settings:save_branding": {
    "page": "Tenant Settings",
    "uiElement": "Save branding Button",
    "controls": "Save branding changes",
    "example": "\"Save Changes\" button in branding section",
    "category": "General"
  },
  "tenant_settings:save_domains": {
    "page": "Tenant Settings",
    "uiElement": "Save domains Button",
    "controls": "Save domain settings",
    "example": "\"Save Changes\" button in domains section",
    "category": "General"
  },
  "tenant_settings:view_basic_info": {
    "page": "Tenant Settings",
    "uiElement": "View basic info",
    "controls": "View basic tenant information",
    "example": "basic_info display/section",
    "category": "View"
  },
  "tenant_settings:view_branding": {
    "page": "Tenant Settings",
    "uiElement": "View branding",
    "controls": "View branding settings",
    "example": "branding display/section",
    "category": "View"
  },
  "tenant_settings:view_domains": {
    "page": "Tenant Settings",
    "uiElement": "View domains",
    "controls": "View domain settings",
    "example": "domains display/section",
    "category": "View"
  },
  "tenant_settings:view_page": {
    "page": "Tenant Settings",
    "uiElement": "Page Access",
    "controls": "Access to Tenant Settings page",
    "example": "Sidebar link \"Tenant Settings\" visibility + page content access",
    "category": "View"
  },
  "tenant_settings:view_status": {
    "page": "Tenant Settings",
    "uiElement": "View status",
    "controls": "View tenant status (active/inactive)",
    "example": "status display/section",
    "category": "View"
  },
  "tenant_settings:view_subscription": {
    "page": "Tenant Settings",
    "uiElement": "View subscription",
    "controls": "View subscription plan",
    "example": "subscription display/section",
    "category": "View"
  },
  "tenant_settings:view_tenant_id": {
    "page": "Tenant Settings",
    "uiElement": "View tenant id",
    "controls": "View organization ID",
    "example": "tenant_id display/section",
    "category": "View"
  },
  "tenant_settings:view_trial_info": {
    "page": "Tenant Settings",
    "uiElement": "View trial info",
    "controls": "View trial end date",
    "example": "trial_info display/section",
    "category": "View"
  },
  "user:activate": {
    "page": "User Management",
    "uiElement": "Feature",
    "controls": "Activate suspended user accounts",
    "example": "",
    "category": "General"
  },
  "user:create": {
    "page": "User Management",
    "uiElement": "Create Button",
    "controls": "Create new user accounts",
    "example": "\"+ Create\" or \"+ New user\" button",
    "category": "Create"
  },
  "user:delete": {
    "page": "User Management",
    "uiElement": "Delete Button",
    "controls": "Remove user accounts",
    "example": "\"Delete\" or \"Remove\" button on card/row",
    "category": "Delete"
  },
  "user:invite": {
    "page": "User Management",
    "uiElement": "Invite Button",
    "controls": "Invite new users",
    "example": "\"+ Invite\" or \"Send Invitation\" button",
    "category": "General"
  },
  "user:read": {
    "page": "User Management",
    "uiElement": "Feature",
    "controls": "View user profiles and information",
    "example": "",
    "category": "View"
  },
  "user:suspend": {
    "page": "User Management",
    "uiElement": "Feature",
    "controls": "Suspend user accounts",
    "example": "",
    "category": "General"
  },
  "user:update": {
    "page": "User Management",
    "uiElement": "Update Update",
    "controls": "Modify user accounts",
    "example": "Update update form/button",
    "category": "Edit"
  },
  "user:update_self": {
    "page": "User Management",
    "uiElement": "Self Update",
    "controls": "Update own user profile",
    "example": "Update self form/button",
    "category": "Edit"
  }
};

// Statistics
export const MAPPING_STATS = {
  totalPermissions: 271,
  byPage: {
  "Admin Panel": 3,
  "Analytics": 2,
  "Audit Logs": 22,
  "Billing": 2,
  "Dashboard": 5,
  "Other": 3,
  "Files": 4,
  "Organizations": 48,
  "Organization Details": 4,
  "Organization Setup": 2,
  "RBAC": 36,
  "Profile": 5,
  "Projects": 4,
  "RBAC - Actions": 6,
  "RBAC - Advanced": 4,
  "RBAC - Permissions": 9,
  "RBAC - Roles": 10,
  "RBAC - Stats": 3,
  "RBAC - Templates": 5,
  "RBAC - Users": 9,
  "Settings": 6,
  "Subscription": 8,
  "Super Admin": 6,
  "Teams": 4,
  "Tenant Management": 30,
  "Tenant Settings": 23,
  "User Management": 8
},
  byCategory: {
  "General": 46,
  "View": 106,
  "Data": 14,
  "Edit": 35,
  "Create": 19,
  "Delete": 18,
  "Manage": 33
},
};
