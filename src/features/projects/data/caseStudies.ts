import type { CaseStudy } from "../types/caseStudy.types";

// Engineering case studies, keyed by project slug. Imported only by the
// server-rendered case study page, so none of this reaches the homepage bundle.
//
// Every claim here comes from the project's repository (code, migrations, CI
// workflows, docs) or from the live site. No invented users, traffic or metrics.
// Counts were taken on 2026-12-22; update them when the projects change.

const shot = (slug: string, file: string, alt: string, caption?: string) => ({
  src: `/images/projects/${slug}/${file}`,
  alt,
  width: 1440,
  height: 900,
  caption,
});

export const caseStudies: Record<string, CaseStudy> = {
  dlnova: {
    hero: shot(
      "dlnova",
      "home.png",
      "DLNova homepage: headline 'Learn to code. Build for the world.', a code sample with its output, and counts of 23 courses, 937 lessons, 33 games and 5 learning paths.",
      "Live homepage. The counts are read from the database, not written into the page.",
    ),
    facts: [
      { label: "Live content", value: "23 courses, 937 lessons" },
      { label: "Schema", value: "50 tables, 47 Flyway migrations" },
      { label: "Test files", value: "64 backend, 56 frontend" },
      { label: "API", value: "Spring Boot modular monolith" },
    ],

    problem:
      "Beginners usually learn from scattered tutorials with no clear order and no way to check what they understood. DLNova organises programming into courses, modules and lessons, checks answers on the server, and tracks progress, so a learner always knows what comes next and whether they are ready for it.",
    objectives: [
      "Lessons readable without an account; progress, exercises and certificates with one",
      "Answers graded by the server, never by the browser",
      "Admins author, review and publish content without touching code",
      "Run student code safely, isolated from the API and the database",
      "A schema that can change every week without breaking production",
    ],

    role: "Sole developer: product, architecture, backend, frontend, database, content tooling and operations.",
    ownership: [
      "Designed the modular-monolith API (courses, progress, forms, games, certificates, search, security) and its conventions",
      "Designed the PostgreSQL schema and own every Flyway migration",
      "Built the Next.js learner site and the separate admin area",
      "Built the sandboxed code runner and its security tests",
      "Wrote the CI pipeline, the deployment plan and the production audits",
    ],

    architecture: {
      summary:
        "The browser only ever talks to the Next.js origin. Pages and the /api routes on Vercel call the Spring Boot API server-side, so there is no CORS setup and the session cookie stays on one domain. Student code never runs inside the API: it goes to a separate runner that starts a throwaway container per run.",
      tiers: [
        { label: "Client", nodes: [{ name: "Browser", detail: "Learner and admin" }], link: "HTTPS, one origin" },
        {
          label: "Web",
          nodes: [{ name: "Next.js 16 on Vercel", detail: "App Router, server-side proxy for /api/student and /api/admin" }],
          link: "Server-side fetch (API_INTERNAL_URL)",
        },
        {
          label: "API",
          nodes: [{ name: "Spring Boot 3 on Render", detail: "Java 21, Docker, feature packages" }],
          link: "JDBC · S3 API · HTTPS with shared secret",
        },
        {
          label: "Data and services",
          nodes: [
            { name: "PostgreSQL 16", detail: "Flyway-owned schema" },
            { name: "Object storage", detail: "MinIO, database fallback" },
            { name: "Code runner", detail: "Not deployed yet. Container per run, no network", optional: true },
          ],
        },
      ],
      notes: [
        "Dashed: the code runner is built and tested but not yet deployed. Render cannot run a Docker daemon, so it needs its own VM.",
      ],
    },

    flows: [
      {
        title: "Checking an exercise answer",
        summary:
          "The answer is graded inside the API. The browser never receives the solution, only whether the answer was right.",
        participants: [
          { name: "Browser", detail: "Learner" },
          { name: "Next.js", detail: "Vercel, server-side proxy" },
          { name: "Spring Boot API", detail: "Render" },
          { name: "PostgreSQL" },
        ],
        steps: [
          { from: "Browser", to: "Next.js", label: "Submit answer, with the session cookie" },
          { from: "Next.js", to: "Spring Boot API", label: "POST /api/v1/exercises/{id}/check with the bearer token" },
          { from: "Spring Boot API", to: "PostgreSQL", label: "Find session by the token's SHA-256 (cached up to 30 s)" },
          { from: "Spring Boot API", to: "PostgreSQL", label: "Load the exercise and its solution" },
          { from: "Spring Boot API", to: "Spring Boot API", label: "Grade the answer on the server" },
          { from: "Spring Boot API", to: "PostgreSQL", label: "Save submission: CORRECT or INCORRECT" },
          { from: "Spring Boot API", to: "Next.js", label: "Result only, no solution", reply: true },
          { from: "Next.js", to: "Browser", label: "Show feedback and progress", reply: true },
        ],
      },
      {
        title: "Running student code",
        summary:
          "Code never runs inside the API. Each run gets its own throwaway container with no network and hard limits.",
        participants: [
          { name: "Browser" },
          { name: "Next.js" },
          { name: "Spring Boot API" },
          { name: "Code runner", detail: "Separate service" },
          { name: "Container", detail: "gVisor, one per run" },
        ],
        steps: [
          { from: "Browser", to: "Next.js", label: "Run code" },
          { from: "Next.js", to: "Spring Boot API", label: "POST /api/v1/compiler/run with the edge secret and visitor header" },
          { from: "Spring Boot API", to: "Spring Boot API", label: "Rate-limit per visitor (rightmost forwarded address)" },
          { from: "Spring Boot API", to: "Code runner", label: "HTTPS with a shared secret" },
          { from: "Code runner", to: "Container", label: "Start: no network; limits on time, memory, processes, output" },
          { from: "Container", to: "Code runner", label: "stdout, stderr, exit status", reply: true },
          { from: "Code runner", to: "Code runner", label: "Remove the container" },
          { from: "Code runner", to: "Spring Boot API", label: "Run result", reply: true },
          { from: "Spring Boot API", to: "Browser", label: "Output, through the Next.js proxy", reply: true },
        ],
        notes: [
          "The runner is built and covered by 26 security tests (fork bombs, output floods, network and filesystem access) but not yet deployed.",
        ],
      },
    ],

    stages: {
      title: "What each layer stops",
      summary:
        "Student code is untrusted, so no single check is relied on. Each layer removes one kind of abuse before the next one sees the request.",
      stages: [
        { name: "Next.js on Vercel", detail: "The only origin the browser calls. Vouches for who the visitor is.", tiles: [{ text: "Adds the edge secret" }, { text: "Sets the visitor key from the client address" }] },
        { name: "Spring Boot API", detail: "Reachable from the internet, so it checks again. Never runs student code.", tiles: [{ text: "Ignores forged visitor keys" }, { text: "Rate limit per visitor" }, { text: "20,000-character limit" }, { text: "Listed languages only" }] },
        { name: "Code runner", detail: "Its own machine, holding nothing else.", planned: true, tiles: [{ text: "Shared secret on every run" }, { text: "Firewall: only the API gets in" }, { text: "4 runs at once, 8 waiting" }, { text: "Refuses to listen publicly without TLS and a sandboxed runtime" }] },
        { name: "One container per run", detail: "Assumes the code is hostile. Deleted afterwards.", planned: true, tiles: [{ text: "No network" }, { text: "Read-only filesystem" }, { text: "Unprivileged user, no capabilities" }, { text: "Memory, CPU and process caps" }, { text: "Killed at the time limit" }, { text: "Output capped" }] },
      ],
      notes: ["Dashed: built and tested, but not deployed yet. The website and API are live."],
    },

    data: {
      summary:
        "Content is a strict hierarchy (category, course, module, lesson, exercise). Learner state hangs off users with composite keys, so 'one progress row per learner per lesson' is enforced by the database, not by code.",
      entities: [
        { name: "courses", fields: [{ name: "id", key: "pk" }, { name: "category_id", key: "fk" }, { name: "slug", type: "unique" }, { name: "status", type: "DRAFT · REVIEW · PUBLISHED" }, { name: "version", type: "optimistic lock" }] },
        { name: "modules", fields: [{ name: "id", key: "pk" }, { name: "course_id", key: "fk" }, { name: "sort_order" }] },
        { name: "lessons", fields: [{ name: "id", key: "pk" }, { name: "module_id", key: "fk" }, { name: "code_example" }, { name: "expected_output" }] },
        { name: "exercises", fields: [{ name: "id", key: "pk" }, { name: "lesson_id", key: "fk" }, { name: "type", type: "QUIZ · CODING · …" }, { name: "solution", type: "server only" }] },
        { name: "users", fields: [{ name: "id", key: "pk" }, { name: "email", type: "unique, lower-case" }, { name: "password_hash", type: "BCrypt" }] },
        { name: "user_sessions", fields: [{ name: "token_hash", key: "pk", type: "SHA-256" }, { name: "user_id", key: "fk" }, { name: "expires_at" }] },
        { name: "lesson_progress", fields: [{ name: "user_id", key: "pk fk" }, { name: "lesson_id", key: "pk fk" }, { name: "status" }, { name: "completed_at" }] },
        { name: "exercise_submissions", fields: [{ name: "id", key: "pk" }, { name: "user_id", key: "fk" }, { name: "exercise_id", key: "fk" }, { name: "status", type: "CORRECT · INCORRECT · SUBMITTED" }] },
      ],
      relations: [
        { from: "courses", to: "modules", cardinality: "1 to many" },
        { from: "modules", to: "lessons", cardinality: "1 to many" },
        { from: "lessons", to: "exercises", cardinality: "1 to many" },
        { from: "users", to: "user_sessions", cardinality: "1 to many" },
        { from: "users", to: "lesson_progress", cardinality: "1 to many", label: "one row per lesson" },
        { from: "lessons", to: "lesson_progress", cardinality: "1 to many" },
        { from: "exercises", to: "exercise_submissions", cardinality: "1 to many" },
        { from: "users", to: "exercise_submissions", cardinality: "1 to many" },
      ],
      layout: [
        ["courses", "modules", "lessons"],
        ["users", "lesson_progress", "exercises"],
        ["user_sessions", "exercise_submissions", ""],
      ],
      notes: [
        "Sessions store only a SHA-256 of the token, so a database leak cannot be replayed.",
        "Search uses trigram indexes (V2002) instead of unindexed %term% scans.",
        "Shown: 8 of 50 tables. The rest cover forms and question banks, games and leaderboards, certificates, feedback, analytics and admin audit logs.",
      ],
    },

    api: {
      summary:
        "REST under /api/v1, with admin routes under /api/v1/admin. Controllers handle HTTP, services own the rules and transactions, and DTOs are the contract. Public endpoints never return drafts or archived content.",
      endpoints: [
        { method: "GET", path: "/api/v1/courses/{slug}/curriculum", note: "Published modules and lessons only" },
        { method: "POST", path: "/api/v1/exercises/{id}/check", note: "Graded on the server; the solution never leaves it" },
        { method: "POST", path: "/api/v1/compiler/run", note: "Rate-limited per visitor, forwarded to the runner" },
        { method: "POST", path: "/api/v1/auth/register", note: "Same answer for new and existing emails" },
        { method: "GET", path: "/api/v1/me/courses/{slug}/progress", note: "Learner progress for one course" },
      ],
      decisions: [
        {
          title: "A modular monolith, not microservices",
          text: "One deployable with a package per feature. A single developer gets clear boundaries without network calls, distributed transactions or several pipelines to run.",
        },
        {
          title: "Opaque sessions with a short cache",
          text: "Random bearer tokens, stored hashed. A session lookup is one joined query, cached for up to 30 seconds. The trade-off is written down: another instance may accept an ended session for that long.",
        },
        {
          title: "The frontend proxies the API",
          text: "The browser never calls the API host. Cookies stay on one domain, CORS disappears, and the API can trust a visitor header only when it comes with the edge secret.",
        },
        {
          title: "Storage that degrades instead of failing",
          text: "If MinIO is missing or down, files go to the database (V26, FallbackObjectStorage), and a reconciler moves them back later. Uploads keep working on a host with no object storage.",
        },
        {
          title: "The production profile refuses unsafe settings",
          text: "With the prod profile, the API refuses to start on development credentials (ProductionSafetyCheck), and admin HTTP Basic is off.",
        },
      ],
    },

    challenges: [
      {
        title: "Running untrusted code safely",
        text: "Student code runs in a separate service that starts one container per run under gVisor, with no network and limits on time, memory, processes and output. A suite of 26 tests runs C, C++, Java, Python, JavaScript, TypeScript, Go and PHP, and checks that fork bombs, output floods and network or filesystem access are stopped.",
      },
      {
        title: "Flyway history that hid real mistakes",
        text: "Production was copied from a development database, so its history listed seed migrations that production does not ship. Lenient Flyway settings let it start, but would also have hidden a deleted or renamed migration. I wrote a one-time, backup-first baseline script and a numbering rule (schema V2001+, seed V1000–V1999), enforced by a MigrationNumberingTest. Then I switched production back to strict validation.",
      },
      {
        title: "A forgeable rate-limit key",
        text: "A security review found that the rate limiter trusted X-Forwarded-For, so any caller could pick its own key. When the tracker filled up, it would also block everyone. It now uses the rightmost forwarded address behind the proxy. The same review capped passwords at 72 UTF-8 bytes, because BCrypt silently ignores anything longer.",
      },
      {
        title: "Production quietly out of date",
        text: "A reliability audit showed the live API was older than the live frontend. A build failure was ruled out by building the image exactly as Render does. That narrowed it to the deploy configuration, and I documented it for the dashboard owner.",
      },
    ],

    delivery: {
      testing: [
        "Backend: 64 JUnit test files. Integration tests run against real PostgreSQL through Testcontainers and include content consistency checks.",
        "Frontend: 56 test files for the logic (Markdown safety, code highlighting, tools), plus Playwright end-to-end tests.",
        "Mobile journeys tested on Pixel 7 (Chromium) and iPhone 14 (WebKit) profiles.",
        "Code runner: 26 security and language tests against real containers.",
      ],
      pipeline: [
        { stage: "Backend", steps: ["JDK 21", "mvn test (Testcontainers)"] },
        { stage: "Frontend", steps: ["lint", "typecheck", "unit tests", "build"] },
        { stage: "Dependency scan", steps: ["npm audit (high)", "Trivy, pinned by commit"] },
        { stage: "E2E smoke", steps: ["PostgreSQL service", "API jar", "production build", "Playwright"] },
      ],
      deployment: [
        "Frontend on Vercel. API as a Docker web service on Render, with Render PostgreSQL on its private network.",
        "Readiness health check at /actuator/health/readiness. Secrets live only in the platform's settings.",
        "A Docker Compose setup for a shared VPS (Caddy, private MinIO) is also maintained.",
      ],
    },

    results: [
      "Live at dlnova.vercel.app with 23 courses, 937 lessons, 33 games and 5 learning paths.",
      "The whole stack is checked on every push: unit, integration, dependency scan and an end-to-end smoke test against a real database.",
      "Two written production audits (reliability, and security across 40 categories), each finding traced to a code change and a test.",
    ],
    lessons: [
      "Treat migrations as an append-only public API. The baseline clean-up cost more than strict settings would have from day one.",
      "Audit production, not just the repository. 'Merged' and 'deployed' were not the same thing.",
      "Write down trade-offs, like the session cache window, next to the code that makes them.",
    ],
    next: [
      "Deploy the code runner on its own VM, so coding exercises are checked by running them.",
      "Lock the API host so it only accepts traffic from the frontend.",
      "Fix the course catalogue page, which failed to load on the live site during this review.",
    ],

    gallery: [
      shot("dlnova", "course.png", "DLNova Java Programming course page: learning outcomes, curriculum by level, and a side panel with lesson count, time estimate and certificate rules."),
    ],
  },

  dlkroya: {
    hero: shot(
      "dlkroya",
      "seller-dashboard.png",
      "DLKroya seller dashboard in Khmer: orders waiting by status, sales, completed orders, average order value and cancellations compared with the previous period, and a sales chart.",
      "Seller dashboard, from a local run with seed data. Each figure is compared with the previous period of the same length.",
    ),
    facts: [
      { label: "Status", value: "Built and tested, not deployed" },
      { label: "Schema", value: "30 tables, 21 Flyway migrations" },
      { label: "Test files", value: "22 backend, 33 frontend" },
      { label: "Payments", value: "ABA PayWay and cash" },
    ],

    problem:
      "Home cooks in Cambodia sell through chat apps: no menu, no order tracking and no record of payment. KROYA is a Khmer-language marketplace where approved sellers list dishes, buyers order and pay, and an admin team handles moderation.",
    objectives: [
      "Khmer-first interface, with prices in whole riel",
      "Correct money handling: server-side pricing and verified payments",
      "Approved sellers only, with moderation for dishes, shops, users and photos",
      "Works with or without object storage and email in development",
      "Deployable on a small VPS with backups and alerts",
    ],

    role: "Sole developer: product scope, design implementation, backend, frontend, payments, infrastructure and operations tooling.",
    ownership: [
      "Designed the domain: accounts, sellers, catalogue, cart, orders, payments, moderation and fees",
      "Built the Spring Boot API and the PayWay integration, including signature checks and payment verification",
      "Built the Next.js frontend with a workspace for each role (guest, buyer, seller, admin)",
      "Built the photo-moderation pipeline, the backups with restore rehearsal, and the Telegram monitoring",
    ],

    architecture: {
      summary:
        "Caddy in front, Next.js for the website and a single Spring Boot API split by feature. PostgreSQL holds the data, Redis holds rate limits and short-lived codes, and S3-compatible storage holds images. Payments go to ABA PayWay, and are only trusted after the API asks PayWay directly.",
      tiers: [
        { label: "Client", nodes: [{ name: "Browser", detail: "Website; an iOS app later" }], link: "HTTPS through Caddy" },
        {
          label: "Edge and web",
          nodes: [
            { name: "Caddy", detail: "TLS, reverse proxy" },
            { name: "Next.js 16", detail: "Redux Toolkit, RTK Query" },
          ],
          link: "/api/v1 · HttpOnly cookies + CSRF",
        },
        {
          label: "API",
          nodes: [{ name: "Spring Boot", detail: "Java 21, feature packages, Flyway" }],
          link: "JDBC · Redis · S3 · HTTPS",
        },
        {
          label: "Data and services",
          nodes: [
            { name: "PostgreSQL 16" },
            { name: "Redis 8", detail: "OTP, rate limits" },
            { name: "MinIO / R2", detail: "Images, local fallback" },
            { name: "ABA PayWay", detail: "Hosted checkout" },
            { name: "SMTP · Google sign-in" },
          ],
        },
      ],
    },

    flows: [
      {
        title: "Placing an order and paying with ABA PayWay",
        summary:
          "Prices come from the database, not the cart, and a payment counts only after the API asks PayWay directly. The callback is just a prompt to check.",
        participants: [
          { name: "Browser", detail: "Buyer" },
          { name: "Spring Boot API" },
          { name: "PostgreSQL" },
          { name: "ABA PayWay", detail: "Hosted checkout" },
        ],
        steps: [
          { from: "Browser", to: "Spring Boot API", label: "POST /api/v1/orders with the cart" },
          { from: "Spring Boot API", to: "PostgreSQL", label: "Reprice; check stock, opening hours, one shop per order" },
          { from: "Spring Boot API", to: "PostgreSQL", label: "Insert order and items, copying names and prices" },
          { from: "Spring Boot API", to: "Browser", label: "Order created", reply: true },
          { from: "Browser", to: "Spring Boot API", label: "POST /api/v1/orders/{id}/payway" },
          { from: "Spring Boot API", to: "PostgreSQL", label: "New payment row with a fresh tran_id" },
          { from: "Spring Boot API", to: "Browser", label: "Checkout form signed with HMAC-SHA512", reply: true },
          { from: "Browser", to: "ABA PayWay", label: "Buyer pays on PayWay's page" },
          { from: "ABA PayWay", to: "Spring Boot API", label: "Callback: a trigger, not proof" },
          { from: "Spring Boot API", to: "ABA PayWay", label: "Check transaction" },
          { from: "ABA PayWay", to: "Spring Boot API", label: "APPROVED, amount in KHR", reply: true },
          { from: "Spring Boot API", to: "PostgreSQL", label: "One transaction: payment and order paid, set paid_at" },
          { from: "Spring Boot API", to: "Spring Boot API", label: "After commit: email and notify" },
        ],
        notes: [
          "Steps 10–12 also run from the buyer's 'I have paid' button and from a job every minute, so a lost callback never loses a payment. Each is safe to repeat.",
          "Every call goes through Caddy and the Next.js proxy, left out here for space.",
        ],
      },
    ],

    lifecycle: {
      title: "Life of an order",
      summary:
        "Each move is one SQL update that names the states it may start from, so two people acting at once can't push an order into an impossible state.",
      height: 372,
      states: [
        { name: "Pending payment", x: 75, y: 95, start: "Pays online" },
        { name: "New", x: 295, y: 95, start: "Pays cash" },
        { name: "Preparing", x: 480, y: 95 },
        { name: "Cooking", x: 665, y: 95 },
        { name: "Ready", x: 665, y: 200 },
        { name: "Delivering", x: 480, y: 200 },
        { name: "Completed", x: 480, y: 330, end: true },
        { name: "Cancelled", x: 75, y: 330, end: true },
      ],
      group: { label: "With the shop", x: 215, y: 48, w: 540, h: 194 },
      transitions: [
        { from: "Pending payment", to: "New", label: "PayWay confirms the payment", points: [[140, 95], [230, 95]], drawn: { x: 178, y: 72, lines: ["payment", "verified"] } },
        { from: "New", to: "Preparing", label: "Seller accepts", points: [[360, 95], [415, 95]] },
        { from: "Preparing", to: "Cooking", label: "Seller moves it on", points: [[545, 95], [600, 95]] },
        { from: "Cooking", to: "Ready", label: "Seller moves it on", points: [[665, 117], [665, 178]] },
        { from: "Ready", to: "Delivering", label: "Seller moves it on", points: [[600, 200], [545, 200]] },
        { from: "Delivering", to: "Completed", label: "Handed over; a cash order is marked paid here", points: [[480, 222], [480, 308]], drawn: { x: 492, y: 264, anchor: "start", lines: ["handed over; a cash order", "is marked paid here"] } },
        { from: "Pending payment", to: "Cancelled", label: "Buyer cancels, or no payment within 45 minutes", points: [[75, 117], [75, 308]], drawn: { x: 86, y: 205, anchor: "start", lines: ["buyer cancels, or", "45 min unpaid"] } },
        { from: "With the shop", to: "Cancelled", label: "Seller cancels, giving a reason", points: [[370, 242], [370, 342], [140, 342]], drawn: { x: 255, y: 360, lines: ["seller cancels, with a reason"] } },
        { from: "Cancelled", to: "New", label: "A payment confirmed late reopens the order", points: [[140, 318], [295, 318], [295, 117]], drawn: { x: 217, y: 296, lines: ["paid after all:", "order reopens"] } },
      ],
      notes: [
        "A prepaid order can't be cancelled by the seller once it is out for delivery. A cash order can, for a buyer who isn't there. The buyer can also cancel a cash order while it is still New.",
        "If an admin suspends the shop or the buyer, open orders are cancelled. A payment that arrives after that never reopens the order; it is recorded as a refund due.",
      ],
    },

    data: {
      summary:
        "Money is stored as whole riel in integer columns, with CHECK constraints that keep totals consistent. Orders copy the dish name, price and delivery fee when they are placed, so later edits never change an old order.",
      entities: [
        { name: "users", fields: [{ name: "id", key: "pk", type: "uuid" }, { name: "email", type: "unique" }, { name: "role" }, { name: "status" }] },
        { name: "shops", fields: [{ name: "id", key: "pk" }, { name: "owner_id", key: "fk", type: "unique" }, { name: "delivery_fee_riel" }, { name: "opens_at / closes_at" }] },
        { name: "foods", fields: [{ name: "id", key: "pk" }, { name: "shop_id", key: "fk" }, { name: "category_id", key: "fk" }, { name: "price_riel", type: "> 0" }, { name: "image_file_id", key: "fk", nullable: true }] },
        { name: "orders", fields: [{ name: "id", key: "pk" }, { name: "buyer_id", key: "fk" }, { name: "shop_id", key: "fk" }, { name: "status" }, { name: "total_riel", type: "= subtotal + fee" }, { name: "paid_at" }] },
        { name: "order_items", fields: [{ name: "order_id", key: "pk fk" }, { name: "line", key: "pk" }, { name: "food_id", key: "fk", type: "nullable", nullable: true }, { name: "name, price", type: "copied" }] },
        { name: "payments", fields: [{ name: "id", key: "pk" }, { name: "order_id", key: "fk" }, { name: "tran_id", type: "unique" }, { name: "amount_riel" }, { name: "status" }] },
        { name: "files", fields: [{ name: "id", key: "pk" }, { name: "owner_id", key: "fk" }, { name: "object_key", type: "unique" }, { name: "backend", type: "S3 · LOCAL" }, { name: "review", type: "PENDING · …" }] },
        { name: "reports", fields: [{ name: "id", key: "pk" }, { name: "reporter_id", key: "fk" }, { name: "target_type, target_id", type: "DISH · SHOP" }, { name: "status", type: "OPEN · ACTIONED · DISMISSED" }] },
      ],
      relations: [
        { from: "users", to: "shops", cardinality: "1 to 1", label: "owner", fk: "owner_id" },
        { from: "shops", to: "foods", cardinality: "1 to many" },
        { from: "users", to: "orders", cardinality: "1 to many", label: "buyer", fk: "buyer_id" },
        { from: "shops", to: "orders", cardinality: "1 to many", label: "one shop per order" },
        { from: "orders", to: "order_items", cardinality: "1 to many" },
        { from: "foods", to: "order_items", cardinality: "1 to many", label: "nullable" },
        { from: "orders", to: "payments", cardinality: "1 to many", label: "one per attempt" },
        { from: "files", to: "foods", cardinality: "1 to many", label: "image", fk: "image_file_id" },
        { from: "users", to: "files", cardinality: "1 to many", label: "owner", fk: "owner_id" },
        { from: "users", to: "reports", cardinality: "1 to many", label: "reporter", fk: "reporter_id" },
      ],
      layout: [
        ["reports", "users", "files"],
        ["orders", "shops", "foods"],
        ["payments", "order_items", ""],
      ],
      notes: [
        "Partial indexes cover only pending orders and payments, which the expiry jobs scan every minute.",
        "Keyset pagination plus a trigram index for public dish search.",
        "Shown: 8 of 30 tables. The rest cover sign-in, recipes, grocery lists, the community features, notifications and seller fees.",
      ],
    },

    api: {
      summary:
        "REST under /api/v1, documented with springdoc-openapi. Spring Security enforces roles on the server: admins can only moderate, and only members can order, sell or report. A request id goes on every response and every error.",
      endpoints: [
        { method: "POST", path: "/api/v1/orders", note: "Prices everything again from the database" },
        { method: "POST", path: "/api/v1/orders/{id}/payway", note: "Signed hosted-checkout form, new transaction each try" },
        { method: "POST", path: "/api/v1/payments/payway/callback", note: "A trigger to check PayWay, never trusted as proof" },
        { method: "POST", path: "/api/v1/seller/orders/{id}/status", note: "Guarded update: two clicks cannot both win" },
        { method: "GET", path: "/api/v1/seller/stats?range=WEEK", note: "This period compared with the one before" },
      ],
      decisions: [
        {
          title: "Never trust the client or the callback with money",
          text: "Checkout reprices from the database and checks availability, one shop per order, opening hours and limits. A payment counts only when PayWay's check-transaction API says APPROVED for the exact amount in KHR. The callback, an 'I have paid' button and a one-minute job all run that same check.",
        },
        {
          title: "Payment method separate from order status",
          text: "Adding cash on delivery split 'paid' (paid_at) from the kitchen steps (new, preparing, cooking, ready, delivering, completed). Both payment flows share one state machine.",
        },
        {
          title: "Tokens in HttpOnly cookies with CSRF",
          text: "Never in Redux or localStorage. Email codes come from SecureRandom, are stored hashed, expire in 5 minutes and allow 5 attempts. The backend refuses to start with the fixed development code outside the local profile.",
        },
        {
          title: "Side effects after commit",
          text: "Emails and notifications are sent only after the transaction commits, so a failed email never rolls back an order, and a rolled-back order never sends one.",
        },
      ],
    },

    challenges: [
      {
        title: "Image storage that survives an outage",
        text: "When S3 is down or not configured, uploads go to a local folder, retries pause for 30 seconds, and a scheduled job moves the files to S3 when it is back. I tested it in a real browser by stopping MinIO mid-session: uploads kept working, guests still saw the dish, and the file moved to S3 within seconds of the restart.",
      },
      {
        title: "Safe photo uploads from any member",
        text: "Only JPG, PNG and WebP, with the type read from the bytes. Each image is decoded and re-saved at 1600 px or less. Then an ONNX model running inside the backend checks it for sexual content: clear cases are refused, doubtful ones wait for an admin, and waiting or blocked photos return 404 to the public.",
      },
      {
        title: "A transaction that wasn't atomic",
        text: "A payment check called a @Transactional method from inside its own class. That call skips Spring's proxy, so the payment and order updates were not atomic. I changed it to an explicit transaction before any test ran.",
      },
      {
        title: "Uploads breaking behind the proxy",
        text: "Oversized uploads returned a 502 or a dropped connection behind Caddy. The fix: the frontend proxy refuses any declared size over 7 MB, and Tomcat reads up to 12 MB of a refused body so it can send a clean 413. I reproduced it through a local Caddy with HTTPS, from 6.5 MB to 60 MB.",
      },
      {
        title: "Khmer PDF reports",
        text: "Seller sales reports come as PDF and Excel. Khmer text in the PDF is shaped by Java and drawn as outlines with bundled OFL fonts, so it always renders correctly. The trade-off is that the text cannot be selected.",
      },
    ],

    delivery: {
      testing: [
        "Backend integration tests on real PostgreSQL 16, Redis 8 and MinIO through Testcontainers, including a full order and payment journey against a local fake PayWay that checks our HMAC-SHA512 signatures.",
        "Frontend unit tests for cart rules, Cambodia time, money formatting, validation, redirect safety and the role workspaces.",
        "Scripted real-browser runs at 1440, 1280 and 390 px: 24 order checks and 29 admin checks, repeated over HTTPS on the production images.",
      ],
      pipeline: [
        { stage: "Frontend", steps: ["npm ci", "lint", "typecheck", "test", "build"] },
        { stage: "Backend", steps: ["JDK 21", "./mvnw verify"] },
      ],
      deployment: [
        "Non-root Docker images for linux/amd64, plus compose.yaml, tested behind Caddy with HTTPS and HSTS.",
        "Backups of the database, uploads and bucket (newest 14 kept). A restore rehearsal script proves each backup restores.",
        "Telegram alerts: health of the site, API and database, certificate, disk and backups, plus grouped backend errors with personal data masked.",
      ],
    },

    results: [
      "Accounts, seller onboarding, catalogue, cart, orders, PayWay and cash payments, admin moderation and photo review are built and tested.",
      "Production images run healthy behind HTTPS. Data and uploads survive a down/up, and a disaster drill ran the app on a restored copy.",
      "Not deployed yet: the PayWay sandbox credentials and the marketplace money-flow question are still open with ABA.",
    ],
    lessons: [
      "Payment integrations are mostly about distrust: verify state with the provider, and make every step safe to repeat.",
      "Test failure modes in a real browser (storage down, oversized uploads), not just the happy path.",
      "Business rules such as who holds buyers' money can block a launch more than code does. Raise them early.",
    ],
    next: [
      "Get PayWay sandbox credentials and run one real order end to end.",
      "Deploy to the shared VPS and schedule the backups and monitoring there.",
      "Finish recipes and the community features, and add map-based delivery areas.",
    ],

    gallery: [
      shot("dlkroya", "explore.png", "DLKroya explore page in Khmer: category filters and dish cards with photos, ratings and prices in riel.", "Public dish catalogue. Dishes without a photo fall back to a letter tile."),
    ],
  },

  dltools: {
    hero: shot(
      "dltools",
      "json-formatter.png",
      "DLTools JSON formatter: minified JSON on the left, formatted and syntax-highlighted output on the right, with a note that input is processed in the browser.",
      "Each tool says where your data goes. This one runs entirely in the browser.",
    ),
    facts: [
      { label: "Tools", value: "44, in a typed registry" },
      { label: "Services", value: "Next.js app + WebSocket service" },
      { label: "Test files", value: "57 (Vitest)" },
      { label: "Data", value: "Prisma on Neon PostgreSQL" },
    ],

    problem:
      "Formatting JSON, decoding a JWT or making a KHQR code usually means pasting possibly sensitive data into ad-heavy sites with no idea where it goes. DLTools puts these utilities in one installable app, and is explicit about privacy: tools run in the browser, and data leaves it only when you choose to save or share it.",
    objectives: [
      "Process tool input locally by default, with a privacy label on every tool",
      "One typed registry that drives navigation, search, SEO pages and privacy labels",
      "Optional accounts for favourites, recent tools and saved data",
      "Live Share: show a tool to someone else in real time, with no account",
      "English and Khmer interface",
    ],

    role: "Sole developer: product, UI, every tool, the real-time service, data model, CI and hosting.",
    ownership: [
      "Built all 44 tools and the shared workspace UI (panels, diff editors, QR scanner PWA)",
      "Designed the Live Share protocol and its WebSocket service, with tests for hardening and integration",
      "Set up Auth.js with Google sign-in on Prisma and Neon",
      "Wrote the CSP, SEO and locale helpers, with tests",
    ],

    architecture: {
      summary:
        "Most of the app is static pages plus code that runs in the browser. Next.js route handlers on Vercel serve the account APIs. Live Share needs long-lived WebSockets, which Vercel's serverless functions cannot hold open, so it runs as a separate Node service on Render. That service checkpoints its sessions to PostgreSQL so they survive a restart.",
      tiers: [
        { label: "Client", nodes: [{ name: "Browser / PWA", detail: "Tools run here" }], link: "HTTPS · WSS" },
        {
          label: "Services",
          nodes: [
            { name: "Next.js on Vercel", detail: "Pages, Auth.js, /api/user/*" },
            { name: "Live Share on Render", detail: "Node + ws, single instance" },
          ],
          link: "Prisma · pg",
        },
        {
          label: "Data",
          nodes: [
            { name: "Neon PostgreSQL", detail: "Accounts, preferences, saved data" },
            { name: "Session checkpoints", detail: "Optional, in memory without it", optional: true },
          ],
        },
      ],
    },

    flows: [
      {
        title: "Sharing a tool with Live Share",
        summary:
          "A host shares a tool with a viewer in real time, with no account. Every message is validated before it reaches the session state machine.",
        participants: [
          { name: "Host browser" },
          { name: "Live Share", detail: "Node + ws on Render" },
          { name: "PostgreSQL", detail: "Checkpoints, optional" },
          { name: "Viewer browser" },
        ],
        steps: [
          { from: "Host browser", to: "Live Share", label: "Open WSS; origin checked exactly" },
          { from: "Host browser", to: "Live Share", label: "Start a session for this tool" },
          { from: "Live Share", to: "Host browser", label: "8-character pairing code and a reconnect token", reply: true },
          { from: "Live Share", to: "PostgreSQL", label: "Checkpoint the session (token stored as SHA-256)" },
          { from: "Viewer browser", to: "Live Share", label: "Join with the code (join limits, lockout on bad codes)" },
          { from: "Live Share", to: "Viewer browser", label: "Current tool state", reply: true },
          { from: "Host browser", to: "Live Share", label: "Tool update" },
          { from: "Live Share", to: "Live Share", label: "Validate; rate-limit; refuse credential-like text" },
          { from: "Live Share", to: "Viewer browser", label: "Broadcast the update" },
        ],
        notes: [
          "If the free host sleeps, sessions are restored from the checkpoint on wake and clients resume with their reconnect token.",
        ],
      },
    ],

    lifecycle: {
      title: "Life of a Live Share session",
      summary:
        "Losing the connection is normal on a free host, so it is a state of its own, not an error. Only the host, or a full day without them, ends a session.",
      height: 320,
      states: [
        { name: "Sharing", x: 130, y: 110, start: "Host starts" },
        { name: "Paused", x: 130, y: 210 },
        { name: "Host away", x: 420, y: 110 },
        { name: "Service asleep", x: 680, y: 110 },
        { name: "Ended", x: 420, y: 290, end: true },
      ],
      group: { label: "Host connected", x: 10, y: 48, w: 260, h: 202 },
      transitions: [
        { from: "Sharing", to: "Paused", label: "Host pauses", points: [[115, 132], [115, 188]], drawn: { x: 106, y: 164, anchor: "end", lines: ["pause"] } },
        { from: "Paused", to: "Sharing", label: "Host resumes", points: [[145, 188], [145, 132]], drawn: { x: 154, y: 164, anchor: "start", lines: ["resume"] } },
        { from: "Host connected", to: "Host away", label: "The host's connection drops", points: [[270, 100], [355, 100]], drawn: { x: 312, y: 75, lines: ["connection", "drops"] } },
        { from: "Host away", to: "Host connected", label: "The host reconnects with their token", points: [[355, 120], [270, 120]], drawn: { x: 312, y: 139, lines: ["reconnects", "with token"] } },
        { from: "Host away", to: "Service asleep", label: "The service sleeps or restarts", points: [[485, 100], [615, 100]], drawn: { x: 550, y: 75, lines: ["service sleeps", "or restarts"] } },
        { from: "Service asleep", to: "Host away", label: "It wakes and restores the session from PostgreSQL", points: [[615, 120], [485, 120]], drawn: { x: 550, y: 139, lines: ["wakes, restores", "from PostgreSQL"] } },
        { from: "Host away", to: "Ended", label: "The host has been away for 24 hours", points: [[420, 132], [420, 268]], drawn: { x: 431, y: 205, anchor: "start", lines: ["away for 24 hours"] } },
        { from: "Host connected", to: "Ended", label: "The host ends it", points: [[130, 250], [130, 290], [355, 290]], drawn: { x: 243, y: 281, lines: ["host ends it"] } },
      ],
      notes: [
        "A restart drops every connection, so restored sessions come back as Host away. The 24 hours count from the wake-up, so downtime never expires a session.",
        "Up to five viewers join with a pairing code that lasts five minutes. They can't edit while the session is paused or the host is away. Ending it deletes the shared content.",
      ],
    },

    data: {
      summary:
        "A small relational model: Auth.js tables plus per-user preferences, recent and favourite tools, and saved tool data. Everything cascades from the user, so deleting an account removes all of its data in one statement.",
      entities: [
        { name: "User", fields: [{ name: "id", key: "pk" }, { name: "email", type: "unique" }, { name: "name" }] },
        { name: "Account", fields: [{ name: "userId", key: "fk" }, { name: "provider" }, { name: "providerAccountId" }] },
        { name: "Session", fields: [{ name: "sessionToken", type: "unique" }, { name: "userId", key: "fk" }, { name: "expires" }] },
        { name: "UserPreferences", fields: [{ name: "userId", key: "pk fk" }, { name: "theme, locale" }] },
        { name: "FavoriteTool", fields: [{ name: "userId", key: "fk" }, { name: "toolId" }] },
        { name: "RecentTool", fields: [{ name: "userId", key: "fk" }, { name: "toolId" }, { name: "lastOpenedAt" }] },
        { name: "SavedToolData", fields: [{ name: "id", key: "pk" }, { name: "userId", key: "fk" }, { name: "toolId" }, { name: "title, content" }] },
      ],
      relations: [
        { from: "User", to: "Account", cardinality: "1 to many", label: "OAuth providers" },
        { from: "User", to: "Session", cardinality: "1 to many" },
        { from: "User", to: "UserPreferences", cardinality: "1 to 1" },
        { from: "User", to: "FavoriteTool", cardinality: "1 to many" },
        { from: "User", to: "RecentTool", cardinality: "1 to many" },
        { from: "User", to: "SavedToolData", cardinality: "1 to many" },
      ],
      layout: [
        ["Account", "User", "Session"],
        ["FavoriteTool", "UserPreferences", "RecentTool"],
        ["", "SavedToolData", ""],
      ],
      notes: ["All relations use onDelete: Cascade.", "Migrations are committed and applied with prisma migrate deploy."],
    },

    api: {
      summary:
        "Route handlers under /api/user for account data, most of them built on one shared wrapper. Live Share has its own small typed message protocol over WebSocket, and the server validates every client message before it reaches the session logic.",
      endpoints: [
        { method: "GET", path: "/api/user/favorites", note: "Signed-in user's favourite tools" },
        { method: "DELETE", path: "/api/user/recents/{toolId}", note: "Remove one entry from history" },
        { method: "POST", path: "/api/user/saved-data", note: "Save tool input (privacy warning shown first)" },
        { method: "DELETE", path: "/api/user/account", note: "Delete the account and everything linked to it" },
        { method: "WS", path: "/live-share", note: "Host and viewers join with a pairing code" },
      ],
      decisions: [
        {
          title: "A typed tool registry as the single source of truth",
          text: "Each tool's metadata, category and privacy mode (ToolPrivacyMode) lives in one typed config. Menus, search, SEO pages and privacy labels are all generated from it, so they cannot drift apart.",
        },
        {
          title: "A pure state machine behind the socket",
          text: "The Live Share SessionManager has no sockets. The server feeds it validated messages, and it answers through an injected Transport. That makes it testable without a network, and lets persistence be swapped (memory or PostgreSQL).",
        },
        {
          title: "Pairing codes designed for people",
          text: "8 characters from a 31-symbol alphabet with no I, L, O, 0 or 1, drawn from a CSPRNG (about 39.6 bits). Reconnect tokens are 256-bit and stored only as SHA-256 hashes, compared in constant time.",
        },
      ],
    },

    challenges: [
      {
        title: "Real-time sharing on a serverless host",
        text: "Vercel cannot keep a WebSocket open, so Live Share became its own Node service sharing code with the app. Its free host sleeps after 15 minutes, so sessions are checkpointed to PostgreSQL and restored on wake, and a scheduled GitHub Action pings /healthz every 10 minutes.",
      },
      {
        title: "Abuse resistance for an anonymous service",
        text: "No account is needed to join, so the server limits each connection three ways: token buckets for message rate, sliding windows for joins, and lockouts after repeated bad codes. It also checks origins exactly, kicks connections that send nothing in the first 10 seconds, uses heartbeats, and watches each socket's backlog. Logs never contain codes, tokens or shared content.",
      },
      {
        title: "Secrets pasted into a shared tool",
        text: "Viewers can edit only the fields a tool allows. The server also checks free-text fields before sharing them, and refuses anything that looks like a credential (SENSITIVE_CONTENT), so nobody leaks a token by accident.",
      },
    ],

    delivery: {
      testing: [
        "57 Vitest files: tool logic, CSP, SEO and locale helpers, and the Live Share registry, routes, session manager, hardening and a full socket integration test.",
        "A test that checks the Live Share Docker image copies every source file the server imports, so a refactor cannot break the deployed image without failing CI.",
      ],
      pipeline: [
        { stage: "Verify", steps: ["npm ci", "lint", "type-check", "test", "build"] },
        { stage: "Keep awake", steps: ["cron every 10 min", "GET /healthz with retries"] },
      ],
      deployment: [
        "The web app on Vercel. Live Share as a Docker service on Render from a Blueprint (render.yaml), pinned to one instance because session state lives in memory.",
        "Production refuses to start with non-HTTPS origins. Secrets come from environment variables only.",
      ],
    },

    results: [
      "Live at dltools.vercel.app with 44 tools, an installable QR scanner PWA, Live Share and Google sign-in.",
      "Every tool states where its data goes, generated from the same registry that builds the site.",
    ],
    lessons: [
      "Choose hosting around connection lifetimes. WebSockets and serverless functions don't mix.",
      "Keep protocol logic pure and make transport and storage injected. The tests are simpler and swapping storage is easy.",
    ],
    next: [
      "Move Live Share to an always-on instance and drop the keep-awake job.",
      "Add shared session state, such as Redis, before running more than one Live Share instance.",
    ],

    gallery: [
      shot("dltools", "home.png", "DLTools landing page with a 3D toolbox scene, a tool search field and a button for all 44 tools."),
    ],
  },

  dltyping: {
    hero: shot(
      "dltyping",
      "khmer-lesson.png",
      "DL Typing Khmer lesson: live WPM, accuracy, errors and timer above a Khmer passage, the next key and finger to use, and the start of a Khmer NiDA virtual keyboard.",
      "A Khmer lesson: live stats, the next key and finger, and a Khmer NiDA keyboard guide.",
    ),
    facts: [
      { label: "Languages", value: "English and Khmer" },
      { label: "Storage", value: "Offline first, optional sync" },
      { label: "Test files", value: "30 (node:test)" },
      { label: "Schema", value: "18 tables, 10 SQL migrations" },
    ],

    problem:
      "Typing tutors are built for Latin scripts. Khmer is written in clusters (a consonant plus subscripts, vowels and signs), so counting code points as letters gives wrong feedback, and the Windows Khmer keyboard even types an invisible character on the space bar. DL Typing treats Khmer as a first-class language, with lessons, timed tests and games.",
    objectives: [
      "Correct Khmer feedback per visible cluster, while still checking each keystroke",
      "Works with no account, no network and no database",
      "Progress follows the learner across devices once they sign in",
      "Games and rewards that keep people practising",
    ],

    role: "Sole developer: product, learning design, typing engine, games, data model, auth and deployment.",
    ownership: [
      "Wrote the Khmer Unicode layer and the typing engine (WPM, accuracy, per-cluster states)",
      "Built the lessons, the games and the 3D companion system",
      "Designed the sync model and the SQL migrations, and wrote the auth from first principles",
    ],

    architecture: {
      summary:
        "A Next.js app that works offline first. The UI always reads from validated localStorage. A background sync posts local progress to a route handler, which merges it into Neon PostgreSQL and returns the merged result. The database is live in production and serves accounts and sync. It is not a hard dependency: practice keeps working on the device if it is unreachable.",
      tiers: [
        { label: "Client", nodes: [{ name: "Browser", detail: "localStorage, the source the UI reads" }], link: "POST /api/sync in the background" },
        { label: "Server", nodes: [{ name: "Next.js route handlers on Vercel", detail: "Sync, auth, arcade, articles" }], link: "Prisma 7 + Neon serverless adapter" },
        { label: "Data", nodes: [{ name: "Neon PostgreSQL", detail: "Live: accounts, synced progress, scores" }] },
      ],
    },

    flows: [
      {
        title: "Syncing progress across devices",
        summary:
          "The UI only ever reads local storage. Sync runs in the background and merges with 'the higher value wins', so it is safe to repeat, in any order, from any device.",
        participants: [
          { name: "Browser", detail: "localStorage" },
          { name: "Next.js", detail: "/api/sync route handler" },
          { name: "Neon PostgreSQL" },
        ],
        steps: [
          { from: "Browser", to: "Browser", label: "Save the result locally; the UI updates at once" },
          { from: "Browser", to: "Next.js", label: "POST /api/sync with local progress, in the background" },
          { from: "Next.js", to: "Neon PostgreSQL", label: "Find the player for this device (linked to the account once signed in)" },
          { from: "Next.js", to: "Neon PostgreSQL", label: "One-statement merge: scores, stars, WPM and accuracy only go up" },
          { from: "Next.js", to: "Neon PostgreSQL", label: "Settings JSON: write only if unchanged, else re-read and merge" },
          { from: "Neon PostgreSQL", to: "Next.js", label: "Merged progress", reply: true },
          { from: "Next.js", to: "Browser", label: "Merged progress", reply: true },
          { from: "Browser", to: "Browser", label: "Validate and store; other devices' bests now show here" },
        ],
        notes: [
          "If the call fails or there is no database, nothing is lost: local progress stays and is sent again later.",
        ],
      },
    ],

    stages: {
      title: "From key press to feedback",
      summary:
        "The word ខ្មែរ (Khmer) takes five key presses but shows as two characters on screen. Input is checked key by key, and feedback is given per visible character.",
      glyphs: "km",
      stages: [
        { name: "Lesson text", detail: "Normalised to NFC, with invisible characters removed. Subscripts that look identical are treated as one.", tiles: [{ text: "ខ្មែរ", sub: "1 word" }] },
        { name: "Keys to press", detail: "Split into code points. In this word, each one is a single key press.", tiles: [{ text: "ខ", sub: "U+1781" }, { text: "្", sub: "U+17D2" }, { text: "ម", sub: "U+1798" }, { text: "ែ", sub: "U+17C2" }, { text: "រ", sub: "U+179A" }] },
        { name: "Visible characters", detail: "The same text split into grapheme clusters with Intl.Segmenter, keeping each subscript with its base.", tiles: [{ text: "ខ្មែ", sub: "4 keys" }, { text: "រ", sub: "1 key" }] },
        { name: "Checking", detail: "The learner has pressed three keys. Each is compared with the key expected at that position.", tiles: [{ text: "ខ", sub: "match", tone: "done" }, { text: "្", sub: "match", tone: "done" }, { text: "ម", sub: "match", tone: "done" }, { text: "ែ", sub: "next", tone: "active" }, { text: "រ", sub: "waiting", tone: "waiting" }] },
        { name: "Feedback", detail: "The first character stays in progress until all four keys are right. Only complete, correct characters count towards WPM.", tiles: [{ text: "ខ្មែ", sub: "in progress", tone: "active" }, { text: "រ", sub: "waiting", tone: "waiting" }] },
      ],
    },

    data: {
      summary:
        "Progress is attached to a player, not a user. A player starts as an anonymous device and gets linked to an account on sign-in, so offline and guest progress is never lost.",
      entities: [
        { name: "players", fields: [{ name: "id", key: "pk", type: "uuid" }, { name: "device_id", type: "unique" }, { name: "user_id", key: "fk", type: "unique when set", nullable: true }] },
        { name: "users", fields: [{ name: "id", key: "pk" }, { name: "email", type: "unique" }, { name: "password_hash", type: "scrypt" }, { name: "email_verified_at" }] },
        { name: "sessions", fields: [{ name: "id", key: "pk" }, { name: "user_id", key: "fk" }, { name: "token_hash", type: "unique" }, { name: "expires_at" }] },
        { name: "game_scores", fields: [{ name: "player_id", key: "pk fk" }, { name: "variant", key: "pk" }, { name: "best_score, best_wpm" }] },
        { name: "level_progress", fields: [{ name: "player_id", key: "pk fk" }, { name: "game_id", key: "pk" }, { name: "level", key: "pk" }, { name: "stars" }] },
        { name: "practice_bests", fields: [{ name: "player_id", key: "pk fk" }, { name: "language", key: "pk" }, { name: "best_wpm, best_accuracy" }] },
      ],
      relations: [
        { from: "users", to: "players", cardinality: "1 to 1", label: "linked on sign-in" },
        { from: "users", to: "sessions", cardinality: "1 to many" },
        { from: "players", to: "game_scores", cardinality: "1 to many" },
        { from: "players", to: "level_progress", cardinality: "1 to many" },
        { from: "players", to: "practice_bests", cardinality: "1 to many" },
      ],
      layout: [
        ["users", "players", "game_scores"],
        ["sessions", "practice_bests", "level_progress"],
      ],
      notes: [
        "Schema is plain SQL migrations. The Prisma schema is introspected from the database, never the other way round.",
        "Index (variant, best_score DESC) for leaderboards.",
      ],
    },

    api: {
      summary:
        "A small set of Next.js route handlers for sync, accounts, game runs and articles. The client never depends on them: if a call fails, local progress is kept and sent again later.",
      endpoints: [
        { method: "POST", path: "/api/sync", note: "Merge local progress; returns the merged result" },
        { method: "POST", path: "/api/auth/signup", note: "Email code verification" },
        { method: "POST", path: "/api/auth/login", note: "Rate-limited; HttpOnly session cookie" },
        { method: "POST", path: "/api/arcade/runs", note: "Record a game run" },
      ],
      decisions: [
        {
          title: "Merge rule: the higher value wins",
          text: "Scores, stars, WPM and accuracy only ever go up, so a merge done in one SQL statement is safe to repeat and safe in any order. Two devices can't overwrite each other's best.",
        },
        {
          title: "Optimistic concurrency for JSON settings",
          text: "Settings and pets share a JSON column and are merged in code. The write lands only if the column still holds what was read; otherwise the server reads and merges again.",
        },
        {
          title: "Minimal, hashed auth",
          text: "Passwords hashed with scrypt. Only a hash of the session token is stored. Sign-in attempts are throttled in the database. Signing out clears local progress, so people on a shared computer stay separate.",
        },
      ],
    },

    challenges: [
      {
        title: "Khmer is not one character per keystroke",
        text: "Text is NFC-normalised and split into grapheme clusters with Intl.Segmenter (with a fallback that merges COENG sequences), and the clusters drive what is shown. Each keystroke is still checked against code points. Subscript DA and TA look identical, so both are accepted.",
      },
      {
        title: "An invisible space bar",
        text: "The Windows Khmer NiDA layout types ZERO WIDTH SPACE on the space bar, which normalisation removed, leaving learners stuck at every word gap. Typed U+200B is now read as a space, and a test covers it.",
      },
      {
        title: "Hydration-safe local state",
        text: "Progress lives in localStorage, which the server cannot read. A shared useStoredValue hook validates stored data and only reads it after hydration, so there are no mismatches and corrupted storage can't crash the page.",
      },
    ],

    delivery: {
      testing: [
        "30 test files on Node's built-in test runner: typing engine, Khmer engine, progress, achievements, games, secure API helpers and sign-out clearing.",
        "Database tests run against a real embedded PostgreSQL started by the test itself.",
        "Browser checks of Khmer input recorded in the audit notes.",
      ],
      pipeline: [{ stage: "Local checks", steps: ["lint", "i18n check", "test", "build"] }],
      deployment: [
        "Deployed on Vercel, with a live Neon serverless PostgreSQL database for accounts and sync.",
        "The code also runs with no environment variables. In that setup there are no accounts or sync, and progress stays on the device.",
      ],
    },

    results: [
      "Live at dltyping.vercel.app with English and Khmer lessons, timed tests and several typing games.",
      "Works fully offline. With an account, progress merges across devices without losing anyone's best.",
    ],
    lessons: [
      "Language support lives in the details: normalisation, segmentation and keyboard quirks only show up with real input.",
      "With an offline-first design, sync is a feature you add, not a single point of failure.",
    ],
    next: [
      "Add a CI workflow (lint, i18n check, tests, build) like the other projects have.",
      "Leaderboards backed by the existing score indexes.",
    ],

    gallery: [
      shot("dltyping", "games.png", "DL Typing games hub featuring a typing space shooter, with recommended games below."),
    ],
  },
};

export const getCaseStudy = (slug: string): CaseStudy | undefined => caseStudies[slug];
