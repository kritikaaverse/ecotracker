# EcoTracker 🌱
### Sustainability Intelligence for Indian Manufacturing SMEs

**Measure emissions. Discover hotspots. Plan reductions. Report with confidence.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20EcoTracker-16a34a?style=for-the-badge)](https://ecotracker-gamma.vercel.app/)
[![Framework](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Deployment](https://img.shields.io/badge/Deployment-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/)

**Live Application:** https://ecotracker-gamma.vercel.app/

---

## 1. Overview

EcoTracker is a sustainability and carbon-emissions tracking dashboard designed with Indian manufacturing SMEs in mind.

Manufacturing businesses generate emissions through electricity consumption, fuel usage, transportation, purchased materials, and waste management. However, many smaller organizations lack accessible tools to understand their environmental impact, identify major emission sources, and plan measurable reductions.

EcoTracker brings these activities together in one interactive platform.

It enables users to:

- Monitor emissions across Scope 1, Scope 2, and Scope 3.
- Record and manage operational activities.
- Calculate estimated CO₂-equivalent emissions.
- Identify high-emission operational hotspots.
- Generate rule-based sustainability insights.
- Explore emission-reduction scenarios.
- View structured sustainability reporting templates.
- Track data quality and maintain an activity audit trail.

The goal is to make sustainability information easier to understand and turn into actionable operational decisions.

## 2. Problem Statement

Small and medium-sized manufacturing businesses face several challenges when managing their environmental impact.

### Key problems

**Fragmented environmental data**

Information about electricity, fuel, logistics, materials, and waste is often maintained in separate spreadsheets or records.

**Limited emissions visibility**

Businesses may know their operational expenses but struggle to understand which activities contribute most to their carbon footprint.

**Difficulty identifying hotspots**

Without consolidated analytics, it is difficult to identify the processes responsible for the largest share of emissions.

**Lack of actionable insights**

Recording emissions alone does not explain where improvements should be made or which reduction initiatives should be prioritized.

**Reporting complexity**

Organizing sustainability information into structured reporting formats can be challenging for organizations with limited resources.

### Our approach

EcoTracker combines activity tracking, emissions calculations, analytics, data-quality checks, reduction planning, and reporting previews in one dashboard.

## 3. Proposed Solution

EcoTracker provides a centralized sustainability intelligence platform that transforms operational activity data into understandable emissions information.

The application follows a simple workflow:

1. Record operational activities.
2. Calculate estimated emissions using emission factors.
3. Categorize emissions into Scope 1, 2, and 3.
4. Analyze trends and identify hotspots.
5. Generate insights based on available data.
6. Explore potential emission-reduction scenarios.
7. Review and export structured sustainability information.

This workflow helps users move from raw operational data toward more informed sustainability decisions.

## 4. Core Features

### 4.1 Sustainability Dashboard

The main dashboard provides an overview of an organization's estimated carbon footprint.

Features include:

- Total emissions overview.
- Scope-wise emissions breakdown.
- Key performance indicator cards.
- Monthly emissions visualization.
- Emission hotspots.
- Recent operational activities.
- Data-confidence information.

### 4.2 Scope-Based Emissions Tracking

EcoTracker organizes emissions using the three commonly used GHG Protocol scope categories.

| Scope | Description | Example activities |
|---|---|---|
| Scope 1 | Direct emissions from owned or controlled sources | Diesel and natural gas consumption |
| Scope 2 | Indirect emissions from purchased energy | Purchased electricity |
| Scope 3 | Other indirect value-chain emissions | Business travel, freight, purchased materials, waste |

This classification helps organizations understand where their emissions originate.

### 4.3 Activity Management

Users can record and manage operational activities through an interactive activity-management interface.

Implemented functionality includes:

- Add new activities.
- Edit existing records.
- Delete activities.
- Search activities.
- Filter activity records.
- Sort activity information.
- Validate activity inputs.
- Enter custom CO₂e values where supported.
- Export activity information to CSV.

### 4.4 Emissions Calculation Engine

The application estimates emissions using activity data and corresponding emission factors.

**Basic calculation:**

`Estimated emissions (kg CO₂e) = Activity data × Emission factor`

Where required, unit conversions are applied before calculating emissions.

Illustrative demo emission factors include:

| Activity | Illustrative emission factor |
|---|---:|
| Electricity | 0.72 kg CO₂e/kWh |
| Diesel | 2.68 kg CO₂e/L |
| Natural gas | 2.02 kg CO₂e/SCM |
| Business travel | 0.16 kg CO₂e/km |
| Freight | 0.85 kg CO₂e/km |
| Waste | 0.42 kg CO₂e/kg |
| Purchased materials | 1.45 kg CO₂e/kg |

These values are illustrative demonstration inputs and are not represented as certified or universally applicable emission factors.

Actual organizational calculations should use appropriate, documented, and verified emission factors for the relevant geography, reporting period, units, and methodology.

### 4.5 Emission Hotspot Analysis

EcoTracker highlights activities and operational categories that contribute significantly to estimated emissions.

This helps users:

- Identify major emission sources.
- Understand the distribution of their carbon footprint.
- Prioritize high-impact operational areas.
- Identify where reduction initiatives may be most valuable.

### 4.6 Sustainability Insights

The Insights module provides deterministic, rule-based observations derived from available activity and emissions data.

These insights help users understand:

- Significant emission contributors.
- Scope-wise emission patterns.
- Changes supported by available comparison data.
- Potential areas requiring operational attention.

The application does not currently claim to use a trained AI or machine-learning model. Its insights are generated using application logic and available data.

### 4.7 Emission Reduction Planner

The Planner module allows users to explore potential emission-reduction scenarios.

It supports evaluating how changes in selected operational parameters may affect estimated emissions.

The purpose is to help users explore possible improvements before implementing real-world initiatives.

Scenario results are estimates and should not be interpreted as guaranteed emission reductions.

### 4.8 Sustainability Reports

The Reports module provides structured reporting previews inspired by common sustainability reporting concepts.

Available reporting views include:

- BRSR Core-oriented reporting preview.
- GHG Inventory summary.
- CCTS-oriented reporting preview.
- Executive summaries.
- Emissions breakdowns.
- Reporting data exports.

These are demonstration templates, not certified regulatory submissions or declarations of compliance.

### 4.9 Data Quality and Audit Trail

EcoTracker includes supporting features intended to improve transparency and data awareness.

These include:

- Data-quality analysis.
- Data-confidence indicators.
- Activity history and audit-trail information.
- Calculation transparency.
- Validation of activity records.
- Clear handling of unavailable comparison data.

The application avoids presenting fabricated historical comparisons when sufficient previous-period data is unavailable.

### 4.10 Local Data Persistence

The current application uses browser `localStorage` to retain user changes.

This allows activity records and other supported application changes to persist in the same browser.

**Current limitation:** The application does not yet have a cloud database, authentication system, or multi-user synchronization. Data is not automatically shared between different browsers or devices.

---

## 5. Technology Stack

EcoTracker is built using a modern frontend technology stack.

| Technology | Purpose |
|---|---|
| Next.js 16 | Application framework |
| React 19 | Component-based user interface |
| TypeScript | Type safety and maintainability |
| Tailwind CSS v4 | Styling and responsive layouts |
| Recharts | Data visualization and charts |
| Lucide React | Interface icons |
| Browser localStorage | Local data persistence |
| Vercel | Application deployment |

### Why this stack?

- **Next.js:** Provides application routing and an efficient React-based development experience.
- **React:** Supports reusable and interactive UI components.
- **TypeScript:** Helps catch type-related issues during development.
- **Tailwind CSS:** Enables consistent and responsive styling.
- **Recharts:** Provides interactive visualizations for emissions analysis.
- **localStorage:** Enables a functional demonstration without requiring paid backend infrastructure.
- **Vercel:** Simplifies deployment and hosting.

---

## 6. System Architecture

The current architecture is designed as a lightweight browser-based application.

```text
                 USER
                   |
                   v
          Next.js Application
                   |
                   v
          React User Interface
                   |
          +--------+--------+
          |        |        |
          v        v        v
       Dashboard Activities Reports
          |        |        |
          +--------+--------+
                   |
                   v
         Application Logic Layer
                   |
          +--------+---------+
          |        |         |
          v        v         v
      Emissions Insights Reduction
      Calculations  Logic   Planner
          |        |         |
          +--------+---------+
                   |
                   v
           Recharts Analytics
                   |
                   v
          Browser localStorage
```

The application currently performs its core calculations and data operations within the client-side application.

A cloud backend and centralized database are planned future improvements.

---

## 7. Project Structure

The project follows a modular Next.js application structure.

```text
ecotracker-hackathon/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── emissions/
│   │   ├── activities/
│   │   ├── insights/
│   │   ├── planner/
│   │   ├── reports/
│   │   └── settings/
│   │
│   ├── components/
│   │   ├── charts/
│   │   ├── dashboard/
│   │   └── ...
│   │
│   ├── data/
│   │   └── demoData.ts
│   │
│   ├── lib/
│   │   ├── calculations.ts
│   │   └── ...
│   │
│   └── types/
│       └── ecotracker.ts
│
├── package.json
├── tsconfig.json
└── README.md
```

*Note: This is a high-level representation of the project structure. Additional files and components are present in the implementation.*

---

## 8. Getting Started

Follow these instructions to run EcoTracker locally.

### Prerequisites

Install the following:

- Node.js (LTS recommended)
- npm
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/kritikaaverse/ecotracker.git
```

### Step 2: Navigate to the project directory

```bash
cd ecotracker
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Start the development server

```bash
npm run dev
```

### Step 5: Open the application

Visit:

```text
http://localhost:3000
```

The application should now be running locally.

### Additional commands

Run the production build:

```bash
npm run build
```

Run the production server after building:

```bash
npm start
```

Run TypeScript checks:

```bash
npx tsc --noEmit
```

Run linting:

```bash
npm run lint
```

---

## 9. Demo Environment

**Live Demo:** https://ecotracker-gamma.vercel.app/

The deployed application includes illustrative manufacturing demo data to demonstrate the platform's functionality.

The demonstration organizations and activity records are fictional.

The demo is intended to showcase:

1. Dashboard overview.
2. Scope-wise emissions.
3. Activity recording and management.
4. Emission calculations.
5. Hotspot identification.
6. Sustainability insights.
7. Reduction planning.
8. Reporting previews.
9. Data-quality information.

### Important demonstration notes

- Demo records are synthetic.
- Emission factors are illustrative.
- Calculated emissions are estimates.
- Reporting screens are previews.
- Browser-local changes are not synchronized between users.
- Users should not enter confidential company information into the demonstration.

---

## 10. Innovation and Key Differentiators

EcoTracker is designed to bring multiple sustainability-management capabilities into one accessible interface.

Its key differentiators include:

**1. Integrated sustainability workflow**

Instead of focusing only on carbon calculations, the platform connects activity tracking, analysis, insights, reduction planning, and reporting.

**2. SME-oriented approach**

The project focuses on making sustainability information easier to understand for smaller manufacturing businesses.

**3. Scope-based emissions visibility**

The platform organizes operational data across Scope 1, Scope 2, and Scope 3.

**4. Action-oriented analytics**

Hotspot identification and scenario planning help users explore where operational improvements may have the greatest impact.

**5. Transparency in calculations**

The platform emphasizes understandable calculations, data-quality information, and honest comparison availability.

**6. Accessible demonstration**

The application is built with a lightweight technology stack and can be explored through a browser without requiring paid infrastructure.

---

## 11. Limitations and Current Scope

EcoTracker is currently a functional prototype and demonstration application.

The following capabilities are not yet implemented:

- Cloud-based database.
- User authentication and role-based access.
- Multi-user collaboration.
- Cross-device data synchronization.
- Automated integration with electricity meters or industrial systems.
- Automated retrieval of verified emission factors.
- Certified emissions verification.
- Official regulatory report submission.
- AI or machine-learning-based emissions predictions.

The current application should not be used as a substitute for a verified corporate greenhouse-gas inventory or professional sustainability audit.

---

## 12. Future Scope

EcoTracker can be expanded into a more comprehensive sustainability-management platform.

Planned improvements include:

### Cloud Infrastructure
- Centralized database.
- Secure user authentication.
- Organization-specific workspaces.
- Multi-user access and collaboration.
- Cloud backup and synchronization.

### Verified Emission Data
- Integration with documented Indian emission-factor sources.
- Version-controlled emission factors.
- Source references and calculation documentation.
- Improved factor selection and unit conversion.

### Advanced Analytics
- Historical trend analysis.
- Emission forecasting.
- More advanced reduction optimization.
- AI-assisted sustainability recommendations.
- Anomaly detection in activity records.

### Industrial Integrations
- Electricity meter integrations.
- IoT-based activity monitoring.
- Automated fuel and energy data collection.
- ERP and operational system integrations.

### Reporting and Compliance Workflows
- More comprehensive BRSR reporting workflows.
- Improved GHG inventory documentation.
- Evidence and document management.
- Review and approval workflows.
- Exportable reporting packages.

These improvements would help move EcoTracker from a browser-based prototype toward a scalable sustainability-management solution.

---

## 13. Target Users

EcoTracker is primarily designed for:

- Small and medium-sized manufacturing enterprises.
- Sustainability and ESG teams.
- Factory and plant managers.
- Operations managers.
- Environmental consultants.
- Organizations beginning their carbon-accounting journey.

---

## 14. Project Objective

The broader objective of EcoTracker is to make sustainability management more accessible, understandable, and actionable for manufacturing businesses.

By connecting operational activity data with emissions calculations and reduction-planning tools, EcoTracker aims to help businesses understand their environmental impact and make better-informed decisions.

**A more sustainable operation begins with better visibility.**

---

## 15. Author

**Developed by:** Kritika

**GitHub:** [@kritikaaverse](https://github.com/kritikaaverse)

**Project Repository:** [EcoTracker](https://github.com/kritikaaverse/ecotracker)

**Live Application:** [ecotracker-gamma.vercel.app](https://ecotracker-gamma.vercel.app/)

---

## 16. Acknowledgements and References

The project draws on established concepts in greenhouse-gas accounting and sustainability reporting.

Useful references for further understanding:

- [GHG Protocol – Corporate Standard](https://ghgprotocol.org/corporate-standard)
- [GHG Protocol – Scope 2 Guidance](https://ghgprotocol.org/scope-2-guidance)
- [GHG Protocol – Corporate Value Chain (Scope 3) Standard](https://ghgprotocol.org/corporate-value-chain-scope-3-standard)
- [Bureau of Energy Efficiency – India](https://beeindia.gov.in/)
- [Ministry of Environment, Forest and Climate Change – India](https://moef.gov.in/)

These references provide background and context. Their inclusion does not imply certification, endorsement, or regulatory approval of EcoTracker.

---

**EcoTracker — Measure. Understand. Reduce.** 🌍
