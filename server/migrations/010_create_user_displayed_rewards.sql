-- Create table to store user's publicly displayed rewards (badges and titles)
CREATE TABLE IF NOT EXISTS user_displayed_rewards (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  displayed_badge_id VARCHAR(50), -- ID of the badge to display (e.g., 'rhythm_master')
  displayed_title_id VARCHAR(50), -- ID of the title to display (e.g., 'maestro')
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

  -- Ensure one row per user
  UNIQUE(user_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_displayed_rewards_user_id ON user_displayed_rewards(user_id);

-- Add trigger for updated_at
DROP TRIGGER IF EXISTS update_user_displayed_rewards_updated_at ON user_displayed_rewards;
CREATE TRIGGER update_user_displayed_rewards_updated_at
  BEFORE UPDATE ON user_displayed_rewards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE user_displayed_rewards IS 'Stores which badge and title each user wants to display publicly';
COMMENT ON COLUMN user_displayed_rewards.displayed_badge_id IS 'The ID of the badge the user chooses to display';
COMMENT ON COLUMN user_displayed_rewards.displayed_title_id IS 'The ID of the title the user chooses to display';
