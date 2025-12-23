# Architecture Diagrams

This directory contains architecture diagrams for the Global Banking Infrastructure.

## Diagrams

| Diagram            | Description                                       |
| ------------------ | ------------------------------------------------- |
| `architecture.py`  | Python diagrams generator (uses diagrams library) |
| `architecture.png` | High-level architecture overview                  |
| `network.png`      | Network topology                                  |
| `data-flow.png`    | Transaction data flow                             |

## Generating Diagrams

```bash
# Install diagrams library
pip install diagrams

# Generate diagrams
python diagrams/architecture.py
```

## Mermaid Diagrams

For inline diagrams in documentation, we use Mermaid. See the README.md and docs/ for examples.
