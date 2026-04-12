-- Migration to add tier_id to disciplines table
-- 006-add-tier-id-to-disciplines.sql

ALTER TABLE disciplines
ADD COLUMN tier_id VARCHAR(36) NULL AFTER description,
ADD CONSTRAINT fk_disciplines_tier
FOREIGN KEY (tier_id) REFERENCES membership_tiers(id)
ON DELETE SET NULL;
