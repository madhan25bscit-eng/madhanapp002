# CivicPulse — Responsive Civic Complaints Application

A complete, mobile-first, responsive civic complaints registration, tracking, and administration web application built with HTML, CSS, and vanilla JavaScript. No build step or external dependencies required—open any page directly in a browser.

## Application Pages & Modules

| Page | File | Description |
| --- | --- | --- |
| **Citizen App (Home)** | `index.html` | Mobile-first interface with Discover, Register, Guide, My Cases, and quick portal strip |
| **Login & Registration** | `auth.html` | Tabbed Sign In / Create Account with validation, password toggle, and session state |
| **Category Selection** | `categories.html` | Searchable, filterable grid of 8 civic complaint categories with SLA targets |
| **Complaint Submission** | `submit.html` | 3-section intake form with multi-photo drag-and-drop upload, pin code, and GPS support |
| **Citizen Dashboard** | `dashboard.html` | KPI summary cards, category/status charts, filters, and CSV export |
| **Admin Dashboard** | `admin.html` | Dark sidebar console for department assignment, priority override, and status control |
| **Admin Management** | `manage.html` | Split-pane case inspector with officer assignment and timestamped internal notes |
| **Complaint Tracker** | `track.html` | Reference ID lookup with 4-stage vertical status timeline |
| **Quick Status Check** | `status.html` | Instant exact-ID status check with progress bar and filters |
| **Complaints History** | `history.html` | Chronological record with search, category filter, sorting, and print view |
| **Saved & Progress** | `saved.html` | Unified view of saved drafts, requirement checklists, and progress history |
| **Notifications** | `notifications.html` | Resolution notifications center with unread badge and mark-all-read |
| **Departments** | `departments.html` | Municipal department directory with helplines, emails, hours, and SLAs |
| **Service Guide & FAQs** | `guide.html` | Step-by-step filing guide, requirements, next steps, and 8 FAQs |

### Dedicated Issue Modules
- **Roads & Potholes:** `roads.html`
- **Streetlights:** `streetlights.html`
- **Water Supply:** `water.html`
- **Garbage & Waste:** `garbage.html`
- **Drainage & Flooding:** `drainage.html`
- **Public Toilets:** `toilets.html`

## Data Persistence
All modules share client-side `localStorage` keys so complaints submitted in one page appear everywhere immediately:
- `civicpulse_cases_v1` — Submitted civic complaints
- `civicpulse_draft_v1` — Auto-saved complaint draft
- `civicpulse_checks_v1` — Requirements checklist progress
- `civicpulse_users_v1` / `civicpulse_session_v1` — User accounts and active session
- `civicpulse_read_notifs_v1` — Notification read states

## How to Run
Open `index.html` in any modern web browser.
