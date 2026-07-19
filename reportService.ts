import { query } from './database';
import openai, { generateRouteAdvisory } from './openai';
import { haversineDistance } from './haversine';
import { v4 as uuidv4 } from 'uuid';

export interface ReportInput {
  category: string;
  photo_url?: string;
  base64_image?: string;
  latitude: number;
  longitude: number;
  description?: string;
  reporter_id?: string;
}

export interface ReportWithClusterAndDept {
  id: string;
  category: string;
  photo_url?: string;
  latitude: number;
  longitude: number;
  description?: string;
  reporter_id?: string;
  status: string;
  department_assigned?: string;
  cluster_id?: string;
  needs_review: boolean;
  created_at: string;
  cluster?: {
    id: string;
    ward: string;
    report_count: number;
    status: string;
    ai_reasoning?: string;
    route_advisory?: string;
  };
  department?: {
    name: string;
    category: string;
  };
}

interface DepartmentRow {
  id: string;
  name: string;
  category_mapping: string[];
}

const CATEGORY_ENUM = ['pothole', 'waterlogging', 'accident', 'signal_failure', 'blocked_road'];
const CLUSTER_RADIUS_M = 150; // 150 meters
const CONFIDENCE_THRESHOLD = 50; // % - below this, mark needs_review

/**
 * Validate photo against category using GPT-4o-mini vision API
 */
export async function validatePhotoCategory(
  photoUrl: string,
  base64Image: string | undefined,
  category: string
): Promise<{
  confidence: number;
  reasoning: string;
}> {
  try {
    const imageUrl = base64Image
      ? `data:image/jpeg;base64,${base64Image}`
      : photoUrl;

    const imageSource = { url: imageUrl };

    let response;
    let retries = 0;
    while (retries < 2) {
      try {
        response = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image_url',
                  image_url: imageSource,
                } as any,
                {
                  type: 'text',
                  text: `Analyze this image and determine if it plausibly shows a road infrastructure issue of category: "${category}". 
                  
                  Category definitions:
                  - pothole: A hole or depression in the road surface
                  - waterlogging: Standing water, flooding, or water accumulation on the road
                  - accident: Vehicle collision, damaged vehicles, or accident scene
                  - signal_failure: Traffic signal malfunction or light issue
                  - blocked_road: Obstruction preventing vehicle passage (debris, tree, barriers, etc.)
                  
                  Respond in JSON format:
                  {
                    "confidence": <number 0-100>,
                    "reasoning": "<brief explanation>"
                  }
                  
                  Be strict in validation - if the image doesn't clearly show the claimed issue, give a low confidence score.`,
                },
              ],
            },
          ],
          max_tokens: 200,
        });
        break;
      } catch (err: any) {
        if (err.status === 400 || retries >= 1) {
          throw err;
        }
        retries++;
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    const content = response!.choices[0].message.content;
    if (typeof content !== 'string') {
      throw new Error('Unexpected response format from OpenAI');
    }

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse JSON from OpenAI response');
    }

    const result = JSON.parse(jsonMatch[0]);
    return {
      confidence: result.confidence || 0,
      reasoning: result.reasoning || 'No reasoning provided',
    };
  } catch (error) {
    console.error('Error validating photo category:', error);
    throw error;
  }
}

/**
 * Find nearby clusters of the same category within radius
 */

export async function findNearbyCluster(
  latitude: number,
  longitude: number,
  category: string
): Promise<any | null> {
  try {
    const result = await query(
      `SELECT c.id, c.center_latitude, c.center_longitude, c.report_count, c.status, c.ward, c.ai_reasoning
       FROM clusters c
       WHERE c.category = $1 AND c.status != 'resolved'
       LIMIT 20`,
      [category]
    );

    // Calculate distances and find nearest within radius
    for (const cluster of result.rows) {
      const distance = haversineDistance(
        latitude,
        longitude,
        cluster.center_latitude,
        cluster.center_longitude
      );
      if (distance <= CLUSTER_RADIUS_M) {
        return cluster;
      }
    }

    return null;
  } catch (error) {
    console.error('Error finding nearby cluster:', error);
    throw error;
  }
}

/**
 * Get department assignment and reasoning using GPT-4o-mini
 */
export async function getDepartmentAssignment(
  category: string,
  description: string
): Promise<{
  departmentId: string;
  departmentName: string;
  reasoning: string;
}> {
  try {
    // Fetch all departments to include in GPT prompt
    const deptResult = await query('SELECT id, name, category_mapping FROM departments ORDER BY name');
    const deptDescriptions = deptResult.rows
      .map((d: DepartmentRow) => `- ${d.name}: handles [${d.category_mapping.join(', ')}]`)
      .join('\n');

    let response;
    let retries = 0;
    while (retries < 2) {
      try {
        response = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'user',
              content: `Based on the road infrastructure issue category and description, assign to the most appropriate department.

Category: ${category}
Description: ${description || 'No description provided'}

Available departments:
${deptDescriptions}

Respond in JSON format:
{
  "department_name": "<exact department name from list above>",
  "reasoning": "<brief explanation of why this department>"
}`,
            },
          ],
          max_tokens: 150,
        });
        break;
      } catch (err: any) {
        if (err.status === 400 || retries >= 1) {
          throw err;
        }
        retries++;
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    const content = response!.choices[0].message.content;
    if (typeof content !== 'string') {
      throw new Error('Unexpected response format from OpenAI');
    }

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse JSON from OpenAI response');
    }

    const result = JSON.parse(jsonMatch[0]);
    
    // Find the matching department by name
    const selectedDept = deptResult.rows.find((d: DepartmentRow) => d.name === result.department_name);
    if (!selectedDept) {
      throw new Error(`Department not found: ${result.department_name}`);
    }

    return {
      departmentId: selectedDept.id,
      departmentName: selectedDept.name,
      reasoning: result.reasoning || 'Auto-assigned',
    };
  } catch (error) {
    console.error('Error getting department assignment:', error);
    throw error;
  }
}

/**
 * Create a new report with full workflow
 */
export async function createReport(input: ReportInput): Promise<ReportWithClusterAndDept> {

  // Validate category
  if (!CATEGORY_ENUM.includes(input.category)) {
    throw new Error(`Invalid category. Must be one of: ${CATEGORY_ENUM.join(', ')}`);
  }

  // Validate that we have either photo_url or base64_image
  if (!input.photo_url && !input.base64_image) {
    throw new Error('Either photo_url or base64_image is required');
  }

  const reportId = uuidv4();

  try {
    // Step 1: Validate photo matches category using GPT-4o-mini vision
    let photoValidation: { confidence: number; reasoning: string };
    try {
      photoValidation = await validatePhotoCategory(
        input.photo_url || '',
        input.base64_image,
        input.category
      );
    } catch (error) {
      console.warn('Photo validation failed, marking for review:', error);
      photoValidation = {
        confidence: 0,
        reasoning: 'Photo validation failed: could not process image',
      };
    }
    const needsReview = photoValidation.confidence < CONFIDENCE_THRESHOLD;

    // Step 2: Get department assignment (use this for both cluster and report)
    const deptAssignment = await getDepartmentAssignment(
      input.category,
      input.description || ''
    );

    // Step 3: Find nearby cluster of same category
    let clusterId: string | null = null;
    const nearbyCluster = await findNearbyCluster(
      input.latitude,
      input.longitude,
      input.category
    );

    if (nearbyCluster) {
      // Attach to existing cluster
      clusterId = nearbyCluster.id;
      await query(
        `UPDATE clusters 
         SET report_count = report_count + 1, updated_at = NOW()
         WHERE id = $1`,
        [clusterId]
      );
    } else {
      // Create new cluster
      clusterId = uuidv4();
      await query(
        `INSERT INTO clusters (id, category, center_latitude, center_longitude, report_count, status, department_assigned, ai_reasoning, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 1, 'open', $5, $6, NOW(), NOW())`,
        [
          clusterId,
          input.category,
          input.latitude,
          input.longitude,
          deptAssignment.departmentId,
          deptAssignment.reasoning,
        ]
      );
    }

    // Step 3.5: Generate route advisory for the cluster (async, non-blocking)
    // Get current cluster info to know report_count
    const clusterInfoResult = await query(
      `SELECT category, report_count FROM clusters WHERE id = $1`,
      [clusterId]
    );
    const clusterInfo = clusterInfoResult.rows[0];
    
    // Generate and store route advisory asynchronously
    generateRouteAdvisory(
      clusterInfo.category,
      input.description || '',
      clusterInfo.report_count
    )
      .then(advisory => {
        // Update cluster with the advisory (fire and forget)
        query(
          `UPDATE clusters SET route_advisory = $1, updated_at = NOW() WHERE id = $2`,
          [advisory, clusterId]
        ).catch(err => console.error('Error updating route advisory:', err));
      })
      .catch(err => console.error('Error generating route advisory:', err));


    // Step 4: Insert report
    const reportResult = await query(
      `INSERT INTO reports (
        id, category, photo_url, latitude, longitude, description, 
        reporter_id, status, cluster_id, department_assigned, needs_review, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'open', $8, $9, $10, NOW(), NOW())
       RETURNING *`,
      [
        reportId,
        input.category,
        input.photo_url || null,
        input.latitude,
        input.longitude,
        input.description || null,
        input.reporter_id || null,
        clusterId,
        deptAssignment.departmentId,
        needsReview,
      ]
    );

    const report = reportResult.rows[0];

    // Step 5: Fetch full report with cluster and department info
    return enrichReportWithDetails(report);
  } catch (error) {
    console.error('Error creating report:', error);
    throw error;
  }
}

/**
 * Enrich a report record with cluster and department details
 */
export async function enrichReportWithDetails(
  report: any
): Promise<ReportWithClusterAndDept> {
  let cluster = null;
  let department = null;

  if (report.cluster_id) {
    const clusterResult = await query('SELECT * FROM clusters WHERE id = $1', [
      report.cluster_id,
    ]);
    if (clusterResult.rows.length > 0) {
      cluster = clusterResult.rows[0];
    }
  }

  if (report.department_assigned) {
    const deptResult = await query('SELECT * FROM departments WHERE id = $1', [
      report.department_assigned,
    ]);
    if (deptResult.rows.length > 0) {
      department = deptResult.rows[0];
    }
  }

  return {
    id: report.id,
    category: report.category,
    photo_url: report.photo_url,
    latitude: report.latitude,
    longitude: report.longitude,
    description: report.description,
    reporter_id: report.reporter_id,
    status: report.status,
    department_assigned: report.department_assigned,
    cluster_id: report.cluster_id,
    needs_review: report.needs_review,
    created_at: report.created_at,
    ...(cluster && {
      cluster: {
        id: cluster.id,
        ward: cluster.ward,
        report_count: cluster.report_count,
        status: cluster.status,
        ai_reasoning: cluster.ai_reasoning,
        route_advisory: cluster.route_advisory,
      },
    }),
    ...(department && {
      department: {
        name: department.name,
        category: department.category,
      },
    }),
  };
}

/**
 * Get all reports with optional filters
 */
export async function getReports(filters: {
  category?: string;
  status?: string;
  ward?: string;
}): Promise<ReportWithClusterAndDept[]> {
  let query_str = `
    SELECT r.*, c.id as cluster_id, c.ward, c.report_count, c.status as cluster_status, c.ai_reasoning, c.route_advisory
    FROM reports r
    LEFT JOIN clusters c ON r.cluster_id = c.id
    WHERE 1=1
  `;
  const params: any[] = [];
  let paramIndex = 1;

  if (filters.category) {
    query_str += ` AND r.category = $${paramIndex++}`;
    params.push(filters.category);
  }

  if (filters.status) {
    query_str += ` AND r.status = $${paramIndex++}`;
    params.push(filters.status);
  }

  if (filters.ward) {
    query_str += ` AND c.ward = $${paramIndex++}`;
    params.push(filters.ward);
  }

  query_str += ` ORDER BY r.created_at DESC`;

  const result = await query(query_str, params);

  const enriched: ReportWithClusterAndDept[] = [];
  for (const row of result.rows) {
    let cluster = null;
    let department = null;

    if (row.cluster_id) {
      cluster = {
        id: row.cluster_id,
        ward: row.ward,
        report_count: row.report_count,
        status: row.cluster_status,
        ai_reasoning: row.ai_reasoning,
        route_advisory: row.route_advisory,
      };
    }

   if (row.department_assigned) {
      const deptResult = await query('SELECT * FROM departments WHERE id = $1', [
        row.department_assigned,
      ]);
      if (deptResult.rows.length > 0) {
        department = {
          name: deptResult.rows[0].name,
          category: deptResult.rows[0].category,
        };
      }
    }

    enriched.push({
      id: row.id,
      category: row.category,
      photo_url: row.photo_url,
      latitude: row.latitude,
      longitude: row.longitude,
      description: row.description,
      reporter_id: row.reporter_id,
      status: row.status,
      department_assigned: row.department_assigned,
      cluster_id: row.cluster_id,
      needs_review: row.needs_review,
      created_at: row.created_at,
      ...(cluster && { cluster }),
      ...(department && { department }),
    });
  }

  return enriched;
}

/**
 * Update report status
 */
export async function updateReportStatus(
  reportId: string,
  newStatus: string
): Promise<ReportWithClusterAndDept> {
  const validStatuses = ['open', 'in_progress', 'resolved', 'escalated'];
  if (!validStatuses.includes(newStatus)) {
    throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
  }

  const updateQuery = newStatus === 'resolved'
    ? `UPDATE reports 
       SET status = $1, resolved_at = NOW(), updated_at = NOW()
       WHERE id = $2
       RETURNING *`
    : `UPDATE reports 
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`;

  const result = await query(updateQuery, [newStatus, reportId]);

  if (result.rows.length === 0) {
    throw new Error('Report not found');
  }

  return enrichReportWithDetails(result.rows[0]);
}

/**
 * Find and escalate old reports and clusters
 */
export async function escalateOldReports(daysOld: number = 60): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);

  try {
    // Update open reports older than threshold
    const reportResult = await query(
      `UPDATE reports 
       SET status = 'escalated', updated_at = NOW()
       WHERE status = 'open' AND created_at < $1
       RETURNING id`,
      [cutoffDate.toISOString()]
    );

    // Also update clusters with open reports to escalated
    await query(
      `UPDATE clusters 
       SET status = 'escalated', updated_at = NOW()
       WHERE status = 'open' AND created_at < $1`,
      [cutoffDate.toISOString()]
    );

    return reportResult.rows.length;
  } catch (error) {
    console.error('Error escalating old reports:', error);
    throw error;
  }
}
