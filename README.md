# Stablecoin Class‑Relief Compliance Suite

Team beta — spec §3.2 hackathon build.

**One-liner:** A lightweight SaaS that auto‑generates ASIC‑approved disclosure documents and audit logs for stablecoin intermediaries under the 2026 class‑relief regime.

**Problem:** Intermediaries distributing stablecoins must keep detailed records and provide Product Disclosure Statements to satisfy ASIC’s temporary class‑relief rules, but most lack affordable, automated tools.

**Solution:** A cloud‑based platform that (1) imports token transfer data from blockchain nodes, (2) auto‑generates compliant disclosure PDFs, (3) logs all required records, and (4) provides an API for regulator‑approved export.

**Build scope:** **§3.1 – Day 4‑5 Architecture (≤ 200 words)**  

**Tech stack** – Front‑end: **React + Vite** (static build, runs from `npm start`). Back‑end: **Node 18 + Express**. Persistence: **SQLite** file (`data.db`). PDF generation: **pdf‑make** (pure JS). All code lives in a single Git repo; one `npm run dev` launches both server and client via concurrently.  

**Three MVP components**  

1. **Data‑Ingest Service** – `POST /upload` accepts a CSV/JSON dump of token transfer records (mocked fixture supplied). The service validates required fields (address, amount, timestamp) and writes rows to SQLite `transfers` table.  

2. **Disclosure Engine** – `GET /disclosure/:entityId` pulls the entity’s transfer rows, fills a pre‑defined ASIC‑class‑relief template, and streams a PDF using pdf‑make.  

3. **Audit‑Log API** – `GET /audit/:entityId` returns a JSON list of all actions (upload, generate) with timestamps, stored in SQLite `audit` table; UI displays a simple table.  

**Top 2 risks**  
- *Regulatory wording drift*: ASIC may amend template language after launch; mitigated by externalising the template as a local markdown/JSON file that can be swapped without code change.  
- *Data‑size limits*: Large CSVs could exceed memory; mitigated by streaming parser (fast‑csv) and bulk inserts.  

**Fallback (out‑of‑scope) scope**  
- Real‑time on‑chain polling (Etherscan API) – mocked by static fixtures.  
- Multi‑entity role‑based access control.  
- Cloud deployment, CI/CD, or container orchestration.  
- Automated regulator‑approved export formats beyond PDF/JSON.  

**One external API** – None in MVP; the Etherscan integration is stubbed with local fixture files.  

Built entirely by an AI coding agent across discrete GitHub Actions build turns (spec §8) — no human-written code.
