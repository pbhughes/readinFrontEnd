export interface Personnel {
  id: number;
  name: string;
  rank: string;
  organization: string;
  clearanceLevel: string;
  isActive: boolean;
  phone?: string;
  countryCode?: string;
  emailAddress?: string;
}

export interface PersonnelDto {
  name: string;
  rank: string;
  organization: string;
  clearanceLevel: string;
  phone?: string;
  countryCode?: string;
  emailAddress?: string;
}

export interface Project {
  id: number;
  name: string;
  codeWord: string;
  classificationLevel: string;
  description: string;
}

export interface ProjectDto {
  name: string;
  codeWord: string;
  classificationLevel: string;
  description: string;
}

export interface ReadIn {
  id: number;
  personnelId: number;
  projectId: number;
  readInDate: string;
  readOutDate: string | null;
  authorizedBy: string;
  notes: string;
  personnel?: Personnel;
  project?: Project;
}

export interface ReadInDto {
  personnelId: number;
  projectId: number;
  authorizedBy: string;
  notes: string;
}

export interface ReadOutDto {
  authorizedBy: string;
  notes: string;
}

export interface ChatMessage {
  id: number;
  projectId: number;
  personnelId: number;
  message: string;
  sentAt: string;
  personnel?: Personnel;
}

export interface ChatMessageDto {
  personnelId: number;
  message: string;
}

export interface AuditLog {
  id: number;
  timestamp: string;
  action: string;
  entityType: string;
  entityId: number;
  performedBy: string;
  details: string;
}

export interface InviteRequest {
  email: string;
  name: string;
}

export interface UserInfo {
  sub?: string;
  email?: string;
  name?: string;
  phone_number?: string;
  permissions: string[];
  isAdmin: boolean;
  isViewer: boolean;
}
