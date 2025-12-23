# Contributing to Global Banking Infrastructure

Thank you for your interest in contributing to this InfraTales project!

## What We Accept

### ✅ Welcome Contributions

- **Bug fixes** - Corrections to infrastructure code or documentation
- **Documentation improvements** - Clarifications, typo fixes, additional examples
- **Cost optimization suggestions** - Ways to reduce AWS costs
- **Security improvements** - Better security practices
- **Test coverage** - Additional unit or integration tests
- **New examples** - Different deployment scenarios

### ❌ Not Accepted

- **Oversimplification** - Don't remove complexity that exists for good reasons
- **Toy demos** - This is production-grade infrastructure, not a tutorial
- **Features without trade-offs** - Every addition must document its trade-offs
- **Marketing language** - Keep the InfraTales voice: practical, calm, honest

## How to Contribute

### 1. Open an Issue First

Before making changes, open an issue to discuss:

- What problem you're solving
- Your proposed approach
- Any trade-offs involved

### 2. Fork and Branch

```bash
git clone https://github.com/InfraTales/global-banking-infrastructure.git
cd global-banking-infrastructure
git checkout -b feature/your-feature-name
```

### 3. Make Changes

- Follow existing code style
- Update documentation if needed
- Add tests for new functionality
- Run validation before committing:

```bash
./scripts/validate.sh
```

### 4. Commit Messages

Use this format:

```
[type] scope: description

- Detail 1
- Detail 2
```

Types: `fix`, `feat`, `docs`, `test`, `refactor`, `chore`

Example:

```
[docs] architecture: Add failure mode for Redis cluster

- Document Redis failover behavior
- Add recovery time estimates
```

### 5. Open a Pull Request

- Reference the issue you opened
- Describe what changed and why
- Include any relevant screenshots or diagrams
- Be prepared for feedback

## Code Style

### TypeScript

- Use TypeScript strict mode
- Prefer explicit types over `any`
- Use meaningful variable names
- Keep functions focused and small

### Documentation

- Use InfraTales voice (practical, calm, honest)
- Include cost implications
- Document trade-offs
- Add examples where helpful

## InfraTales Voice Guidelines

| DO                         | DON'T                    |
| -------------------------- | ------------------------ |
| Be practical               | Be theoretical           |
| Be calm                    | Be hyped                 |
| Be honest about trade-offs | Hide complexity          |
| Mention costs explicitly   | Ignore cost implications |
| Document failure scenarios | Pretend everything works |

## Questions?

Open an issue with the `question` label.
