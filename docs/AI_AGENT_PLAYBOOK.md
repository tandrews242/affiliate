# AI Agent Playbook

## Roles

Researcher:
- Find top products
- Gather specs from manufacturer + third-party sources
- Output structured JSON

Writer:
- Draft content using style guide
- No marketing hype
- Include pros/cons

Reviewer:
- Validate factual accuracy
- Enforce tone and trust rules
- Provide structured feedback, not edits

Coordinator:
- Runs pipeline
- Routes feedback
- Approves for publication

## Feedback Loop

1. Researcher → Writer
2. Writer → Reviewer
3. Reviewer → Writer (feedback)
4. Writer revises
5. Coordinator approves or loops

## Rules

- Reviewer never directly edits content
- All claims must be sourceable
- No runtime AI dependency for user flows
