import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: Redis;

  onModuleInit() {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    this.client = new Redis(redisUrl);
  }

  onModuleDestroy() {
    this.client.disconnect();
  }

  getClient(): Redis {
    return this.client;
  }

  // TODO: Implement seat-lock state helper (e.g. acquireSeatLock, releaseSeatLock, isSeatLocked)
  async lockSeat(seatId: string, tenantId: string, ttlSeconds: number = 300): Promise<boolean> {
    const key = `seat_lock:${seatId}`;
    const result = await this.client.set(key, tenantId, 'EX', ttlSeconds, 'NX');
    return result === 'OK';
  }

  async unlockSeat(seatId: string, tenantId: string): Promise<boolean> {
    const key = `seat_lock:${seatId}`;
    const currentHolder = await this.client.get(key);
    if (currentHolder === tenantId) {
      await this.client.del(key);
      return true;
    }
    return false;
  }

  async getSeatLockHolder(seatId: string): Promise<string | null> {
    return this.client.get(`seat_lock:${seatId}`);
  }
}
