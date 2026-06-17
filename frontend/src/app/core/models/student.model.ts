import { SchoolClass } from './class.model';

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentId: string;
  birthDate?: string;
  classId: string;
  class?: SchoolClass;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStudentDto {
  firstName: string;
  lastName: string;
  studentId: string;
  birthDate?: string;
  classId: string;
}
