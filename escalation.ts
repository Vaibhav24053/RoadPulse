import { Router, Request, Response } from 'express';
import { escalateOldReports } from './reportService';

const router = Router();

/**
 * POST /api/escalate-check
 * Find all open reports/clusters older than 60 days and mark as escalated
 */
router.post('/escalate-check', async (req: Request, res: Response) => {
  try {
    const { days_old } = req.body;
    const daysToCheck = days_old || 60;

    // Validate days_old if provided
    if (days_old !== undefined && (typeof days_old !== 'number' || days_old <= 0)) {
      return res.status(400).json({ error: 'days_old must be a positive number' });
    }

    const escalatedCount = await escalateOldReports(daysToCheck);

    res.status(200).json({
      message: `Escalated ${escalatedCount} reports older than ${daysToCheck} days`,
      escalated_count: escalatedCount,
    });
  } catch (error) {
    console.error('Error in escalate-check:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
