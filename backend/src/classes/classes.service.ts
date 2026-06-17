import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Class } from './entities/class.entity';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';

@Injectable()
export class ClassesService {
  constructor(
    @InjectRepository(Class)
    private readonly repo: Repository<Class>,
  ) {}

  findAll(teacherId: string) {
    return this.repo
      .createQueryBuilder('c')
      .where('c.teacherId = :teacherId', { teacherId })
      .loadRelationCountAndMap('c.studentCount', 'c.students')
      .orderBy('c.createdAt', 'DESC')
      .getMany();
  }

  async findOne(id: string, teacherId: string) {
    const cls = await this.repo.findOne({
      where: { id },
      relations: ['students'],
    });
    if (!cls) throw new NotFoundException('הכיתה לא נמצאה');
    if (cls.teacherId !== teacherId) throw new ForbiddenException();
    return cls;
  }

  async create(dto: CreateClassDto, teacherId: string) {
    const cls = this.repo.create({ ...dto, teacherId });
    return this.repo.save(cls);
  }

  async update(id: string, dto: UpdateClassDto, teacherId: string) {
    const cls = await this.findOne(id, teacherId);
    Object.assign(cls, dto);
    return this.repo.save(cls);
  }

  async remove(id: string, teacherId: string) {
    const cls = await this.findOne(id, teacherId);
    await this.repo.remove(cls);
  }
}
