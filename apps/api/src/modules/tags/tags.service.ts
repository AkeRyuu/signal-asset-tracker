import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from '../../entities';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag) private tagRepo: Repository<Tag>,
  ) {}

  async findAll() {
    return this.tagRepo.find({ order: { name: 'ASC' } });
  }

  async create(dto: { name: string }) {
    const tag = this.tagRepo.create(dto);
    return this.tagRepo.save(tag);
  }

  async remove(id: string) {
    const tag = await this.tagRepo.findOne({ where: { id } });
    if (!tag) throw new NotFoundException('Тег не знайдено');
    await this.tagRepo.remove(tag);
  }
}
