# MECT education trust demo

Run `node serve.cjs` and open http://127.0.0.1:4173.

Buildless HTML, CSS and JavaScript. The `dist` directory is deployable as a static site.

Features: redesigned navy/coral responsive homepage, accessible department navigation dropdown, department filtering, course search and duration filters, individual hash-linked course pages, dedicated preschool page with activities and parent FAQs, course editor and enquiry preview.

The CMS is a public demonstration stored only in browser localStorage (`mect-courses-v1`). It is not an authenticated admin system. The adviser uses keyword matching over the current catalogue; it does not call an AI model. Enquiries are neither stored nor sent. Course content, branding and photography are illustrative. Google Fonts and Unsplash images need internet access.

Before production: confirm official branding and course content, add authenticated administration and a shared database, integrate a server-side AI adviser grounded in published courses, and connect admissions forms with consent and delivery handling.
