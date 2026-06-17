import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from './entities/student.entity';
import { ClassesService } from '../classes/classes.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private readonly repo: Repository<Student>,
    private readonly classesService: ClassesService,
  ) {}

  async findAllByClass(classId: string, teacherId: string) {
    await this.classesService.findOne(classId, teacherId);
    return this.repo.find({
      where: { classId },
      order: { lastName: 'ASC', firstName: 'ASC' },
    });
  }

  async findOne(id: string, teacherId: string) {
    const student = await this.repo.findOne({
      where: { id },
      relations: ['class'],
    });
    if (!student) throw new NotFoundException('התלמיד לא נמצא');
    if (student.class.teacherId !== teacherId) throw new ForbiddenException();
    return student;
  }

  async create(dto: CreateStudentDto, teacherId: string) {
    await this.classesService.findOne(dto.classId, teacherId);

    const existing = await this.repo.findOneBy({ studentId: dto.studentId });
    if (existing) {
      throw new ConflictException('תעודת הזהות כבר קיימת במערכת');
    }

    const student = this.repo.create(dto);
    return this.repo.save(student);
  }

  async update(id: string, dto: UpdateStudentDto, teacherId: string) {
    const student = await this.findOne(id, teacherId);

    if (dto.studentId && dto.studentId !== student.studentId) {
      const existing = await this.repo.findOneBy({ studentId: dto.studentId });
      if (existing) throw new ConflictException('תעודת הזהות כבר קיימת במערכת');
    }

    Object.assign(student, dto);
    return this.repo.save(student);
  }

  async remove(id: string, teacherId: string) {
    const student = await this.findOne(id, teacherId);
    await this.repo.remove(student);
  }
}
