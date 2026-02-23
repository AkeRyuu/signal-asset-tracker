export enum Role {
  CLIENT = 'client',
  OPERATOR = 'operator',
  ADMIN = 'admin',
}

export enum AssignType {
  PERSON = 'person',
  POSITION = 'position',
}

export enum AssetCondition {
  SERVICEABLE = 'serviceable',
  LIMITED = 'limited',
  UNSERVICEABLE = 'unserviceable',
}

export enum AuditAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  IMPORT = 'import',
  ASSIGN = 'assign',
  UNASSIGN = 'unassign',
}
