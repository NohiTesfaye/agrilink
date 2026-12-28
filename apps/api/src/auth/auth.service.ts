import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, verify } from '@node-rs/argon2';
import { Prisma, User } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma';
import { LoginDto, RegisterDto } from './dto';

export const REFRESH_MS = 7 * 24 * 60 * 60 * 1000;
const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register({ password, ...data }: RegisterDto) {
    try {
      const user = await this.prisma.user.create({
        data: { ...data, passwordHash: await hash(password) },
      });
      return await this.session(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
  }

  async login({ email, password }: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (
      !user ||
      !user.isActive ||
      !(await verify(user.passwordHash, password))
    ) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.session(user);
  }

  async refresh(token?: string) {
    if (!token) throw new UnauthorizedException();
    const found = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(token) },
      include: { user: true },
    });
    if (!found) throw new UnauthorizedException();

    // Only one request can claim a token
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id: found.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (count === 0) {
      // Reused token: assume it was stolen
      await this.prisma.refreshToken.updateMany({
        where: { userId: found.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException();
    }
    if (found.expiresAt < new Date() || !found.user.isActive) {
      throw new UnauthorizedException();
    }
    return this.session(found.user);
  }

  async logout(token?: string) {
    if (!token) return;
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async session({ id, email, fullName, role }: User) {
    const accessToken = await this.jwt.signAsync({ sub: id, role });
    const refreshToken = randomBytes(32).toString('hex');
    await this.prisma.refreshToken.create({
      data: {
        userId: id,
        tokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_MS),
      },
    });
    return { accessToken, refreshToken, user: { id, email, fullName, role } };
  }
}
