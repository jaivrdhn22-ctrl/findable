import { Module } from '@nestjs/common';
import { OTP_PROVIDER } from './otp-provider.interface';
import { DevOtpProvider } from './dev-otp.provider';

function resolveOtpProviderClass() {
  const provider = process.env.OTP_PROVIDER?.toLowerCase() ?? 'dev';
  switch (provider) {
    case 'dev':
    default:
      return DevOtpProvider;
  }
}

@Module({
  providers: [
    {
      provide: OTP_PROVIDER,
      useClass: resolveOtpProviderClass(),
    },
  ],
  exports: [OTP_PROVIDER],
})
export class OtpProviderModule {}
