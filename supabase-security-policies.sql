-- PROPPIE Security Policies - Row Level Security (RLS)
-- Run this in your Supabase SQL Editor to enable security

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE resident_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_attachments ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid()::text = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid()::text = id);

CREATE POLICY "Property managers can view users in their properties" ON users
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM properties p
            WHERE p.manager_id = auth.uid()::text
            AND p.id = users.property_id
        )
        OR auth.uid()::text = id
    );

-- Properties table policies  
CREATE POLICY "Property managers can view their properties" ON properties
    FOR SELECT USING (manager_id = auth.uid()::text);

CREATE POLICY "Property managers can update their properties" ON properties
    FOR UPDATE USING (manager_id = auth.uid()::text);

CREATE POLICY "Tenants can view their property" ON properties
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users u
            WHERE u.id = auth.uid()::text
            AND u.property_id = properties.id
        )
    );

-- Units table policies
CREATE POLICY "Property managers can manage units in their properties" ON units
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM properties p
            WHERE p.id = units.property_id
            AND p.manager_id = auth.uid()::text
        )
    );

CREATE POLICY "Tenants can view units in their property" ON units
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users u
            JOIN properties p ON p.id = u.property_id
            WHERE u.id = auth.uid()::text
            AND p.id = units.property_id
        )
    );

-- Resident units table policies
CREATE POLICY "Property managers can manage tenant assignments" ON resident_units
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM units u
            JOIN properties p ON p.id = u.property_id
            WHERE u.id = resident_units.unit_id
            AND p.manager_id = auth.uid()::text
        )
    );

CREATE POLICY "Tenants can view their own assignments" ON resident_units
    FOR SELECT USING (resident_id = auth.uid()::text);

-- Ticket categories policies (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view ticket categories" ON ticket_categories
    FOR SELECT USING (auth.role() = 'authenticated');

-- Maintenance tickets policies
CREATE POLICY "Tenants can view and create their own tickets" ON maintenance_tickets
    FOR ALL USING (resident_id = auth.uid()::text);

CREATE POLICY "Property managers can manage tickets in their properties" ON maintenance_tickets
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM units u
            JOIN properties p ON p.id = u.property_id
            WHERE u.id = maintenance_tickets.unit_id
            AND p.manager_id = auth.uid()::text
        )
    );

-- Ticket comments policies
CREATE POLICY "Users can view comments on accessible tickets" ON ticket_comments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM maintenance_tickets mt
            WHERE mt.id = ticket_comments.ticket_id
            AND (
                mt.resident_id = auth.uid()::text
                OR EXISTS (
                    SELECT 1 FROM units u
                    JOIN properties p ON p.id = u.property_id
                    WHERE u.id = mt.unit_id
                    AND p.manager_id = auth.uid()::text
                )
            )
        )
    );

CREATE POLICY "Users can create comments on accessible tickets" ON ticket_comments
    FOR INSERT WITH CHECK (
        user_id = auth.uid()::text
        AND EXISTS (
            SELECT 1 FROM maintenance_tickets mt
            WHERE mt.id = ticket_comments.ticket_id
            AND (
                mt.resident_id = auth.uid()::text
                OR EXISTS (
                    SELECT 1 FROM units u
                    JOIN properties p ON p.id = u.property_id
                    WHERE u.id = mt.unit_id
                    AND p.manager_id = auth.uid()::text
                )
            )
        )
    );

-- Ticket attachments policies
CREATE POLICY "Users can view attachments on accessible tickets" ON ticket_attachments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM maintenance_tickets mt
            WHERE mt.id = ticket_attachments.ticket_id
            AND (
                mt.resident_id = auth.uid()::text
                OR EXISTS (
                    SELECT 1 FROM units u
                    JOIN properties p ON p.id = u.property_id
                    WHERE u.id = mt.unit_id
                    AND p.manager_id = auth.uid()::text
                )
            )
        )
    );

CREATE POLICY "Users can upload attachments to accessible tickets" ON ticket_attachments
    FOR INSERT WITH CHECK (
        uploaded_by = auth.uid()::text
        AND EXISTS (
            SELECT 1 FROM maintenance_tickets mt
            WHERE mt.id = ticket_attachments.ticket_id
            AND (
                mt.resident_id = auth.uid()::text
                OR EXISTS (
                    SELECT 1 FROM units u
                    JOIN properties p ON p.id = u.property_id
                    WHERE u.id = mt.unit_id
                    AND p.manager_id = auth.uid()::text
                )
            )
        )
    );

-- Functions to help with role checking
CREATE OR REPLACE FUNCTION is_property_manager()
RETURNS boolean AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM users
        WHERE id = auth.uid()::text
        AND role = 'property_manager'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_tenant()
RETURNS boolean AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM users
        WHERE id = auth.uid()::text
        AND role = 'tenant'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;