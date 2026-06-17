import { Student } from './student.model';

export interface SchoolClass {
  id: string;
  name: string;
  schoolYear?: string;
  teacherId: string;
  studentCount?: number;
  students?: Student[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateClassDto {
  name: string;
  schoolYear?: string;
}
