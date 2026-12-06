# LPU Hostel Allocation and Roommate Matching System

A web application for student hostel applications, roommate matching, room allocation, and warden administration at Lovely Professional University. The interface uses the project's cream and orange theme.

## Project screenshot

![LPU Hostel Portal homepage](public/images/project-homepage.png)

## Features

### Student portal

- Individual and group hostel applications with hostel, room category, AC preference, floor, and lifestyle choices.
- Optional roommate matching with send, accept, and decline requests; mutually accepted pairs can be allocated together.
- Application tracker with allocation details and student notifications.
- Mess plan selection, fee payment submission, room swap requests, and hostel tour pages.
- Gender-specific hostel recommendations: BH blocks for boys and GH blocks for girls.

### Warden and admin portal

- Review applications by status, hostel wing, block, category, and booking type.
- Run smart allocation using eligibility, preferences, roommate groups, and CGPA priority; perform manual room and bed assignments when needed.
- View occupied rooms and allocated students by BH/GH, block, floor, and room category. Vacant rooms are hidden from the floor map.
- Manage roommate pair allotments, room swaps, fee verification, mess subscriptions, and notifications.
- Review allocation outcomes and occupancy reports.

## Contributions

- **Rajat Singh** — Student and admin portal development; smart allocation, application filters, allocation reports, and occupied-room floor map improvements.
- **Yash Gupta** — Group booking and allocation workflows; database seeding and data fixes; admin dashboard, room swaps, student notifications, and deployment fixes.
- **Aditi Jaiswal** — Backend development.

Contributor areas reflect project history and the work represented in the repository; individual feature ownership may overlap.

## Technology

- Next.js 14 and React 18
- Node.js and Express
- MongoDB and Mongoose
- Tailwind CSS

## Run locally

Requirements: Node.js 18 or later, npm, and MongoDB (the server also supports its configured in-memory fallback).

```bash
git clone https://github.com/rajatsingh535/Hostel-Allocation-and-Roomate-matching-Project-.git
cd Hostel-Allocation-and-Roomate-matching-Project-
npm install
npm run dev
```

The development command starts the web app at `http://localhost:3000` and API at `http://localhost:5000`.

Optional environment settings can be copied from `.env.example`.

## Repository

[GitHub repository](https://github.com/rajatsingh535/Hostel-Allocation-and-Roomate-matching-Project-)

## License

MIT. See [LICENSE](LICENSE).
