-- RoadPulse Database Schema
-- Comprehensive PostgreSQL schema for community-driven road infrastructure intelligence platform
-- Created: 2024
-- Version: 1.0

-- ============================================================================
-- ENUM TYPES
-- ============================================================================

-- Report category enum
CREATE TYPE report_category AS ENUM (
    'pothole',
    'waterlogging',
    'accident',
    'signal_failure',
    'blocked_road'
);

-- Report status enum
CREATE TYPE report_status AS ENUM (
    'open',
    'in_progress',
    'resolved',
    'escalated'
);

-- ============================================================================
-- DEPARTMENTS TABLE
-- ============================================================================

CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    category_mapping text[] NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_departments_name ON departments(name);

-- ============================================================================
-- CLUSTERS TABLE
-- ============================================================================

CREATE TABLE clusters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category report_category NOT NULL,
    center_latitude DECIMAL(9, 6) NOT NULL,
    center_longitude DECIMAL(9, 6) NOT NULL,
    report_count INTEGER DEFAULT 0,
    status report_status DEFAULT 'open',
    department_assigned UUID,
    ward VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_assigned) REFERENCES departments(id) ON DELETE SET NULL
);

CREATE INDEX idx_clusters_category ON clusters(category);
CREATE INDEX idx_clusters_status ON clusters(status);
CREATE INDEX idx_clusters_department ON clusters(department_assigned);
CREATE INDEX idx_clusters_ward ON clusters(ward);
CREATE INDEX idx_clusters_location ON clusters(center_latitude, center_longitude);

-- ============================================================================
-- REPORTS TABLE
-- ============================================================================

CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category report_category NOT NULL,
    photo_url TEXT,
    latitude DECIMAL(9, 6) NOT NULL,
    longitude DECIMAL(9, 6) NOT NULL,
    description TEXT,
    status report_status DEFAULT 'open',
    department_assigned UUID,
    cluster_id UUID,
    reporter_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE,
    FOREIGN KEY (cluster_id) REFERENCES clusters(id) ON DELETE SET NULL,
    FOREIGN KEY (department_assigned) REFERENCES departments(id) ON DELETE SET NULL
);

-- Indexes for reports table
CREATE INDEX idx_reports_category ON reports(category);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_latitude ON reports(latitude);
CREATE INDEX idx_reports_longitude ON reports(longitude);
CREATE INDEX idx_reports_location ON reports(latitude, longitude);
CREATE INDEX idx_reports_cluster_id ON reports(cluster_id);
CREATE INDEX idx_reports_department ON reports(department_assigned);
CREATE INDEX idx_reports_reporter_id ON reports(reporter_id);
CREATE INDEX idx_reports_created_at ON reports(created_at);
CREATE INDEX idx_reports_resolved_at ON reports(resolved_at);
CREATE INDEX idx_reports_status_created ON reports(status, created_at);

-- ============================================================================
-- WARD_STATS VIEW
-- ============================================================================

CREATE VIEW ward_stats AS
SELECT
    c.ward AS ward,
    COUNT(r.id) AS total_complaints,
    COUNT(CASE WHEN r.status = 'resolved' THEN 1 END) AS resolved_complaints,
    ROUND(
        CAST(
            EXTRACT(EPOCH FROM (AVG(CASE WHEN r.status = 'resolved' THEN r.resolved_at - r.created_at END)))
            AS NUMERIC
        ) / 86400, 2
    ) AS avg_resolution_days,
    COUNT(CASE WHEN r.status != 'resolved' AND (CURRENT_TIMESTAMP - r.created_at) > INTERVAL '60 days' THEN 1 END) AS pending_over_60_days
FROM clusters c
LEFT JOIN reports r ON c.id = r.cluster_id
WHERE c.ward IS NOT NULL
GROUP BY c.ward
ORDER BY c.ward;

-- ============================================================================
-- SEED DATA - DEPARTMENTS
-- ============================================================================

INSERT INTO departments (name, category_mapping) VALUES
    ('Traffic Police', ARRAY['accident', 'signal_failure', 'blocked_road']),
    ('Municipal Road Department', ARRAY['pothole', 'blocked_road']),
    ('Drainage Department', ARRAY['waterlogging']);

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for reports updated_at
CREATE TRIGGER reports_updated_at_trigger
BEFORE UPDATE ON reports
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Trigger for clusters updated_at
CREATE TRIGGER clusters_updated_at_trigger
BEFORE UPDATE ON clusters
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Trigger for departments updated_at
CREATE TRIGGER departments_updated_at_trigger
BEFORE UPDATE ON departments
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
