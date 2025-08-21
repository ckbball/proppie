# PROPPIE MVP Setup Guide

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account (free at https://supabase.com)

## Quick Start

### 1. Clone and Install Dependencies

```bash
cd proppie-mvp
npm install
```

### 2. Set Up Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for project to be ready (2-3 minutes)
3. Go to **Settings → API** and copy:
   - `Project URL`
   - `anon/public key`
   - `service_role key` (keep this secret!)

### 3. Configure Environment Variables

1. Copy `env.example` to `.env.local`
2. Fill in your Supabase credentials:

```bash
cp env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

### 4. Set Up Database

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `database-schema-complete.sql`
4. Click **Run** to execute the schema

### 5. Configure Authentication

1. In Supabase dashboard, go to **Authentication → Settings**
2. Configure your site URL: `http://localhost:3000`
3. Set redirect URLs:
   - `http://localhost:3000`
   - `http://localhost:3000/auth/callback`

### 6. Set Up File Storage

1. Go to **Storage** in your Supabase dashboard
2. Create a new bucket called `ticket-attachments`
3. Set bucket to public (for MVP - can be restricted later)

### 7. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
proppie-mvp/
├── src/
│   ├── app/                 # Next.js app router
│   ├── components/          # React components
│   │   ├── auth/           # Authentication components
│   │   └── ...             # Other components
│   ├── contexts/            # React contexts (AuthContext)
│   ├── lib/                 # Utilities and configurations
│   └── types/               # TypeScript type definitions
├── database-schema-complete.sql  # Complete database schema
├── env.example              # Environment variables template
└── SETUP.md                 # This file
```

## Database Schema

The MVP uses 8 main tables:

- **users** - User accounts and profiles
- **properties** - Property information
- **units** - Individual units within properties
- **resident_units** - Resident assignments to units
- **ticket_categories** - Maintenance ticket categories
- **maintenance_tickets** - Main ticket records
- **ticket_comments** - Communication on tickets
- **ticket_attachments** - File uploads for tickets

## Authentication Flow

1. Users sign up with email/password
2. Supabase sends email verification
3. Users can sign in after verification
4. Role-based access control (resident, manager, maintenance)
5. Protected routes based on authentication status

## Development Notes

### Current Status
- ✅ Phase 1.1: Database Schema (Complete)
- ✅ Phase 1.2: Authentication System (Complete)
- ✅ Phase 1.3: User Management Foundation (Complete)
- 🔄 Phase 2: Enhanced Ticket System (In Progress)

### Next Steps
1. Implement Row Level Security (RLS) policies
2. Create enhanced ticket management components
3. Build photo upload functionality
4. Implement ticket assignment system

### Testing
- Create test users with different roles
- Test ticket creation and management
- Verify authentication flows
- Test role-based access control

## Troubleshooting

### Common Issues

**"Invalid API key" error**
- Check your `.env.local` file
- Verify Supabase project URL and keys
- Ensure no extra spaces in environment variables

**Database connection errors**
- Verify database schema was created successfully
- Check Supabase project status
- Ensure RLS policies are configured

**Authentication not working**
- Check redirect URLs in Supabase dashboard
- Verify email templates are configured
- Check browser console for errors

### Getting Help

1. Check the [development plan](DEVELOPMENT-PLAN.md)
2. Review Supabase documentation
3. Check browser console for error messages
4. Verify environment variables are loaded

## Deployment

### Vercel (Recommended for MVP)

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

## Security Notes

- Never commit `.env.local` to version control
- Keep `SUPABASE_SERVICE_ROLE_KEY` secret
- Configure RLS policies before production
- Review Supabase security best practices
