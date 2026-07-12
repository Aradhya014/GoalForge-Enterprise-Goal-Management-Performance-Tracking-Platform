// src/types/index.ts

export type Role = 'EMPLOYEE' | 'MANAGER' | 'ADMIN';
export type UomType = 'MIN' | 'MAX' | 'TIMELINE' | 'ZERO';
export type GoalStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REWORK_REQUESTED' | 'LOCKED';
export type ProgressStatus = 'NOT_STARTED' | 'ON_TRACK' | 'COMPLETED' | 'AT_RISK';
export type CheckinPeriod = 'GOAL_SETTING' | 'Q1' | 'Q2' | 'Q3' | 'Q4_ANNUAL';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  department?: string;
  managerId?: string;
  manager?: { id: string; name: string; email: string };
  _count?: { directReports: number };
}

export interface GoalCycle {
  id: string;
  year: number;
  name: string;
  isActive: boolean;
  settingOpen: string;
  settingClose: string;
}

export interface Achievement {
  id: string;
  goalId: string;
  period: CheckinPeriod;
  actualValue?: number;
  completionDate?: string;
  progressStatus: ProgressStatus;
  computedScore?: number;
  notes?: string;
  submittedAt?: string;
  comments?: CheckinComment[];
}

export interface CheckinComment {
  id: string;
  achievementId: string;
  authorId: string;
  comment: string;
  createdAt: string;
  author: { name: string; role: Role };
}

export interface Goal {
  id: string;
  employeeId: string;
  managerId?: string;
  cycleId: string;
  thrustArea: string;
  title: string;
  description?: string;
  uomType: UomType;
  targetValue: number;
  targetDate?: string;
  weightage: number;
  status: GoalStatus;
  isShared: boolean;
  lockedAt?: string;
  createdAt: string;
  updatedAt: string;
  employee?: Pick<User, 'id' | 'name' | 'email'>;
  cycle?: Pick<GoalCycle, 'name' | 'year'>;
  achievements: Achievement[];
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}