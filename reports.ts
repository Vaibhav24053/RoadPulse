import { Router, Request, Response } from 'express';
import {
  createReport,
  getReports,
  updateReportStatus,
  ReportInput,
} from './reportService';
import { validateBase64Image } from './image';

const router = Router();

/**
 * POST /api/reports
 * Create a new report with AI validation and automatic clustering
 */
router.post('/reports', async (req: Request, res: Response) => {
  try {
    const {
      category,
      photo_url,
      base64_image,
      latitude,
      longitude,
      description,
      reporter_id,
    } = req.body;

    // Validate required fields
    if (!category) {
      return res.status(400).json({ error: 'category is required' });
    }

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'latitude and longitude are required' });
    }

    if (!photo_url && !base64_image) {
      return res.status(400).json({ error: 'Either photo_url or base64_image is required' });
    }

    // Validate base64 if provided
    if (base64_image) {
      const validation = validateBase64Image(base64_image);
      if (!validation.isValid) {
        return res.status(400).json({ error: validation.error });
      }
    }

    // Validate latitude/longitude ranges
    if (latitude < -90 || latitude > 90) {
      return res.status(400).json({ error: 'latitude must be between -90 and 90' });
    }
    if (longitude < -180 || longitude > 180) {
      return res.status(400).json({ error: 'longitude must be between -180 and 180' });
    }

    const reportInput: ReportInput = {
      category,
      photo_url,
      base64_image,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      description,
      reporter_id,
    };

    const report = await createReport(reportInput);
    res.status(201).json(report);
  } catch (error) {
    console.error('Error creating report:', error);

    if (error instanceof Error) {
      if (error.message.includes('Invalid category')) {
        return res.status(400).json({ error: error.message });
      }
    }

    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/reports
 * Get all reports with optional filters
 */
router.get('/reports', async (req: Request, res: Response) => {
  try {
    const { category, status, ward } = req.query;

    const filters = {
      category: category as string | undefined,
      status: status as string | undefined,
      ward: ward as string | undefined,
    };

    const reports = await getReports(filters);
    res.status(200).json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * PATCH /api/reports/:id/status
 * Update report status
 */
router.patch('/reports/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'status is required' });
    }

    const report = await updateReportStatus(id, status);
    res.status(200).json(report);
  } catch (error) {
    console.error('Error updating report status:', error);

    if (error instanceof Error) {
      if (error.message === 'Report not found') {
        return res.status(404).json({ error: 'Report not found' });
      }
      if (error.message.includes('Invalid status')) {
        return res.status(400).json({ error: error.message });
      }
    }

    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
