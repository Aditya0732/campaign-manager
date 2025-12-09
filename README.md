# Campaign Manager - Track and analyze campaigns & placements

An internal tool for **Social Booster Media** to manage client campaigns and track content/engagement placements across platforms (YouTube, Reddit).

This prototype demonstrates how Social Booster Media could plan and track strategic visibility campaigns aligned with their current services.

## 🌐 Live Demo

**Frontend (Vercel):** [https://campaign-manager-lovat.vercel.app/](https://campaign-manager-lovat.vercel.app/)

**Backend API (Railway):** [https://campaign-manager-production-9c38.up.railway.app/api/](https://campaign-manager-production-9c38.up.railway.app/api/)

## Features

### Core CRUD Operations

- **Clients**: Manage client companies with details like website, industry, and notes
- **Campaigns**: Create campaigns with target keywords, goals, and date ranges
- **Placements**: Track content placements across YouTube and Reddit

### Third-Party API Integrations

- **YouTube Data API**: Search for high-value videos to target for engagement
- **Reddit Search**: Find relevant threads for strategic comment placements

### Data Visualization

- **Dashboard**: Overview of all placements with interactive charts
- **Platform breakdown**: Bar chart showing placements by platform (YouTube vs Reddit)
- **Status breakdown**: Bar chart showing placement status distribution

## Tech Stack

### Backend

- **Django 5+** with Django REST Framework
- **PostgreSQL** (Supabase compatible) / SQLite for development
- Python 3.10+

### Frontend

- **Next.js 16** with App Router
- **TypeScript**
- **Tailwind CSS v4**
- **shadcn/ui** components
- **React Query** for data fetching
- **Recharts** for data visualization

## Project Structure

```
campaign-manager/
├── backend/
│   ├── apps/
│   │   └── core/
│   │       ├── models.py          # Client, Campaign, ContentPlacement
│   │       ├── serializers.py     # DRF serializers
│   │       ├── views.py           # API viewsets
│   │       ├── urls.py            # URL routing
│   │       └── services/
│   │           ├── youtube_service.py
│   │           └── reddit_service.py
│   ├── config/
│   │   ├── settings.py
│   │   └── urls.py
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/
    ├── app/
    │   ├── page.tsx               # Dashboard
    │   ├── clients/
    │   │   ├── page.tsx           # Clients list
    │   │   └── [id]/page.tsx      # Client detail + campaigns
    │   ├── campaigns/
    │   │   ├── page.tsx           # All campaigns
    │   │   └── [id]/page.tsx      # Campaign detail + placements
    │   └── placements/
    │       └── page.tsx           # All placements
    ├── components/
    │   ├── charts/
    │   ├── forms/
    │   ├── integrations/
    │   └── layout/
    └── lib/
        ├── api-client.ts
        └── types.ts
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Create and activate a virtual environment:

```bash
python -m venv venv

# Windows
.\venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Create a `.env` file:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000

# For Supabase PostgreSQL (get from Supabase Dashboard > Settings > Database > Connection string):
DATABASE_URL=postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres

# YouTube Data API key (optional - get from Google Cloud Console):
YOUTUBE_API_KEY=your-youtube-api-key
```

**Supabase Setup:**

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **Settings > Database**
3. Copy the **Connection string (URI)**
4. Replace `[YOUR-PASSWORD]` with your database password
5. Add it as `DATABASE_URL` in your `.env` file

If `DATABASE_URL` is not set, the app will use SQLite for local development.

5. Run migrations:

```bash
python manage.py migrate
```

6. Start the development server:

```bash
python manage.py runserver 8000
```

### Frontend Setup

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file (optional - defaults to localhost:8000):

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

### Clients

- `GET /api/clients/` - List all clients
- `POST /api/clients/` - Create a client
- `GET /api/clients/:id/` - Get client details
- `PATCH /api/clients/:id/` - Update a client
- `DELETE /api/clients/:id/` - Delete a client

### Campaigns

- `GET /api/campaigns/` - List all campaigns
- `GET /api/campaigns/?client=:id` - List campaigns for a client
- `POST /api/campaigns/` - Create a campaign
- `GET /api/campaigns/:id/` - Get campaign details with placements
- `PATCH /api/campaigns/:id/` - Update a campaign
- `DELETE /api/campaigns/:id/` - Delete a campaign

### Placements

- `GET /api/placements/` - List all placements
- `GET /api/placements/?campaign=:id` - List placements for a campaign
- `POST /api/placements/` - Create a placement
- `PATCH /api/placements/:id/` - Update a placement
- `DELETE /api/placements/:id/` - Delete a placement

### Dashboard

- `GET /api/dashboard/summary/` - Get dashboard statistics

### Integrations

- `GET /api/integrations/youtube/search?query=...` - Search YouTube videos
- `GET /api/integrations/reddit/search?query=...` - Search Reddit threads

## Database Schema

### Client

| Field    | Type    | Description         |
| -------- | ------- | ------------------- |
| id       | Integer | Primary key         |
| name     | String  | Client company name |
| website  | URL     | Company website     |
| industry | String  | Industry category   |
| notes    | Text    | Additional notes    |

### Campaign

| Field           | Type       | Description                      |
| --------------- | ---------- | -------------------------------- |
| id              | Integer    | Primary key                      |
| client          | ForeignKey | Related client                   |
| name            | String     | Campaign name                    |
| target_keywords | Text       | Comma-separated keywords         |
| goal            | Text       | Campaign objective               |
| status          | Enum       | planned/active/completed/on_hold |
| start_date      | Date       | Campaign start date              |
| end_date        | Date       | Campaign end date                |

### ContentPlacement

| Field          | Type       | Description                       |
| -------------- | ---------- | --------------------------------- |
| id             | Integer    | Primary key                       |
| campaign       | ForeignKey | Related campaign                  |
| platform       | Enum       | youtube/reddit                    |
| title          | String     | Content title                     |
| target_url     | URL        | Link to content                   |
| placement_type | String     | comment/post/reply/etc            |
| status         | Enum       | planned/in_progress/live/rejected |
| impressions    | Integer    | View count                        |
| clicks         | Integer    | Click count                       |
| engagements    | Integer    | Engagement count                  |

## Environment Variables

### Backend

| Variable             | Description                  | Required         |
| -------------------- | ---------------------------- | ---------------- |
| SECRET_KEY           | Django secret key            | Yes              |
| DEBUG                | Debug mode (True/False)      | No               |
| DATABASE_URL         | PostgreSQL connection string | No (uses SQLite) |
| YOUTUBE_API_KEY      | YouTube Data API v3 key      | No               |
| ALLOWED_HOSTS        | Comma-separated hosts        | Yes              |
| CORS_ALLOWED_ORIGINS | Comma-separated origins      | Yes              |

### Frontend

| Variable                 | Description     | Required                        |
| ------------------------ | --------------- | ------------------------------- |
| NEXT_PUBLIC_API_BASE_URL | Backend API URL | No (defaults to localhost:8000) |

## Deployment

### Backend (Render/Railway/Fly.io)

1. Set environment variables
2. Connect PostgreSQL database (or Supabase)
3. Run migrations on deploy
4. Configure CORS for frontend domain

### Frontend (Vercel)

1. Connect GitHub repository
2. Set `NEXT_PUBLIC_API_BASE_URL` to your backend URL
3. Deploy
