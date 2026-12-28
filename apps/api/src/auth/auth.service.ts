import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, verify } from '@node-rs/argon2';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma';
import { LoginDto, RegisterDto } from './dto';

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
      return this.session(user);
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

  private async session(user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
  }) {
    const { id, email, fullName, role } = user;
    const accessToken = await this.jwt.signAsync({ sub: id, role });
    return { accessToken, user: { id, email, fullName, role } };
  }
}
