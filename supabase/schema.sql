-- =============================================================
-- Marketplace database schema (Supabase / PostgreSQL)
--
-- Based on the schema supplied with the assignment, with these
-- security changes for a public site with no login:
--   * Database CHECKs: price >= 0, a fixed category list, email format.
--   * messages are PRIVATE: anyone may send one, nobody can read
--     them through the public API (buyer emails stay hidden).
--   * A message's seller_email must match the listing's seller.
--   * The "update own listing" policy was removed: with no login
--     there is no owner to check, so nobody can edit listings.
--   * The image bucket only takes JPEG / PNG / WebP / GIF up to 5 MB.
-- Run this whole file once in Supabase -> SQL Editor.
-- =============================================================

-- ---------- listings ----------
CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL CHECK (char_length(trim(title)) BETWEEN 3 AND 100),
  description TEXT CHECK (description IS NULL OR char_length(description) <= 2000),
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  category VARCHAR(100) NOT NULL CHECK (category IN (
    'Electronics', 'Vehicles', 'Furniture',
    'Clothing & Accessories', 'Gaming', 'Sporting Goods'
  )),
  seller_email VARCHAR(255) NOT NULL CHECK (seller_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  image_url TEXT,
  location VARCHAR(255) DEFAULT 'Palo Alto, CA',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ---------- messages ----------
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  buyer_email VARCHAR(255) NOT NULL CHECK (buyer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  seller_email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL CHECK (char_length(trim(message)) BETWEEN 1 AND 1000),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ---------- indexes ----------
CREATE INDEX idx_listings_category ON listings(category);
CREATE INDEX idx_listings_created_at ON listings(created_at DESC);
CREATE INDEX idx_messages_listing_id ON messages(listing_id);

-- ---------- Row Level Security ----------
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- The public API roles need table access; RLS policies below decide which rows.
GRANT SELECT, INSERT ON listings TO anon, authenticated;
GRANT INSERT ON messages TO anon, authenticated;

-- Listings: anyone can browse and post.
CREATE POLICY "Anyone can view listings" ON listings
  FOR SELECT USING (true);
CREATE POLICY "Anyone can create listings" ON listings
  FOR INSERT WITH CHECK (true);

-- Messages: anyone can send one, but only to the real seller of that listing.
-- There is deliberately NO select policy: messages cannot be read publicly.
CREATE POLICY "Anyone can message the seller of a listing" ON messages
  FOR INSERT WITH CHECK (
    seller_email = (SELECT l.seller_email FROM listings l WHERE l.id = listing_id)
  );

-- ---------- updated_at trigger ----------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = '';

CREATE TRIGGER update_listings_updated_at BEFORE UPDATE ON listings
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ---------- Storage: public bucket for listing photos ----------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'listing-images', 'listing-images', true, 5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

CREATE POLICY "Anyone can upload listing images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'listing-images');

CREATE POLICY "Anyone can view listing images" ON storage.objects
  FOR SELECT USING (bucket_id = 'listing-images');
