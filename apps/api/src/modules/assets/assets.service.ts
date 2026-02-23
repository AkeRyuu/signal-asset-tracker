import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Brackets } from 'typeorm';
import { Asset, AssetAssignment, Tag } from '../../entities';
import { AssignType } from '@sat/shared';

@Injectable()
export class AssetsService {
  constructor(
    @InjectRepository(Asset) private assetRepo: Repository<Asset>,
    @InjectRepository(AssetAssignment) private assignmentRepo: Repository<AssetAssignment>,
    @InjectRepository(Tag) private tagRepo: Repository<Tag>,
  ) {}

  async findAll(filters: {
    search?: string;
    categoryId?: string;
    tagIds?: string[];
    assignedToPersonId?: string;
    assignedToPositionId?: string;
    condition?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 25;
    const sortBy = filters.sortBy || 'a.name';
    const sortOrder = filters.sortOrder || 'ASC';

    const qb = this.assetRepo.createQueryBuilder('a')
      .leftJoinAndSelect('a.category', 'cat')
      .leftJoinAndSelect('a.tags', 'tag')
      .leftJoin('a.assignments', 'aa', 'aa.unassignedAt IS NULL')
      .addSelect(['aa.id', 'aa.assignType', 'aa.assignedToId', 'aa.assignedAt', 'aa.notes']);

    // Join staff/position for display
    qb.leftJoin('staff_members', 'sm', 'aa.assignType = :person AND aa.assignedToId = sm.id', { person: 'person' })
      .addSelect(['sm.id', 'sm.lastName', 'sm.firstName', 'sm.middleName', 'sm.rank']);
    qb.leftJoin('positions', 'pos', 'aa.assignType = :position AND aa.assignedToId = pos.id', { position: 'position' })
      .addSelect(['pos.id', 'pos.title', 'pos.unit']);

    if (filters.search) {
      qb.andWhere(new Brackets(sub => {
        sub.where('a.name ILIKE :q', { q: `%${filters.search}%` })
          .orWhere('a.serialNumber ILIKE :q', { q: `%${filters.search}%` })
          .orWhere('a.inventoryNumber ILIKE :q', { q: `%${filters.search}%` });
      }));
    }

    if (filters.categoryId) {
      qb.andWhere('a.categoryId = :catId', { catId: filters.categoryId });
    }

    if (filters.condition) {
      qb.andWhere('a.condition = :condition', { condition: filters.condition });
    }

    if (filters.tagIds?.length) {
      qb.andWhere('tag.id IN (:...tagIds)', { tagIds: filters.tagIds });
    }

    if (filters.assignedToPersonId) {
      qb.andWhere('aa.assignType = :pt AND aa.assignedToId = :pid AND aa.unassignedAt IS NULL',
        { pt: AssignType.PERSON, pid: filters.assignedToPersonId });
    }

    if (filters.assignedToPositionId) {
      qb.andWhere('aa.assignType = :post AND aa.assignedToId = :posid AND aa.unassignedAt IS NULL',
        { post: AssignType.POSITION, posid: filters.assignedToPositionId });
    }

    if (filters.dateFrom) {
      qb.andWhere('aa.assignedAt >= :from', { from: filters.dateFrom });
    }
    if (filters.dateTo) {
      qb.andWhere('aa.assignedAt <= :to', { to: filters.dateTo });
    }

    const validSorts = ['a.name', 'a.serialNumber', 'a.inventoryNumber', 'a.condition', 'a.createdAt', 'cat.name'];
    const actualSort = validSorts.includes(sortBy) ? sortBy : 'a.name';
    qb.orderBy(actualSort, sortOrder === 'DESC' ? 'DESC' : 'ASC');

    const [data, total] = await qb.skip((page - 1) * limit).take(limit).getManyAndCount();

    // Load active assignments with related entities for each asset
    const assetIds = data.map(a => a.id);
    let assignmentMap = new Map<string, any>();
    if (assetIds.length) {
      const activeAssignments = await this.assignmentRepo
        .createQueryBuilder('aa')
        .where('aa.assetId IN (:...ids)', { ids: assetIds })
        .andWhere('aa.unassignedAt IS NULL')
        .getMany();

      for (const aa of activeAssignments) {
        assignmentMap.set(aa.assetId, aa);
      }
    }

    const result = data.map(asset => ({
      ...asset,
      activeAssignment: assignmentMap.get(asset.id) || null,
    }));

    return { data: result, total, page, limit };
  }

  async findOne(id: string) {
    const asset = await this.assetRepo.findOne({
      where: { id },
      relations: ['category', 'tags', 'assignments'],
    });
    if (!asset) throw new NotFoundException('Майно не знайдено');

    // Sort assignments by date descending
    asset.assignments?.sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime());

    return asset;
  }

  async create(dto: any) {
    const { tagIds, ...rest } = dto;
    const asset = new Asset();
    Object.assign(asset, rest);

    if (tagIds?.length) {
      asset.tags = await this.tagRepo.findBy({ id: In(tagIds) });
    }

    const saved = await this.assetRepo.save(asset);
    return this.findOne(saved.id);
  }

  async update(id: string, dto: any) {
    const asset = await this.findOne(id);
    const { tagIds, ...rest } = dto;

    Object.assign(asset, rest);

    if (tagIds !== undefined) {
      asset.tags = tagIds.length ? await this.tagRepo.findBy({ id: In(tagIds) }) : [];
    }

    await this.assetRepo.save(asset);
    return this.findOne(id);
  }

  async remove(id: string) {
    const asset = await this.findOne(id);
    await this.assetRepo.remove(asset);
  }

  async assign(assetId: string, dto: { assignType: AssignType; assignedToId: string; notes?: string }, userId: string) {
    // Close any active assignment for this asset
    await this.assignmentRepo
      .createQueryBuilder()
      .update()
      .set({ unassignedAt: new Date() })
      .where('assetId = :assetId AND unassignedAt IS NULL', { assetId })
      .execute();

    // Create new assignment
    const assignment = this.assignmentRepo.create({
      assetId,
      assignType: dto.assignType,
      assignedToId: dto.assignedToId,
      assignedAt: new Date(),
      assignedByUserId: userId,
      notes: dto.notes || '',
    });

    await this.assignmentRepo.save(assignment);
    return this.findOne(assetId);
  }

  async unassign(assetId: string, userId: string) {
    await this.assignmentRepo
      .createQueryBuilder()
      .update()
      .set({ unassignedAt: new Date() })
      .where('assetId = :assetId AND unassignedAt IS NULL', { assetId })
      .execute();

    return this.findOne(assetId);
  }

  async findByStaffMember(staffId: string) {
    return this.assignmentRepo
      .createQueryBuilder('aa')
      .leftJoinAndSelect('aa.asset', 'asset')
      .leftJoinAndSelect('asset.category', 'cat')
      .leftJoinAndSelect('asset.tags', 'tag')
      .where('aa.assignType = :type', { type: AssignType.PERSON })
      .andWhere('aa.assignedToId = :id', { id: staffId })
      .andWhere('aa.unassignedAt IS NULL')
      .getMany();
  }

  async findByPosition(positionId: string) {
    return this.assignmentRepo
      .createQueryBuilder('aa')
      .leftJoinAndSelect('aa.asset', 'asset')
      .leftJoinAndSelect('asset.category', 'cat')
      .leftJoinAndSelect('asset.tags', 'tag')
      .where('aa.assignType = :type', { type: AssignType.POSITION })
      .andWhere('aa.assignedToId = :id', { id: positionId })
      .andWhere('aa.unassignedAt IS NULL')
      .getMany();
  }
}
