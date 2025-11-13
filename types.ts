
export enum UserRole {
  ADMIN = 'admin',
  PROFESSOR = 'professor',
  STUDENT = 'student',
}

export enum UserStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  photo: string;
  role: UserRole;
  status: UserStatus;
  password?: string;
  levelId?: string;
  branchId?: string;
  professorIds?: string[]; // For students
  subjects?: string[]; // For professors
}

export interface Level {
  id: string;
  name: string;
}

export interface Branch {
  id: string;
  name: string;
}

export interface Room {
  id: string;
  number: string;
  pavilion: string;
  photo: string;
}

export interface Subject {
    id: string;
    name: string;
    professorId: string;
    levelId: string;
    coefficient: number;
}

export interface Course {
  id: string;
  title: string;
  content: string;
  day: string;
  time: string;
  roomId: string;
  subjectId: string;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  score: number; // on 20
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  authorId: string; // professorId
}
