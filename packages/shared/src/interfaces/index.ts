import { Role, AssignType, AssetCondition, AuditAction } from '../enums/index';

export interface IUser {
  id: string;
  login: string;
  role: Role;
  displayName: string;
  isActive: boolean;
  createdAt: Date;
}

export interface IStaffMember {
  id: string;
  lastName: string;
  firstName: string;
  middleName: string;
  rank: string;
  currentPositionId: string | null;
  notes: string;
  createdAt: Date;
}

export interface IPosition {
  id: string;
  title: string;
  unit: string;
  currentPersonId: string | null;
  staffListRef: string;
  createdAt: Date;
}

export interface ICategory {
  id: string;
  name: string;
  parentId: string | null;
  description: string;
  sortOrder: number;
}

export interface ITag {
  id: string;
  name: string;
}

export interface IAsset {
  id: string;
  name: string;
  serialNumber: string;
  inventoryNumber: string;
  categoryId: string | null;
  quantity: number;
  unitOfMeasure: string;
  condition: AssetCondition;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAssetAssignment {
  id: string;
  assetId: string;
  assignType: AssignType;
  assignedToId: string;
  assignedAt: Date;
  unassignedAt: Date | null;
  assignedByUserId: string;
  notes: string;
}

export interface IAuditLog {
  id: string;
  entityType: string;
  entityId: string;
  action: AuditAction;
  changes: Record<string, any>;
  userId: string;
  timestamp: Date;
  metadata: Record<string, any>;
}
