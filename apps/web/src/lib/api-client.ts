import { PG, ApiResponse, BlueprintData } from '@findable/shared-types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export async function fetchOwnerPgs(): Promise<ApiResponse<PG[]>> {
  try {
    const res = await fetch(`${API_BASE_URL}/pgs`);
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to fetch PGs' };
  }
}

export async function fetchBlueprint(pgId: string): Promise<ApiResponse<BlueprintData>> {
  try {
    const res = await fetch(`${API_BASE_URL}/pgs/${pgId}/blueprint`);
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to fetch blueprint' };
  }
}
