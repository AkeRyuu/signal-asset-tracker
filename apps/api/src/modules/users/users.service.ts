import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../entities';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async findAll() {
    return this.userRepo.find({
      select: ['id', 'login', 'role', 'displayName', 'isActive', 'createdAt'],
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(id: string) {
    const user = await this.userRepo.findOne({
      where: { id },
      select: ['id', 'login', 'role', 'displayName', 'isActive', 'createdAt'],
    });
    if (!user) throw new NotFoundException('Користувача не знайдено');
    return user;
  }

  async create(dto: { login: string; password: string; role: string; displayName: string }) {
    const existing = await this.userRepo.findOne({ where: { login: dto.login } });
    if (existing) throw new ConflictException('Логін вже зайнятий');

    const user = this.userRepo.create({
      login: dto.login,
      passwordHash: await bcrypt.hash(dto.password, 10),
      role: dto.role as any,
      displayName: dto.displayName,
      isActive: true,
    });
    const saved = await this.userRepo.save(user);
    return this.findOne(saved.id);
  }

  async update(id: string, dto: { password?: string; role?: string; displayName?: string; isActive?: boolean }) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Користувача не знайдено');

    if (dto.password) {
      user.passwordHash = await bcrypt.hash(dto.password, 10);
    }
    if (dto.role !== undefined) user.role = dto.role as any;
    if (dto.displayName !== undefined) user.displayName = dto.displayName;
    if (dto.isActive !== undefined) user.isActive = dto.isActive;

    await this.userRepo.save(user);
    return this.findOne(id);
  }

  async remove(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Користувача не знайдено');
    await this.userRepo.remove(user);
  }
}
