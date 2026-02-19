
export enum UserRole {
  STUDENT = 'STUDENT',
  LECTURER = 'LECTURER',
  HOD = 'HEAD_OF_DEPARTMENT',
  DEAN = 'DEAN',
  ADMIN = 'ADMIN'
}

export enum IssueStatus {
  SUBMITTED = 'SUBMITTED',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED'
}

export enum IssuePriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum AuditAction {
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  USER_PROVISIONED = 'USER_PROVISIONED',
  USER_DELETED = 'USER_DELETED',
  ISSUE_CREATED = 'ISSUE_CREATED',
  ISSUE_UPDATED = 'ISSUE_UPDATED',
  ISSUE_COMMENTED = 'ISSUE_COMMENTED',
  NOTICE_BROADCAST = 'NOTICE_BROADCAST',
  APPOINTMENT_BOOKED = 'APPOINTMENT_BOOKED',
  VAULT_ACCESS = 'VAULT_ACCESS'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatar?: string;
  passwordHash?: string;
  lastLogin?: string;
}

export interface Issue {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  description: string;
  category: string;
  priority: IssuePriority;
  status: IssueStatus;
  assignedTo?: string; // Faculty ID
  assignedName?: string;
  createdAt: string;
  updatedAt: string;
  comments: Comment[];
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: string;
}

export interface Appointment {
  id: string;
  title: string;
  studentId: string;
  facultyId: string;
  studentName: string;
  facultyName: string;
  startTime: string;
  endTime: string;
  status: 'PENDING' | 'ACCEPTED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED';
  meetingLink?: string;
}

export interface Notice {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  category: 'URGENT' | 'ACADEMIC' | 'GENERAL';
  timestamp: string;
}

export interface AcademicDocument {
  id: string;
  name: string;
  type: 'PDF' | 'DOCX' | 'IMAGE';
  category: 'TRANSCRIPT' | 'CERTIFICATE' | 'RESEARCH' | 'ASSIGNMENT';
  uploadedAt: string;
  ownerId: string;
  size: string;
  summary?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: AuditAction;
  targetId?: string;
  targetName?: string;
  description: string;
  metadata?: any;
}
