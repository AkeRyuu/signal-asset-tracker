import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Position, StaffMember } from '../../entities';

@Injectable()
export class PositionsService {
  constructor(
    @InjectRepository(Position) private positionRepo: Repository<Position>,
    @InjectRepository(StaffMember) private staffRepo: Repository<StaffMember>,
  ) {}

  async findAll(search?: string, page = 1, limit = 25) {
    const qb = this.positionRepo.createQueryBuilder('p')
      .leftJoinAndSelect('p.currentPerson', 's')
      .orderBy('p.title', 'ASC');

    if (search) {
      qb.where('p.title ILIKE :q OR p.unit ILIKE :q', { q: `%${search}%` });
    }

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const position = await this.positionRepo.findOne({
      where: { id },
      relations: ['currentPerson'],
    });
    if (!position) throw new NotFoundException('Посаду не знайдено');
    return position;
  }

  async create(dto: Partial<Position>) {
    const position = this.positionRepo.create(dto);
    const saved = await this.positionRepo.save(position);

    if (dto.currentPersonId) {
      await this.syncStaffLink(saved.id, dto.currentPersonId);
    }

    return this.findOne(saved.id);
  }

  async update(id: string, dto: Partial<Position>) {
    const position = await this.findOne(id);
    const oldPersonId = position.currentPersonId;
    const newPersonId = dto.currentPersonId;

    Object.assign(position, dto);
    await this.positionRepo.save(position);

    if (newPersonId !== undefined && newPersonId !== oldPersonId) {
      if (oldPersonId) {
        await this.staffRepo.update(oldPersonId, { currentPositionId: null });
      }
      if (newPersonId) {
        await this.syncStaffLink(id, newPersonId);
      }
    }

    return this.findOne(id);
  }

  async remove(id: string) {
    const position = await this.findOne(id);
    if (position.currentPersonId) {
      await this.staffRepo.update(position.currentPersonId, { currentPositionId: null });
    }
    await this.positionRepo.remove(position);
  }

  private async syncStaffLink(positionId: string, staffId: string) {
    await this.positionRepo
      .createQueryBuilder()
      .update()
      .set({ currentPersonId: null })
      .where('currentPersonId = :staffId AND id != :positionId', { staffId, positionId })
      .execute();

    await this.staffRepo.update(staffId, { currentPositionId: positionId });
    await this.positionRepo.update(positionId, { currentPersonId: staffId });
  }
}
