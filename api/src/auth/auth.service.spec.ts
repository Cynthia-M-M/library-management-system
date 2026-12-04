import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: { findUnique: jest.Mock; create: jest.Mock };
  };
  let jwtService: { sign: jest.Mock };

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
    };
    jwtService = {
      sign: jest.fn().mockReturnValue('signed-jwt-token'),
    };
    service = new AuthService(prisma as any, jwtService as any);
  });

  it('hashes password and issues JWT on registration', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockImplementation(async ({ data }) => ({
      id: 1,
      email: data.email,
      password: data.password,
      role: data.role,
    }));

    const result = await service.register({
      email: 'Patron@Example.com',
      password: 'password123',
    });

    expect(result.accessToken).toBe('signed-jwt-token');
    expect(result.user.email).toBe('patron@example.com');
    expect(result.user.role).toBe(Role.PATRON);

    const createArg = prisma.user.create.mock.calls[0][0].data;
    expect(createArg.password).not.toBe('password123');
    expect(await bcrypt.compare('password123', createArg.password)).toBe(true);
  });

  it('throws ConflictException on duplicate email registration', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, email: 'dup@example.com' });

    await expect(
      service.register({ email: 'dup@example.com', password: 'password123' }),
    ).rejects.toThrow(ConflictException);
  });

  it('throws UnauthorizedException for invalid password on login', async () => {
    const hash = await bcrypt.hash('correct-password', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'user@example.com',
      password: hash,
      role: Role.PATRON,
    });

    await expect(
      service.login({ email: 'user@example.com', password: 'wrong-password' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('returns accessToken on valid login', async () => {
    const hash = await bcrypt.hash('password123', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: 2,
      email: 'librarian@library.com',
      password: hash,
      role: Role.LIBRARIAN,
    });

    const result = await service.login({
      email: 'librarian@library.com',
      password: 'password123',
    });

    expect(result.accessToken).toBe('signed-jwt-token');
    expect(result.user.role).toBe(Role.LIBRARIAN);
  });
});
