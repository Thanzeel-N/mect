# MECT Edupark — Next.js website

A responsive university-style website built with Next.js 16 App Router, React 19, JavaScript and CSS. MECT remains identified as an educational trust, not an accredited university.

## Run locally

Requires Node.js 20.9 or newer. From this folder:

```sh
npm install
backend\.venv\Scripts\python.exe backend/manage.py runserver
```

Start Next.js in a second terminal with `npm.cmd run dev`. Open http://127.0.0.1:3000 and sign in to the Next.js staff dashboard at http://127.0.0.1:3000/staff/edupark. Manage accounts and permissions at http://127.0.0.1:8000/staff/edupark/. Both use the same local Django staff accounts. The dashboard connects directly to the loopback Django service in development.

For a fresh Windows checkout, run these commands before starting Django.

```powershell
py -3.12 -m venv backend/.venv
backend/.venv/Scripts/python.exe -m pip install -r backend/requirements.txt
backend/.venv/Scripts/python.exe backend/manage.py migrate
backend/.venv/Scripts/python.exe backend/manage.py createsuperuser
```

Migrations import the seven programmes once. Under Courses, edit total and filled seats, change visibility, upload a photo or delete a course. Blank capacity displays a prompt to contact admissions. Under Announcements, enable a message and optionally set a link, priority and schedule in Indian time. All active messages scroll together, highest priority first. Visible pages refresh every 30 seconds. Back up backend/db.sqlite3 and backend/media together. Local development settings are for loopback only.

## Build and test

```sh
npm run build
npm run start
npm run test:e2e
```

Browser tests use installed Google Chrome and start the production server automatically. Build before testing. Screenshots are generated under `test-results/`.

## Pages and features

- University-style home page, academic departments, and campus experience.
- `/courses`: search, department filtering and duration filtering.
- `/courses/[slug]`: seven programme pages with syllabus, eligibility and enquiry links.
- `/admissions`: validated enquiry preview, editable draft and mailto handoff; no automatic sending or database storage.
- `/about`, `/campus`, `/contact`, `/preschool`, and a custom 404 page.
- Responsive navigation, keyboard focus styles, reduced-motion support and local optimised images.

## Edit the website

- `app/`: page routes and global styles.
- `components/`: shared navigation, cards, catalogue and admissions form.
- Django admin manages programmes. The department labels live in `lib/departments.js`.
- `public/images/`: local illustrative photographs; sources in `lib/image-sources.json`.
- `public/assets/`: original MECT logo and leadership photograph.

The original static prototype remains in `dist/` and can still run separately using `node serve.cjs`. Its localStorage CMS, announcement editor and keyword adviser are legacy features and are not part of the new Next.js app. Existing browser-local course edits are not imported; the new catalogue uses the original seed data.

Course details and photographs are illustrative; confirm official fees, eligibility, schedules and certification before publishing. Contact and institutional information are carried over from the original project. Admissions uses the visitor’s email application. Outfit and Roboto Slab are bundled with the website. Deploy this app to a Next.js-compatible Node host; `dist/` is the old prototype, not the Next.js build.
