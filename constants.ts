
import { AcademicDocument } from './types';

export const DEPARTMENTS = [
  "Computer Science",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Mathematics",
  "Physics",
  "Business Administration"
];

export const ISSUE_CATEGORIES = [
  "Academic Grading",
  "Course Registration",
  "Financial Aid",
  "Hostel/Accommodation",
  "Examination Issues",
  "Project Supervision",
  "Other Administrative"
];

const DEFAULT_HASH = "809804c7760971a8120e2311654637d4573887c97561917f8b2d4957e87b749d";

export const MOCK_USERS = [
  { id: '1', name: 'Talim', email: 'student@uni.edu', role: 'STUDENT', department: 'Computer Science', passwordHash: DEFAULT_HASH },
  { id: '2', name: 'Dr. Sarah Smith', email: 'lecturer@uni.edu', role: 'LECTURER', department: 'Computer Science', passwordHash: DEFAULT_HASH },
  { id: '3', name: 'Prof. Richard Roe', email: 'hod@uni.edu', role: 'HEAD_OF_DEPARTMENT', department: 'Computer Science', passwordHash: DEFAULT_HASH },
  { id: '4', name: 'Dr. Emily Dean', email: 'dean@uni.edu', role: 'DEAN', department: 'Faculty of Science', passwordHash: DEFAULT_HASH },
  { id: '5', name: 'Ernest', email: 'admin@uni.edu', role: 'ADMIN', department: 'IT Services', passwordHash: DEFAULT_HASH },
];

export const INITIAL_ISSUES = [
  {
    id: '1',
    studentId: '1',
    studentName: 'Talim',
    title: 'Portal Login Failure',
    description: 'Cannot access student dashboard since yesterday.',
    category: 'Other Administrative',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    assignedName: 'Dr. Sarah Smith',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    comments: []
  }
];

export const INITIAL_DOCUMENTS: AcademicDocument[] = [
  {
    id: 'doc1',
    name: 'Academic Transcript 2024.pdf',
    type: 'PDF',
    category: 'TRANSCRIPT',
    uploadedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    ownerId: '1',
    size: '1.2 MB',
    summary: 'Comprehensive record of academic performance for the 2023-2024 session, showing a CGPA of 3.82.'
  },
  {
    id: 'doc2',
    name: 'Neural Networks Research.docx',
    type: 'DOCX',
    category: 'RESEARCH',
    uploadedAt: new Date().toISOString(),
    ownerId: '1',
    size: '4.5 MB'
  }
];

export const INITIAL_APPOINTMENTS = [
  {
    id: '1',
    title: 'Project Thesis Discussion',
    studentId: '1',
    facultyId: '2',
    studentName: 'Talim',
    facultyName: 'Dr. Sarah Smith',
    startTime: new Date(Date.now() + 86400000).toISOString(),
    endTime: new Date(Date.now() + 88200000).toISOString(),
    status: 'ACCEPTED',
    meetingLink: 'https://meet.google.com/abc-defg-hij'
  }
];

export const INITIAL_NOTICES = [
  {
    id: 'n1',
    authorId: '4',
    authorName: 'Dr. Emily Dean',
    title: 'Q3 Examination Protocol',
    content: 'All faculty members are required to submit final examination drafts via the secure node by Friday.',
    category: 'URGENT',
    timestamp: new Date().toISOString()
  }
];
