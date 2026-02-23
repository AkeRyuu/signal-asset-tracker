import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, ILike } from 'typeorm';
import { StaffMember, Position } from '../../entities';

@Injectable()
export class StaffService {
  constructor(
    @InjectRepository(StaffMember) private staffRepo: Repository<StaffMember>,
    @InjectRepository(Position) private positionRepo: Repository<Position>,
    private dataSource: DataSource,
  ) {}

  async findAll(search?: string, page = 1, limit = 25) {
    const qb = this.staffRepo.createQueryBuilder('s')
      .leftJoinAndSelect('s.currentPosition', 'p')
      .orderBy('s.lastName', 'ASC');

    if (search) {
      qb.where(
        's.lastName ILIKE :q OR s.firstName ILIKE :q OR s.middleName ILIKE :q OR s.rank ILIKE :q',
        { q: `%${search}%` },
      );
    }

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const staff = await this.staffRepo.findOne({
      where: { id },
      relations: ['currentPosition'],
    });
    if (!staff) throw new NotFoundException('Особу не знайдено');
    return staff;
  }

  async create(dto: Partial<StaffMember>) {
    const staff = this.staffRepo.create(dto);
    const saved = await this.staffRepo.save(staff);

    if (dto.currentPositionId) {
      await this.syncPositionLink(saved.id, dto.currentPositionId);
    }

    return this.findOne(saved.id);
  }

  async update(id: string, dto: Partial<StaffMember>) {
    const staff = await this.findOne(id);

    // If position changed, need to sync
    const oldPositionId = staff.currentPositionId;
    const newPositionId = dto.currentPositionId;

    Object.assign(staff, dto);
    await this.staffRepo.save(staff);

    if (newPositionId !== undefined && newPositionId !== oldPositionId) {
      // Clear old position link
      if (oldPositionId) {
        await this.positionRepo.update(oldPositionId, { currentPersonId: null });
      }
      // Set new position link
      if (newPositionId) {
        await this.syncPositionLink(id, newPositionId);
      }
    }

    return this.findOne(id);
  }

  async remove(id: string) {
    const staff = await this.findOne(id);
    if (staff.currentPositionId) {
      await this.positionRepo.update(staff.currentPositionId, { currentPersonId: null });
    }
    await this.staffRepo.remove(staff);
  }

  private async syncPositionLink(staffId: string, positionId: string) {
    // Clear anyone else on that position
    await this.staffRepo
      .createQueryBuilder()
      .update()
      .set({ currentPositionId: null })
      .where('currentPositionId = :positionId AND id != :staffId', { positionId, staffId })
      .execute();

    await this.positionRepo.update(positionId, { currentPersonId: staffId });
    await this.staffRepo.update(staffId, { currentPositionId: positionId });
  }
}
