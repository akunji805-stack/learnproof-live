import { Scenario } from "./types";

export const SCENARIOS: Scenario[] = [
  {
    id: "econ-elasticity-paradox",
    track: "oral-academic",
    subject: "Economics",
    title: "Price Elasticity & Total Revenue Paradox",
    difficulty: "Intermediate",
    estimatedMinutes: 3,
    prompt:
      "Saigon Roast Co. raised its iced latte price by 15% (from $4.00 to $4.60). Surprisingly, daily total revenue fell by 9%. Explain why raising prices reduced total revenue, and how management should decide whether to cut or keep the price.",
    starterPromptHint:
      "Explain the causal chain between price change, quantity demanded, substitutes, and total revenue (P × Q).",
    goodAnswerSample:
      "Because iced lattes in an urban market have close substitutes like other cafes, demand is price elastic (|PED| > 1). A 15% price increase caused a larger than 15% drop in quantity demanded, so in TR = P × Q, the percentage drop in Q outweighed the 15% rise in P, reducing total revenue by 9%.",
    shallowAnswerSample:
      "When prices go up, people buy less because of the law of demand, so the shop made less money overall.",
    concepts: [
      {
        id: "law-of-demand",
        label: "Law of Demand",
        description: "Inverse relationship between price and quantity demanded.",
        prerequisiteIds: [],
        x: 90,
        y: 130,
      },
      {
        id: "substitutes",
        label: "Close Substitutes",
        description: "Availability of alternatives drives consumer switching.",
        prerequisiteIds: ["law-of-demand"],
        x: 245,
        y: 55,
      },
      {
        id: "elasticity",
        label: "Price Elasticity (PED)",
        description: "Percentage responsiveness of quantity to price (|PED| > 1).",
        prerequisiteIds: ["law-of-demand", "substitutes"],
        x: 340,
        y: 195,
      },
      {
        id: "revenue-test",
        label: "Total Revenue Test",
        description: "TR = P × Q; elastic demand causes TR to fall when P rises.",
        prerequisiteIds: ["elasticity"],
        x: 505,
        y: 125,
      },
    ],
    causalSignals: [
      {
        conceptId: "law-of-demand",
        keywords: ["quantity demanded", "demand", "buy less", "drop in sales", "inverse"],
        masteredNote: "Correctly identified inverse price-quantity response.",
      },
      {
        conceptId: "substitutes",
        keywords: ["substitute", "competitor", "other cafe", "alternative", "switch"],
        masteredNote: "Linked consumer switching to nearby cafe substitutes.",
      },
      {
        conceptId: "elasticity",
        keywords: ["elastic", "ped", "percentage", "proportion", "greater than 1", "sensitive"],
        masteredNote: "Applied |PED| > 1 (%ΔQ exceeds %ΔP).",
      },
      {
        conceptId: "revenue-test",
        keywords: ["p * q", "p × q", "total revenue", "outweigh", "cut price", "lower price"],
        masteredNote: "Connected TR = P × Q trade-off to pricing decision.",
      },
    ],
    misconceptionRules: [
      {
        id: "demand-vs-quantity",
        label: "Confused 'Demand Shift' with 'Quantity Demanded'",
        conceptId: "law-of-demand",
        triggers: ["demand shifted", "demand curve shifted", "shift in demand"],
        probeQuestion:
          "Careful: you mentioned a 'shift in demand'. Does a change in the latte's own price shift the entire demand curve, or cause movement along it? Why does that distinction matter?",
        remediationTip:
          "Review the difference between movement along a demand curve (price change) vs. curve shifts (income, tastes, external shocks).",
      },
      {
        id: "revenue-vs-profit",
        label: "Conflated Total Revenue with Profit",
        conceptId: "revenue-test",
        triggers: ["profit", "cost", "margin", "expenses"],
        probeQuestion:
          "Hold on—you brought up profit/costs, but the scenario only gave us a 9% drop in Total Revenue. Could profit still increase even if total revenue fell? Explain using P × Q vs. Costs.",
        remediationTip:
          "Separate Total Revenue (P × Q) from Profit (TR − TC) when analyzing elasticity outcomes.",
      },
    ],
    followUpQuestions: [
      {
        conceptId: "elasticity",
        question:
          "Let's test your intuition: Suppose the 15% price hike had caused only a 5% drop in cups sold instead. Would total revenue have risen or fallen, and what would |PED| be?",
      },
      {
        conceptId: "substitutes",
        question:
          "What real-world factor in Ho Chi Minh City's coffee market makes iced latte demand elastic here—and how could Saigon Roast make their demand *inelastic*?",
      },
      {
        conceptId: "revenue-test",
        question:
          "If management asks whether to keep the $4.60 price or revert to $4.00, what exact metric do you check next before making the final call?",
      },
    ],
  },
  {
    id: "cs-dynamic-programming",
    track: "oral-academic",
    subject: "Computer Science",
    title: "Dynamic Programming vs. Naive Recursion",
    difficulty: "Advanced",
    estimatedMinutes: 3,
    prompt:
      "A student implemented Coin Change using plain recursion and hit a timeout on N = 10,000. Explain the two structural properties required for Dynamic Programming to fix this, and compare Top-Down Memoization vs. Bottom-Up Tabulation for memory & stack safety.",
    starterPromptHint:
      "Discuss optimal substructure, overlapping subproblems, recursion stack limits, and space optimization.",
    goodAnswerSample:
      "Coin Change has optimal substructure and overlapping subproblems, so plain recursion recomputes the same sub-amounts exponentially. Top-down memoization caches results in O(N*C) time but risks stack overflow at N=10,000. Bottom-up tabulation avoids recursion call-stack overhead and can optimize space to a 1D array.",
    shallowAnswerSample:
      "Dynamic programming stores previous answers in a cache or array so it runs faster than normal recursion.",
    concepts: [
      {
        id: "overlapping-subproblems",
        label: "Overlapping Subproblems",
        description: "Same sub-states are recomputed repeatedly in recursion tree.",
        prerequisiteIds: [],
        x: 95,
        y: 65,
      },
      {
        id: "optimal-substructure",
        label: "Optimal Substructure",
        description: "Global optimum builds cleanly from optimal sub-solutions.",
        prerequisiteIds: [],
        x: 95,
        y: 195,
      },
      {
        id: "memo-vs-tab",
        label: "Memoization vs. Tabulation",
        description: "Top-down recursion stack vs. bottom-up iterative DP.",
        prerequisiteIds: ["overlapping-subproblems", "optimal-substructure"],
        x: 320,
        y: 130,
      },
      {
        id: "space-complexity",
        label: "Stack & Space Trade-offs",
        description: "Avoiding stack overflow and compressing 2D state to 1D.",
        prerequisiteIds: ["memo-vs-tab"],
        x: 510,
        y: 130,
      },
    ],
    causalSignals: [
      {
        conceptId: "overlapping-subproblems",
        keywords: ["overlapping", "recompute", "repeated", "duplicate", "exponential"],
        masteredNote: "Identified repeated subproblem recomputation.",
      },
      {
        conceptId: "optimal-substructure",
        keywords: ["optimal substructure", "sub-solution", "subproblem", "combine"],
        masteredNote: "Explained optimal substructure property.",
      },
      {
        conceptId: "memo-vs-tab",
        keywords: ["memoization", "tabulation", "top-down", "bottom-up", "iterative"],
        masteredNote: "Contrasted top-down vs. bottom-up execution.",
      },
      {
        conceptId: "space-complexity",
        keywords: ["stack overflow", "call stack", "o(n", "space", "1d"],
        masteredNote: "Evaluated call-stack depth & space complexity.",
      },
    ],
    misconceptionRules: [
      {
        id: "greedy-confusion",
        label: "Assumed Greedy Always Works for Coin Change",
        conceptId: "optimal-substructure",
        triggers: ["greedy", "largest coin first", "always pick biggest"],
        probeQuestion:
          "Wait: if coins are [1, 3, 4] and target is 6, what does 'picking the largest coin first' give you vs. the true minimum? Why does Greedy fail where DP succeeds?",
        remediationTip:
          "Test counterexamples like coins [1, 3, 4] for target 6 to see why greedy choice fails without matroid structure.",
      },
    ],
    followUpQuestions: [
      {
        conceptId: "memo-vs-tab",
        question:
          "Suppose N = 100,000 and each coin is value 1. Why might Top-Down Memoization still crash in Node.js or Python even with O(N) time complexity?",
      },
      {
        conceptId: "space-complexity",
        question:
          "In 0/1 Knapsack or Coin Change, when can we compress a 2D DP table down to 1D, and why does loop iteration direction matter?",
      },
    ],
  },
  {
    id: "devops-docker-hardening",
    track: "devops-lab",
    subject: "DevOps & Containers",
    title: "Harden & Optimize a Broken Production Dockerfile",
    difficulty: "Intermediate",
    estimatedMinutes: 4,
    prompt:
      "This production Dockerfile takes 6 minutes on every rebuild due to broken layer caching, ships devDependencies and secrets, and runs as root. Fix all 4 issues in the editor, run Automated Lab Verification, then defend your architectural choices.",
    starterPromptHint:
      "Explain why you changed the base image, ordered package.json before COPY ., added non-root user, and avoided leaking build secrets.",
    goodAnswerSample:
      "Switching to node:20-alpine and multi-stage builds cuts image size and removes build tools. Copying package*.json before the source code preserves Docker layer caching so npm ci only re-runs when dependencies change. Running USER node follows least-privilege security, and omitting .env avoids baking secrets into image layers.",
    shallowAnswerSample:
      "I updated the Dockerfile to use alpine and added a user so it builds faster and is more secure.",
    concepts: [
      {
        id: "layer-caching",
        label: "Docker Layer Caching",
        description: "Copy lockfiles before app source to cache npm ci.",
        prerequisiteIds: [],
        x: 95,
        y: 65,
      },
      {
        id: "multi-stage",
        label: "Multi-Stage & Slim Base",
        description: "Pin version tags and drop build/dev artifacts.",
        prerequisiteIds: [],
        x: 95,
        y: 195,
      },
      {
        id: "least-privilege",
        label: "Non-Root Container User",
        description: "Drop root privileges with USER directive.",
        prerequisiteIds: ["multi-stage"],
        x: 325,
        y: 195,
      },
      {
        id: "secret-hygiene",
        label: "Build Secret Hygiene",
        description: "Never COPY .env files into immutable image layers.",
        prerequisiteIds: ["layer-caching", "least-privilege"],
        x: 500,
        y: 125,
      },
    ],
    causalSignals: [
      {
        conceptId: "layer-caching",
        keywords: ["layer", "cache", "package.json", "invalidat", "npm ci"],
        masteredNote: "Explained Docker layer invalidation & dependency caching.",
      },
      {
        conceptId: "multi-stage",
        keywords: ["multi-stage", "alpine", "slim", "image size", "attack surface", "pin"],
        masteredNote: "Justified pinned slim/multi-stage image footprint.",
      },
      {
        conceptId: "least-privilege",
        keywords: ["root", "non-root", "user", "privilege", "escape"],
        masteredNote: "Defended non-root execution against container escape.",
      },
      {
        conceptId: "secret-hygiene",
        keywords: ["secret", ".env", "layer", "history", "runtime", "environment"],
        masteredNote: "Explained why baked .env files persist in image history.",
      },
    ],
    misconceptionRules: [
      {
        id: "rm-env-myth",
        label: "Thought 'RUN rm .env' Removes Secrets from Image",
        conceptId: "secret-hygiene",
        triggers: ["rm .env", "delete .env", "remove it after"],
        probeQuestion:
          "Wait: if you COPY .env in one layer and run `rm .env` in the next layer, is the secret actually gone from the Docker image? Why or why not?",
        remediationTip:
          "Remember Docker layers are copy-on-write and immutable: deleted files remain readable in earlier layer tarballs.",
      },
    ],
    followUpQuestions: [
      {
        conceptId: "layer-caching",
        question:
          "If a teammate edits one line in `src/app.ts` and runs `docker build`, which specific lines of your fixed Dockerfile get cache hits vs. misses?",
      },
      {
        conceptId: "least-privilege",
        question:
          "Why does running Node.js as PID 1 and `root` inside a container create a real risk if the app has a remote code execution or path traversal bug?",
      },
    ],
    labConfig: {
      language: "dockerfile",
      filename: "Dockerfile",
      brokenCode: `# BROKEN PRODUCTION DOCKERFILE — FIX ALL 4 ISSUES
FROM node:latest

WORKDIR /app

# Issue 1: Invalidates dependency cache on every code edit!
COPY . .
RUN npm install

# Issue 2: Leaks local secrets into immutable image layer!
COPY .env .env

RUN npm run build

# Issue 3: Runs as root & ships bloated image
EXPOSE 3000
CMD ["npm", "start"]`,
      referenceFix: `FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
USER node
EXPOSE 3000
CMD ["npm", "start"]`,
      checks: [
        {
          id: "pinned-slim-base",
          label: "Pinned Slim/Alpine Base Image",
          description: "Avoid floating `:latest` tag; pin Node version with alpine/slim.",
          mustMatchAny: ["FROM\\s+node:\\d+[^\\s]*(alpine|slim)"],
          mustNotMatch: "FROM\\s+node:latest",
        },
        {
          id: "dep-cache-order",
          label: "Dependency Layer Caching",
          description: "Copy package*.json and run `npm ci` before copying source files.",
          mustMatchAny: ["COPY\\s+package.*\\n[\\s\\S]*RUN\\s+npm\\s+(ci|install)"],
        },
        {
          id: "no-baked-env",
          label: "No Baked .env Secrets",
          description: "Do not COPY `.env` files into the container image.",
          mustNotMatch: "COPY\\s+\\.env",
        },
        {
          id: "non-root-user",
          label: "Non-Root Runtime User",
          description: "Switch away from root using `USER node` (or non-root UID).",
          mustMatchAny: ["USER\\s+(node|appuser|1001|1000)"],
        },
      ],
    },
  },
  {
    id: "devops-race-nplus1",
    track: "devops-lab",
    subject: "Backend & Concurrency",
    title: "Fix Checkout Race Condition & N+1 Query",
    difficulty: "Advanced",
    estimatedMinutes: 4,
    prompt:
      "A flash-sale checkout endpoint is double-charging users under concurrent requests and stalling the database with an N+1 query loop. Patch the TypeScript handler, pass Automated Lab Verification, and defend your concurrency fix.",
    starterPromptHint:
      "Explain atomic DB updates/locks vs. check-then-act race conditions, idempotency keys, and batched queries.",
    goodAnswerSample:
      "Checking stock in memory before updating creates a TOCTOU race condition under parallel requests. Using an atomic conditional update inside a database transaction (UPDATE ... WHERE stock >= qty) plus an idempotency key prevents double charges and overselling. Replacing the per-item await query inside the loop with a single batched IN query eliminates the N+1 round-trip bottleneck.",
    shallowAnswerSample:
      "I added async/await and a transaction so the database updates faster and doesn't glitch.",
    concepts: [
      {
        id: "toctou-race",
        label: "TOCTOU Race Condition",
        description: "Check-then-act gap allows concurrent overselling.",
        prerequisiteIds: [],
        x: 95,
        y: 65,
      },
      {
        id: "atomic-tx",
        label: "Atomic Transaction / Lock",
        description: "Conditional atomic update inside DB transaction.",
        prerequisiteIds: ["toctou-race"],
        x: 310,
        y: 65,
      },
      {
        id: "idempotency",
        label: "Idempotency Key",
        description: "Safe retries without duplicate payment charges.",
        prerequisiteIds: ["atomic-tx"],
        x: 500,
        y: 130,
      },
      {
        id: "n-plus-one",
        label: "Batching (No N+1 Loop)",
        description: "Fetch all item prices in 1 query instead of N awaits.",
        prerequisiteIds: [],
        x: 190,
        y: 195,
      },
    ],
    causalSignals: [
      {
        conceptId: "toctou-race",
        keywords: ["race", "concurrent", "parallel", "check-then-act", "oversell", "toctou"],
        masteredNote: "Diagnosed concurrent check-then-act race condition.",
      },
      {
        conceptId: "atomic-tx",
        keywords: ["atomic", "transaction", "where stock", "lock", "isolation"],
        masteredNote: "Applied atomic transactional state guard.",
      },
      {
        conceptId: "idempotency",
        keywords: ["idempoten", "retry", "duplicate", "double-charge", "unique key"],
        masteredNote: "Protected retries with idempotency keys.",
      },
      {
        conceptId: "n-plus-one",
        keywords: ["n+1", "batch", "single query", "loop", "round-trip", "where id in"],
        masteredNote: "Eliminated N+1 DB queries via batch fetching.",
      },
    ],
    misconceptionRules: [
      {
        id: "js-mutex-myth",
        label: "Relied on In-Memory JS Lock Across Scaled Servers",
        conceptId: "atomic-tx",
        triggers: ["javascript variable", "in-memory lock", "global flag", "let islocked"],
        probeQuestion:
          "Careful: if we deploy 4 serverless instances or Kubernetes pods behind a load balancer, will an in-memory JS lock stop two pods from overselling the same item? Why not?",
        remediationTip:
          "Distributed concurrency must be enforced at the shared datastore (atomic SQL update, row lock, or Redis distributed lock), not local process RAM.",
      },
    ],
    followUpQuestions: [
      {
        conceptId: "idempotency",
        question:
          "Suppose the database commits the order, then the user's mobile network drops before receiving HTTP 200 and their app retries. How does your idempotency key prevent a double charge?",
      },
      {
        conceptId: "n-plus-one",
        question:
          "If a cart has 50 items and each DB round-trip takes 12ms, how much latency did your batch query save vs. the original loop?",
      },
    ],
    labConfig: {
      language: "typescript",
      filename: "checkout.ts",
      brokenCode: `// BROKEN CHECKOUT HANDLER — FIX RACE CONDITION, IDEMPOTENCY & N+1 QUERY
export async function handleCheckout(
  db: Database,
  userId: string,
  items: { productId: string; qty: number }[]
) {
  let total = 0;

  // Issue 1: N+1 query inside loop!
  for (const item of items) {
    const product = await db.query("SELECT price, stock FROM products WHERE id = ?", [item.productId]);
    // Issue 2: Non-atomic check-then-act race condition!
    if (product.stock < item.qty) throw new Error("Out of stock");
    await db.query("UPDATE products SET stock = stock - ? WHERE id = ?", [item.qty, item.productId]);
    total += product.price * item.qty;
  }

  // Issue 3: No idempotency guard or transaction wrapper!
  return await db.chargeCard(userId, total);
}`,
      referenceFix: `export async function handleCheckout(
  db: Database,
  userId: string,
  items: { productId: string; qty: number }[],
  idempotencyKey: string
) {
  const existing = await db.findByIdempotencyKey(idempotencyKey);
  if (existing) return existing;

  return await db.transaction(async (tx) => {
    const ids = items.map((i) => i.productId);
    const products = await tx.query("SELECT id, price FROM products WHERE id IN (?)", [ids]);
    const priceMap = new Map(products.map((p) => [p.id, p.price]));

    let total = 0;
    for (const item of items) {
      const updated = await tx.query(
        "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?",
        [item.qty, item.productId, item.qty]
      );
      if (updated.affectedRows === 0) throw new Error("Out of stock");
      total += (priceMap.get(item.productId) ?? 0) * item.qty;
    }

    const receipt = await tx.chargeCard(userId, total, { idempotencyKey });
    await tx.saveIdempotencyKey(idempotencyKey, receipt);
    return receipt;
  });
}`,
      checks: [
        {
          id: "db-transaction",
          label: "Database Transaction Boundary",
          description: "Wrap multi-step stock deduction and charge in `transaction(...)`.",
          mustMatchAny: ["transaction\\s*\\("],
        },
        {
          id: "atomic-stock-guard",
          label: "Atomic Conditional Stock Update",
          description: "Enforce `stock >= ...` inside the UPDATE statement (no check-then-act).",
          mustMatchAny: ["WHERE[\\s\\S]*stock\\s*>=\\s*\\?"],
        },
        {
          id: "batch-query",
          label: "Batched Product Lookup (No N+1)",
          description: "Fetch product prices in a single batched query using `IN`.",
          mustMatchAny: ["WHERE\\s+id\\s+IN"],
        },
        {
          id: "idempotency-guard",
          label: "Idempotency Key Protection",
          description: "Accept and check an `idempotencyKey` to prevent double charges on retry.",
          mustMatchAny: ["idempotencyKey"],
        },
      ],
    },
  },
];

export function getScenarioById(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
