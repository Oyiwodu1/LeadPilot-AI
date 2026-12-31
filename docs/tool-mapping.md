# Agensi Tool Mapping

**Status:** Pending inspection and testing of the Agensi tool catalogue.

This document records which Agensi tools, if any, can support each part of LeadPilot AI. Do not describe a capability as supported until the exact tool and its behaviour have been verified.

## Capability checklist

| Workflow capability | Exact Agensi tool name | Inputs and outputs | Price shown | Tested | Notes |
|---|---|---|---|---|---|
| Discover businesses matching a target market | To verify | To verify | To verify | No | Core capability |
| Find business websites or public profiles | To verify | To verify | To verify | No | Record source links |
| Find public business contact details | To verify | To verify | To verify | No | Only if an appropriate tool exists |
| Structure or export researched results | To verify | To verify | To verify | No | Do not promise export until verified |

## Inspection procedure
For each potentially relevant tool:
1. Record its exact name and description as shown in Agensi.
2. Record required inputs, optional inputs, output fields, and any limits.
3. Record the displayed price and whether the user must confirm before running it.
4. Test with a small, low-risk example after reviewing the price.
5. Check whether results include source URLs and how current they are.
6. Note errors, missing fields, and constraints.
7. Update `SKILL.md` so it describes only the tested, available workflow.

## Important
If Agensi does not provide a suitable lead-discovery tool, do not claim that LeadPilot AI can generate a verified lead list through Agensi. Narrow the skill to the capabilities that are actually available, or identify the gap before publication.
