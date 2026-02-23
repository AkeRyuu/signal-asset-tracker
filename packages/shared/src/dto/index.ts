import { Role, AssignType, AssetCondition } from '../enums/index';

// Auth
export interface LoginDto {
  login: string;
  password: string;
}

export interface LoginResponseDto {
  accessToken: string;
}

export interface ProfileDto {
  id: string;
  login: string;
  role: Role;
  displayName: string;
}

// Users
export interface CreateUserDto {
  login: string;
  password: string;
  role: Role;
  displayName: string;
}

export interface UpdateUserDto {
  password?: string;
  role?: Role;
  displayName?: string;
  isActive?: boolean;
}

// Staff
export interface CreateStaffDto {
  lastName: string;
  firstName: string;
  middleName?: string;
  rank?: string;
  currentPositionId?: string;
  notes?: string;
}

export interface UpdateStaffDto {
  lastName?: string;
  firstName?: string;
  middleName?: string;
  rank?: string;
  currentPositionId?: string | null;
  notes?: string;
}

// Positions
export interface CreatePositionDto {
  title: string;
  unit?: string;
  currentPersonId?: string;
  staffListRef?: string;
}

export interface UpdatePositionDto {
  title?: string;
  unit?: string;
  currentPersonId?: string | null;
  staffListRef?: string;
}

// Categories
export interface CreateCategoryDto {
  name: string;
  parentId?: string;
  description?: string;
  sortOrder?: number;
}

export interface UpdateCategoryDto {
  name?: string;
  parentId?: string | null;
  description?: string;
  sortOrder?: number;
}

// Tags
export interface CreateTagDto {
  name: string;
}

// Assets
export interface CreateAssetDto {
  name: string;
  serialNumber?: string;
  inventoryNumber?: string;
  categoryId?: string;
  quantity?: number;
  unitOfMeasure?: string;
  condition?: AssetCondition;
  notes?: string;
  tagIds?: string[];
}

export interface UpdateAssetDto {
  name?: string;
  serialNumber?: string;
  inventoryNumber?: string;
  categoryId?: string | null;
  quantity?: number;
  unitOfMeasure?: string;
  condition?: AssetCondition;
  notes?: string;
  tagIds?: string[];
}

// Assignments
export interface AssignAssetDto {
  assignType: AssignType;
  assignedToId: string;
  notes?: string;
}

// Filters
export interface AssetFilterDto {
  search?: string;
  categoryId?: string;
  tagIds?: string[];
  assignedToPersonId?: string;
  assignedToPositionId?: string;
  condition?: AssetCondition;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedResponseDto<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
