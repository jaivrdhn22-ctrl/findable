import { Injectable } from '@nestjs/common';
import { PgLayoutData } from '@findable/shared-types';
import { buildSceneGraph } from '@findable/pg-scene';
import { LayoutService } from '../layout/layout.service';

@Injectable()
export class SceneService {
  constructor(private readonly layoutService: LayoutService) {}

  async getSceneGraph(pgId: string) {
    const layout = await this.layoutService.getLayout(pgId);
    return buildSceneGraph(layout as PgLayoutData);
  }
}
