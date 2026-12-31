# Compla — Responsive Civic Complaints Application

A complete, mobile-first, responsive civic complaints registration, tracking, and administration application built with HTML, CSS, and vanilla JavaScript, packaged as an Android APK via GitHub Actions.

## Download Android APK

- **Direct APK Download:** [Download compla.apk](https://github.com/madhan25bscit-eng/madhanapp002/releases/latest/download/compla.apk)
- **All Releases:** https://github.com/madhan25bscit-eng/madhanapp002/releases

## Application Pages & Modules

| Page | File | Description |
| --- | --- | --- |
| **Compla App (Home)** | `index.html` | Mobile-first interface with Discover, Register, Guide, My Cases, Tamil/English toggle, and quick portal strip |
| **Login & Registration** | `auth.html` | Tabbed Sign In / Create Account with validation, password toggle, and session state |
| **Citizen Profile** | `profile.html` | Profile details, default ward, language preference, and complaint activity stats |
| **Category Selection** | `categories.html` | Searchable, filterable grid of 8 civic complaint categories with SLA targets |
| **Complaint Submission** | `submit.html` | 3-section intake form with multi-photo drag-and-drop upload, pin code, GPS support, and sequential Ref IDs |
| **Citizen Dashboard** | `dashboard.html` | KPI summary cards, category/status charts, filters, and CSV export |
| **Admin Dashboard** | `admin.html` | Dark sidebar console for department assignment, priority override, and status control |
| **Admin Management** | `manage.html` | Split-pane case inspector with officer assignment, reassignment audit history, resolution proof upload, and internal notes |
| **Admin Analytics** | `analytics.html` | Real-time insights on category volume, priority distribution, workflow funnel, and department performance |
| **Complaint Tracker** | `track.html` | Reference ID lookup with 4-stage vertical status timeline |
| **Quick Status Check** | `status.html` | Instant exact-ID status check with progress bar and filters |
| **Search Complaints** | `search.html` | Full-text search with category, status, and priority filters |
| **Complaints History** | `history.html` | Chronological record with search, category filter, sorting, and print view |
| **Date & Time Records** | `records.html` | Exact submission timestamps and date-range audit log |
| **Saved & Progress** | `saved.html` | Unified view of saved drafts, requirement checklists, and progress history |
| **Notifications** | `notifications.html` | Resolution notifications center with unread badge and mark-all-read |
| **Priority Levels** | `priorities.html` | 4-tier urgency board (`Critical`, `High`, `Normal`, `Low`) with inline priority updates |
| **Department-Wise View** | `dept-complaints.html` | Browse and manage complaints grouped by municipal department |
| **Departments Directory** | `departments.html` | Municipal department directory with helplines, emails, hours, and SLAs |
| **Service Guide & FAQs** | `guide.html` | Step-by-step filing guide, requirements, next steps, and 8 FAQs |
| **Citizen Feedback** | `feedback.html` | 5-star satisfaction rating form and community feedback list |
| **Help & Support** | `support.html` | Toll-free helpline, email support, and ticket submission |
| **Complaint Receipts** | `receipt.html` | Downloadable (`.txt`) and printable acknowledgment receipts |
| **Report Generator** | `report.html` | Filterable summary reports exported as CSV, JSON, or PDF |

### Dedicated Issue Modules
- **Emergency Civic Complaints:** `emergency.html`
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
- `civicpulse_feedback_v1` — Citizen feedback reviews
- `civicpulse_support_v1` — Help & support tickets
- `civicpulse_lang_v1` — Selected language (`en` / `ta`)
- `civicpulse_ref_seq_v1` — Sequential complaint reference ID counter

## How to Run
- **Android:** Download and install [`compla.apk`](https://github.com/madhan25bscit-eng/madhanapp002/releases/latest/download/compla.apk).
- **Web:** Open `index.html` in any modern web browser.
