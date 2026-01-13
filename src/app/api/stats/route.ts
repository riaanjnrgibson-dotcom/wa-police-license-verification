import { NextResponse } from 'next/server';
import { getLicenseStatistics, getLastDataUpdate, getSystemSetting } from '@/lib/db';

export async function GET() {
  try {
    const [statistics, lastUpdate, lastDataUpdate] = await Promise.all([
      getLicenseStatistics(),
      getLastDataUpdate(),
      getSystemSetting('last_data_update')
    ]);
    
    const totalLicenses = statistics.reduce((sum, stat) => sum + parseInt(stat.total_count), 0);
    
    return NextResponse.json({
      success: true,
      data: {
        total_licenses: totalLicenses,
        by_type: statistics,
        last_update: lastUpdate,
        last_data_update: lastDataUpdate
      }
    });
    
  } catch (error) {
    console.error('Stats API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
