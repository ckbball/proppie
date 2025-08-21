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

-- Sample apartment areas for dropdown
-- Kitchen, Bathroom, Living Room, Bedroom, Balcony/Patio, Hallway, Other