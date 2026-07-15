export const PERMISSIONS = [
  "create_workspace",
  "delete_workspace",
  "update_workspace",
  "view_workspace",

  "invite_member",
  "view_invited_members",
  "cancel_invite",
  "resend_invite",
  "remove_member",
  "update_member_role",
  "view_members",
  

  "create_role",
  "update_role",
  "delete_role",
  "view_roles",

  "create_task",
  "update_task",
  "delete_task",
  "view_task",
  "assign_task",

  "view_workspace_members",
  "manage_members_role",
  "remove_member",

  "send_message",
  "view_message",

  
] as const;

export type Permission = typeof PERMISSIONS[number];
//Why as const (VERY IMPORTANT)

//This makes it:

//👉 readonly + type-safe