import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../../entities';
import { AuditAction } from '@sat/shared';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog) private auditRepo: Repository<AuditLog>,
  ) {}

  async log(params: {
    entityType: string;
    entityId: string;
    action: AuditAction;
    changes?: Record<string, any>;
    userId?: string;
    metadata?: Record<string, any>;
  }) {
    const entry = this.auditRepo.create({
      entityType: params.entityType,
      entityId: params.entityId,
      action: params.action,
      changes: params.changes || {},
      userId: params.userId,
      metadata: params.metadata || {},
      timestamp: new Date(),
    });
    return this.auditRepo.save(entry);
  }

  async findAll(filters: {
    entityType?: string;
    action?: string;
    userId?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 25;

    const qb = this.auditRepo.createQueryBuilder('a')
      .leftJoinAndSelect('a.user', 'u')
      .orderBy('a.timestamp', 'DESC');

    if (filters.entityType) {
      qb.andWhere('a.entityType = :et', { et: filters.entityType });
    }
    if (filters.action) {
      qb.andWhere('a.action = :action', { action: filters.action });
    }
    if (filters.userId) {
      qb.andWhere('a.userId = :uid', { uid: filters.userId });
    }
    if (filters.dateFrom) {
      qb.andWhere('a.timestamp >= :from', { from: filters.dateFrom });
    }
    if (filters.dateTo) {
      qb.andWhere('a.timestamp <= :to', { to: filters.dateTo });
    }

    const [data, total] = await qb.skip((page - 1) * limit).take(limit).getManyAndCount();
    return { data, total, page, limit };
  }

  async findByEntity(entityType: string, entityId: string) {
    return this.auditRepo.find({
      where: { entityType, entityId },
      order: { timestamp: 'DESC' },
      relations: ['user'],
    });
  }
}
