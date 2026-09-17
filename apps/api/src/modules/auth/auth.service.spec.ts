import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { createHash } from 'crypto';
import { Role } from '@prisma/client';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { TokenService } from './token.service';
import { OTP_PROVIDER } from './providers/otp-provider.interface';

const mockUsersService = {
  findByPhone: jest.fn(),
  findOrCreateByPhone: jest.fn(),
  setOtp: jest.fn(),
  clearOtp: jest.fn(),
  findById: jest.fn(),
  getSessionSummary: jest.fn(),
};

const mockTokenService = {
  signAccessToken: jest.fn(),
  issueRefreshToken: jest.fn(),
  rotateRefreshToken: jest.fn(),
  revokeRefreshToken: jest.fn(),
  revokeAllUserTokens: jest.fn(),
};

const mockOtpProvider = {
  name: 'dev',
  sendOtp: jest.fn().mockResolvedValue({ delivered: true, providerName: 'dev' }),
};

function hashOtp(code: string): string {
  return createHash('sha256').update(code).digest('hex');
}

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: TokenService, useValue: mockTokenService },
        { provide: OTP_PROVIDER, useValue: mockOtpProvider },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('requestOtp', () => {
    it('generates OTP and sends via provider for new user', async () => {
      mockUsersService.findByPhone.mockResolvedValue(null);
      mockUsersService.findOrCreateByPhone.mockResolvedValue({
        id: 'user-1',
        phone: '+919876543210',
        role: Role.OWNER,
        otpExpiresAt: null,
      });
      mockUsersService.setOtp.mockResolvedValue({});

      const result = await service.requestOtp({ phone: '+919876543210', role: Role.OWNER });

      expect(result.phone).toBe('+919876543210');
      expect(mockUsersService.setOtp).toHaveBeenCalled();
      expect(mockOtpProvider.sendOtp).toHaveBeenCalledWith('+919876543210', expect.any(String));
    });
  });

  describe('verifyOtp', () => {
    it('returns tokens for valid OTP', async () => {
      const otpCode = '123456';
      mockUsersService.findByPhone.mockResolvedValue({
        id: 'user-1',
        phone: '+919876543210',
        name: null,
        role: Role.OWNER,
        otpCode: hashOtp(otpCode),
        otpExpiresAt: new Date(Date.now() + 60000),
      });
      mockUsersService.clearOtp.mockResolvedValue({});
      mockTokenService.signAccessToken.mockReturnValue('access-token');
      mockTokenService.issueRefreshToken.mockResolvedValue('refresh-token');

      const result = await service.verifyOtp({
        phone: '+919876543210',
        otpCode,
      });

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token');
      expect(result.user.id).toBe('user-1');
    });

    it('rejects invalid OTP', async () => {
      mockUsersService.findByPhone.mockResolvedValue({
        id: 'user-1',
        otpCode: hashOtp('123456'),
        otpExpiresAt: new Date(Date.now() + 60000),
      });

      await expect(
        service.verifyOtp({ phone: '+919876543210', otpCode: '000000' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getMe', () => {
    it('returns session summary', async () => {
      mockUsersService.getSessionSummary.mockResolvedValue({
        user: {
          id: 'user-1',
          phone: '+919876543210',
          name: 'Owner',
          role: Role.OWNER,
        },
        ownedPgCount: 2,
        activeMembershipCount: 0,
      });

      const result = await service.getMe('user-1');

      expect(result.ownedPgCount).toBe(2);
      expect(result.role).toBe(Role.OWNER);
    });
  });
});
