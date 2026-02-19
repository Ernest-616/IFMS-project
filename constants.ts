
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
  },
  {
    id: '2',
    studentId: '102',
    studentName: 'Emma Watson',
    title: 'Missing Grade for CS101 Lab',
    description: 'Lab 4 grade is not reflecting on the portal.',
    category: 'Academic Grading',
    priority: 'MEDIUM',
    status: 'SUBMITTED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    comments: []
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
  },
  {
    id: 'n2',
    authorId: '3',
    authorName: 'Prof. Richard Roe',
    title: 'Research Grant Applications Open',
    content: 'The departmental board is now accepting applications for the 2025 AI Research Fellowship.',
    category: 'ACADEMIC',
    timestamp: new Date(Date.now() - 86400000).toISOString()
  }
];
