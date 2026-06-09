import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DatabaseService } from 'src/database/database.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export type JwtPayload = {
  sub: string;
  username: string;
};

const BCRYPT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly databaseService: DatabaseService,
  ) {}

  async register(registerDto: RegisterDto) {
    const username = registerDto.username.trim();
    const existing = await this.databaseService.user.findUnique({
      where: { username },
    });
    if (existing) {
      throw new ConflictException('Username already taken');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, BCRYPT_ROUNDS);
    const user = await this.databaseService.user.create({
      data: {
        username,
        passwordHash,
      },
      select: {
        id: true,
        username: true,
        createdAt: true,
      },
    });

    const payload: JwtPayload = {
      sub: String(user.id),
      username: user.username,
    };

    return {
      user,
      access_token: this.jwtService.sign(payload),
      token_type: 'Bearer' as const,
      expires_in: 3600,
    };
  }

  async login(loginDto: LoginDto) {
    const username = loginDto.username.trim();
    const user = await this.databaseService.user.findUnique({
      where: { username },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const ok = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const payload: JwtPayload = {
      sub: String(user.id),
      username: user.username,
    };

    return {
      access_token: this.jwtService.sign(payload),
      token_type: 'Bearer' as const,
      expires_in: 3600,
    };
  }
}
