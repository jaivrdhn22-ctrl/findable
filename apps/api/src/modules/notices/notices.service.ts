import { Injectable, ForbiddenException } from '@nestjs/common';
import { CreateNoticeDto } from './dto/create-notice.dto';

@Injectable()
export class NoticesService {
  async create(dto: CreateNoticeDto) {
    // TODO: Verify PG featureConfig.enableNotices is true before allowing notice posting
    // TODO: Dispatch Push Notification via FCM_SERVER_KEY to active tenants of PG
    return {
      id: 'mock-notice-id-1',
      pgId: dto.pgId,
      title: dto.title,
      body: dto.body,
      target: dto.target || 'ALL_TENANTS',
      createdAt: new Date(),
    };
  }

  async findByPg(pgId: string) {
    // TODO: Fetch broadcast notices for specific PG ID
    return [
      {
        id: 'mock-notice-id-1',
        pgId,
        title: 'Monthly Maintenance Schedule',
        body: 'Water supply will be undergoing routine tank cleaning this Sunday from 9 AM to 1 PM.',
        target: 'ALL_TENANTS',
        createdAt: new Date(),
      },
    ];
  }
}
