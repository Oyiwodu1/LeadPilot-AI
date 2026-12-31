# LeadPilot AI

An AI-powered business lead generation and prospect research skill for Agensi.

## What it does
LeadPilot AI is designed to help a user turn a product or service offer into a clear prospect profile, research potentially relevant businesses using tools genuinely available in Agensi, assess each result against the user's criteria, and organise findings into a source-backed lead list.

It supports research and qualification. It does not claim that a business is actively buying, guarantee sales, or invent missing information.

## Intended workflow
1. Define the user's offer and ideal prospect.
2. Confirm which relevant Agensi tools are actually available.
3. Plan searches by market segment, location, or category.
4. Research businesses using permitted sources.
5. Verify evidence, qualify prospects, and remove duplicates.
6. Return an organised lead list with sources, gaps, and limitations.
7. Suggest a sensible next step without contacting prospects unless explicitly authorised.

## Qualification
- **Strong fit:** all stated must-have criteria are supported by sources.
- **Possible fit:** relevant evidence exists, but important details remain unverified.
- **Not a fit:** a disqualifier applies or a must-have criterion clearly fails.

These labels describe fit against the user's criteria, not purchase intent.

## Repository structure
```
LeadPilot-AI/
├── SKILL.md
├── README.md
└── docs/
    └── tool-mapping.md
```

## Development status
**Skill draft — platform integration not yet verified.** The Agensi tool catalogue still needs to be inspected and the workflow tested. This repository does not claim that lead discovery, contact enrichment, verification, or export is available until each capability has been confirmed.

See [docs/tool-mapping.md](docs/tool-mapping.md) to record exact tool names, inputs, outputs, prices, and test results.

## Principles
- Accuracy over volume
- Source-backed business information
- Clear distinction between evidence and inference
- No fabricated contacts or buying intent
- Transparent tool pricing and limitations
- Respect for privacy, platform rules, and user permission

## Publication
This is a development project. It is not evidence that the skill has been submitted, approved, or published on Agensi.

## Rights
No open-source licence has been selected. Unless a licence is added, all rights are reserved by the project owner.
