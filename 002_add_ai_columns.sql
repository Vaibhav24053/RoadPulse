-- RoadPulse Database Migration
-- Add needs_review column to reports table
-- Add ai_reasoning column to clusters table

ALTER TABLE reports
ADD COLUMN needs_review BOOLEAN DEFAULT false;

ALTER TABLE clusters
ADD COLUMN ai_reasoning TEXT;
