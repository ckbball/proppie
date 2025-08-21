-- Complete PROPPIE MVP Database Schema
-- 7 tables with proper relationships and constraints (no photo attachments)

-- Users table for tenants and property managers only
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) CHECK (role IN ('tenant', 'property_manager')) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Properties
CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    zip_code VARCHAR(10) NOT NULL,
    manager_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Units within properties
CREATE TABLE units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    unit_number VARCHAR(50) NOT NULL,
    bedrooms INTEGER,
    bathrooms DECIMAL(2,1),
    square_feet INTEGER,
    rent_amount DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(property_id, unit_number)
);

-- Tenant assignments to units
CREATE TABLE resident_units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resident_id UUID REFERENCES users(id),
    unit_id UUID REFERENCES units(id),
    lease_start_date DATE,
    lease_end_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance ticket categories
CREATE TABLE ticket_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true
);

-- Main tickets table (text descriptions only, no photo attachments)
CREATE TABLE maintenance_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category_id UUID REFERENCES ticket_categories(id),
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
    status VARCHAR(20) CHECK (status IN ('open', 'assigned', 'in_progress', 'completed', 'closed')) DEFAULT 'open',
    resident_id UUID REFERENCES users(id) NOT NULL,
    unit_id UUID REFERENCES units(id) NOT NULL,
    assigned_to UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Ticket comments for communication
CREATE TABLE ticket_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID REFERENCES maintenance_tickets(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    comment TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_maintenance_tickets_resident_id ON maintenance_tickets(resident_id);
CREATE INDEX idx_maintenance_tickets_assigned_to ON maintenance_tickets(assigned_to);
CREATE INDEX idx_maintenance_tickets_status ON maintenance_tickets(status);
CREATE INDEX idx_maintenance_tickets_created_at ON maintenance_tickets(created_at);
CREATE INDEX idx_ticket_comments_ticket_id ON ticket_comments(ticket_id);
CREATE INDEX idx_units_property_id ON units(property_id);
CREATE INDEX idx_resident_units_resident_id ON resident_units(resident_id);
CREATE INDEX idx_resident_units_unit_id ON resident_units(unit_id);

-- Insert sample data
INSERT INTO properties (name, address, city, state, zip_code) VALUES 
    ('Sunset Apartments', '123 Main St, Anytown, ST 12345', 'Anytown', 'ST', '12345');

-- Insert sample ticket categories
INSERT INTO ticket_categories (name, description) VALUES 
    ('Plumbing', 'Water, pipes, fixtures, drains'),
    ('Electrical', 'Wiring, outlets, switches, lighting'),
    ('HVAC', 'Heating, ventilation, air conditioning'),
    ('Appliances', 'Refrigerator, stove, dishwasher, etc.'),
    ('Structural', 'Walls, floors, ceilings, doors'),
    ('Pest Control', 'Bugs, rodents, extermination'),
    ('Landscaping', 'Yard maintenance, plants, outdoor areas'),
    ('Other', 'Miscellaneous maintenance issues');

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON properties
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_tickets_updated_at BEFORE UPDATE ON maintenance_tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
