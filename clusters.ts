import { Router, Request, Response } from 'express';
import { query } from './database';

const router = Router();

/**
 * GET /api/clusters
 * Get all clusters with department names and AI reasoning
 */
router.get('/clusters', async (req: Request, res: Response) => {
  try {
    const result = await query(
      `SELECT c.id, c.category, c.center_latitude, c.center_longitude, c.ward, c.report_count, 
              c.status, c.ai_reasoning, c.created_at, c.updated_at,
              d.id as department_id, d.name as department_name
       FROM clusters c
       LEFT JOIN departments d ON c.department_assigned = d.id
       ORDER BY c.updated_at DESC`
    );

    const clusters = result.rows.map((row) => ({
      id: row.id,
      category: row.category,
      latitude: row.center_latitude,
      longitude: row.center_longitude,
      ward: row.ward,
      report_count: row.report_count,
      status: row.status,
      ai_reasoning: row.ai_reasoning,
      created_at: row.created_at,
      updated_at: row.updated_at,
      ...(row.department_id && {
        department: {
          id: row.department_id,
          name: row.department_name,
        },
      }),
    }));

    res.status(200).json(clusters);
  } catch (error) {
    console.error('Error fetching clusters:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;