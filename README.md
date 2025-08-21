# PROPPIE MVP - Property Maintenance Management

A simplified property maintenance management system built with Next.js and Supabase.

## Features

- **Text-based maintenance requests**: Residents can submit tickets with description and apartment area
- **Apartment area dropdown**: Kitchen, Bathroom, Living Room, Bedroom, Balcony/Patio, Hallway, Other
- **Status tracking**: Open → In Progress → Completed
- **Role-based dashboards**: Different views for residents and managers
- **Real-time updates**: Tickets update immediately when status changes

## Tech Stack

- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Deployment**: Vercel (frontend) + Supabase (backend)

## Getting Started

### 1. Set up Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key
3. Update `.env.local` with your Supabase credentials
4. Run the SQL schema from `database-schema.sql` in your Supabase SQL editor

### 2. Install and run locally

```bash
cd proppie-mvp
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### 3. Database Schema

The MVP uses 3 simple tables:

- **users**: Residents and managers
- **properties**: Property information
- **tickets**: Maintenance requests with status tracking

### 4. Demo Mode

The app currently runs in demo mode with mock users. Click "Switch to Manager/Resident" to test both roles:

- **Resident view**: Submit new tickets and view your requests
- **Manager view**: See all tickets and update their status

## Deployment

1. **Deploy frontend to Vercel**:
   ```bash
   npx vercel
   ```

2. **Set environment variables** in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Next Steps

- Add real user authentication
- Add email notifications
- Add photo uploads for maintenance requests
- Add multi-property support
- Add maintenance staff role
