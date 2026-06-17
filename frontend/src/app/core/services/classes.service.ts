import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SchoolClass, CreateClassDto } from '../models/class.model';

@Injectable({ providedIn: 'root' })
export class ClassesService {
  private readonly API = '/api/classes';

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<SchoolClass[]>(this.API);
  }

  getOne(id: string) {
    return this.http.get<SchoolClass>(`${this.API}/${id}`);
  }

  create(dto: CreateClassDto) {
    return this.http.post<SchoolClass>(this.API, dto);
  }

  update(id: string, dto: Partial<CreateClassDto>) {
    return this.http.patch<SchoolClass>(`${this.API}/${id}`, dto);
  }

  delete(id: string) {
    return this.http.delete<void>(`${this.API}/${id}`);
  }
}
