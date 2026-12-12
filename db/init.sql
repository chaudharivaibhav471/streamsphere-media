CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL,
 email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
 role TEXT NOT NULL CHECK (role IN ('viewer','editor','media_ops','subscription_support','admin')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS subscriptions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id),
 plan TEXT NOT NULL DEFAULT 'basic', status TEXT NOT NULL CHECK(status IN ('active','expired','cancelled','past_due')),
 starts_at TIMESTAMPTZ NOT NULL DEFAULT now(), ends_at TIMESTAMPTZ NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_status ON subscriptions(user_id,status,ends_at DESC);
CREATE TABLE IF NOT EXISTS content (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
 category TEXT NOT NULL DEFAULT 'Featured', genre TEXT NOT NULL DEFAULT 'Drama',
 duration_seconds INT NOT NULL DEFAULT 0, maturity_rating TEXT NOT NULL DEFAULT 'PG-13',
 thumbnail_url TEXT NOT NULL DEFAULT '', playback_url TEXT NOT NULL DEFAULT '',
 visibility TEXT NOT NULL DEFAULT 'published' CHECK(visibility IN ('draft','published','archived')),
 required_plan TEXT NOT NULL DEFAULT 'basic', created_by UUID REFERENCES users(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_content_visibility_category ON content(visibility,category);
CREATE TABLE IF NOT EXISTS media_assets (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), content_id UUID REFERENCES content(id) ON DELETE CASCADE,
 filename TEXT NOT NULL, mime_type TEXT NOT NULL, size_bytes BIGINT NOT NULL DEFAULT 0,
 storage_key TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'uploaded',
 checksum TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS processing_jobs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), asset_id UUID REFERENCES media_assets(id),
 idempotency_key TEXT UNIQUE NOT NULL, status TEXT NOT NULL DEFAULT 'queued',
 attempts INT NOT NULL DEFAULT 0, error TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS playlists (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 name TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS playlist_items (
 playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE, content_id UUID REFERENCES content(id) ON DELETE CASCADE,
 position INT NOT NULL DEFAULT 0, PRIMARY KEY(playlist_id,content_id)
);
CREATE TABLE IF NOT EXISTS playback_sessions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id),
 content_id UUID NOT NULL REFERENCES content(id), device_id TEXT NOT NULL,
 token_jti TEXT UNIQUE NOT NULL, expires_at TIMESTAMPTZ NOT NULL, revoked_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_playback_user_active ON playback_sessions(user_id,expires_at) WHERE revoked_at IS NULL;
CREATE TABLE IF NOT EXISTS watch_progress (
 user_id UUID REFERENCES users(id) ON DELETE CASCADE, content_id UUID REFERENCES content(id) ON DELETE CASCADE,
 position_seconds INT NOT NULL DEFAULT 0, completed BOOLEAN NOT NULL DEFAULT false,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY(user_id,content_id)
);
CREATE TABLE IF NOT EXISTS audit_logs (
 id BIGSERIAL PRIMARY KEY, actor_id UUID REFERENCES users(id), action TEXT NOT NULL,
 entity_type TEXT NOT NULL, entity_id TEXT, metadata JSONB NOT NULL DEFAULT '{}',
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO users(name,email,password_hash,role) VALUES
('Demo Viewer','viewer@streamsphere.test','$2b$10$9sQ7Qq9w1Q2u4qfP3l9gOe4x5q0dW8v0XJ6f2bQz7y8Jm6nN8o3mK','viewer'),
('Platform Admin','admin@streamsphere.test','$2b$10$9sQ7Qq9w1Q2u4qfP3l9gOe4x5q0dW8v0XJ6f2bQz7y8Jm6nN8o3mK','admin')
ON CONFLICT(email) DO NOTHING;
INSERT INTO subscriptions(user_id,plan,status,ends_at)
SELECT id,'premium','active',now()+interval '365 days' FROM users WHERE email='viewer@streamsphere.test'
AND NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id=users.id);
INSERT INTO content(title,description,category,genre,duration_seconds,maturity_rating,thumbnail_url,playback_url,required_plan)
SELECT * FROM (VALUES
('Beyond the Horizon','A documentary journey across extraordinary landscapes.','Documentary','Nature',3120,'PG','https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4','basic'),
('The Last Signal','A science-fiction mystery about a signal from deep space.','Trending','Sci-Fi',5400,'PG-13','https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=900','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4','premium'),
('Ocean Stories','Explore the hidden world beneath the waves.','Documentary','Nature',2700,'PG','https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4','basic'),
('City of Tomorrow','A drama about people shaping a changing city.','Popular','Drama',4800,'PG-13','https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4','premium')
) AS v(title,description,category,genre,duration_seconds,maturity_rating,thumbnail_url,playback_url,required_plan)
WHERE NOT EXISTS (SELECT 1 FROM content);
