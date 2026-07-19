import { Router, Request, Response } from 'express';
import { query } from './database';

const router = Router();

/**
 * GET /api/wards/stats
 * Query the ward_stats view to get ward statistics
 */
router.get('/wards/stats', async (req: Request, res: Response) => {
  try {
    const result = await query(
      `SELECT * FROM ward_stats ORDER BY ward ASC`
    );

    const stats = result.rows.map((row) => ({
      ward: row.ward,
      total_complaints: row.total_complaints,
      resolved_complaints: row.resolved_complaints,
      avg_resolution_days: row.avg_resolution_days,
      pending_over_60_days: row.pending_over_60_days,
    }));

    res.status(200).json(stats);
  } catch (error) {
    console.error('Error fetching ward stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;