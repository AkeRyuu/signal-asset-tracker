import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../entities';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async validateUser(login: string, password: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { login } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Невірний логін або пароль');
    }
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Невірний логін або пароль');
    }
    return user;
  }

  async login(login: string, password: string) {
    const user = await this.validateUser(login, password);
    const payload = { sub: user.id, login: user.login, role: user.role };
    return {
      accessToken: this.jwtService.sign(payload),
    };
  }

  async getProfile(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return {
      id: user.id,
      login: user.login,
      role: user.role,
      displayName: user.displayName,
    };
  }
}
