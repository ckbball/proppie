# PROPPIE MVP Deployment Guide

## Quick Deployment (5 minutes)

### 1. Set up Supabase (2 minutes)

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for project to be ready
3. Go to Settings → API and copy:
   - `Project URL`
   - `anon/public key`
4. Go to SQL Editor and run the contents of `database-schema.sql`

### 2. Deploy to Vercel (3 minutes)

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Deploy from project root:
   ```bash
   cd proppie-mvp
   vercel
   ```

3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key

4. Redeploy to apply environment variables:
   ```bash
   vercel --prod
   ```

## Database Setup

Run this SQL in your Supabase SQL Editor:

```sql
-- Simplified PROPPIE MVP Database Schema
-- 3 tables only: users, properties, tickets

-- Users table for residents and managers
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) CHECK (role IN ('resident', 'manager')) NOT NULL,
    property_id UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Properties (single property for MVP)
CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance tickets with simplified structure
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    apartment_area VARCHAR(100) NOT NULL, -- Kitchen, Bathroom, Living Room, etc.
    status VARCHAR(20) CHECK (status IN ('open', 'in_progress', 'completed')) DEFAULT 'open',
    resident_id UUID REFERENCES users(id) NOT NULL,
    property_id UUID REFERENCES properties(id) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add foreign key constraint for users -> properties
ALTER TABLE users ADD CONSTRAINT fk_users_property 
    FOREIGN KEY (property_id) REFERENCES properties(id);

-- Indexes for performance
CREATE INDEX idx_tickets_resident_id ON tickets(resident_id);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_created_at ON tickets(created_at);

-- Insert sample data
INSERT INTO properties (name, address) VALUES 
    ('Sunset Apartments', '123 Main St, Anytown, ST 12345');
```

## Testing

The app runs in demo mode with mock users. You can:

1. Switch between Resident and Manager roles using the button in the header
2. As a Resident: Submit maintenance requests and view your tickets
3. As a Manager: View all tickets and update their status

## Cost

- **Supabase**: Free tier (up to 50,000 rows, 500MB database)
- **Vercel**: Free tier (100GB bandwidth, unlimited personal projects)
- **Total**: $0/month for MVP usage

## Going Live

To use with real users:

1. Add real authentication (Supabase Auth)
2. Remove demo mode and role switching
3. Add user registration/login flows
4. Set up proper permissions in Supabase RLS