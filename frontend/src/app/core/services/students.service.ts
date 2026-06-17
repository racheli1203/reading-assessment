import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Student, CreateStudentDto } from '../models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentsService {
  private readonly API = '/api/students';

  constructor(private http: HttpClient) {}

  getByClass(classId: string) {
    return this.http.get<Student[]>(`${this.API}?classId=${classId}`);
  }

  getOne(id: string) {
    return this.http.get<Student>(`${this.API}/${id}`);
  }

  create(dto: CreateStudentDto) {
    return this.http.post<Student>(this.API, dto);
  }

  update(id: string, dto: Partial<CreateStudentDto>) {
    return this.http.patch<Student>(`${this.API}/${id}`, dto);
  }

  delete(id: string) {
    return this.http.delete<void>(`${this.API}/${id}`);
  }
}
