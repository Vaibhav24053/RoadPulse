-- RoadPulse Database Migration
-- Add route_advisory column to clusters table for AI-generated routing guidance

ALTER TABLE clusters
ADD COLUMN route_advisory TEXT;
