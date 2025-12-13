-- Migration: Add subscription_tier to users table
-- Description: Track user subscription tiers (free or premium)

-- Add subscription_tier column to users table
ALTER TABLE users
ADD COLUMN IF NOT EXISTS subscription_tier VARCHAR(20) DEFAULT 'free' CHECK (subscription_tier IN ('free', 'premium'));

-- Add subscription_expires_at column for tracking premium expiration
ALTER TABLE users
ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP;

-- Create index for efficient subscription queries
CREATE INDEX IF NOT EXISTS idx_users_subscription_tier ON users(subscription_tier);

-- Update existing users to have 'free' tier if NULL
UPDATE users SET subscription_tier = 'free' WHERE subscription_tier IS NULL;
