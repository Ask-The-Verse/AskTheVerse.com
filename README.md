# Ask The Verse

This repository contains the Ask The Verse GitHub Pages site and project
documentation. Application code is maintained in separate repositories:

- [Backend](https://github.com/Ask-The-Verse/Ask-The-Verse-Backend)
- [Frontend](https://github.com/Ask-The-Verse/Ask-The-Verse-Frontend)

## GitHub Pages

The static site is served from the repository root. It has no build step or
application runtime.

To preview it locally:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Documentation

- [Project overview](docs/README.md)
- [Requirements and interview log](docs/requirements.md)
- [Capability and plugin system](docs/capability-system.md)
- [Structured answer and UI contract](docs/ui-contract.md)
- [Source catalog](docs/source-catalog.md)
- [Privacy and data lifecycle](docs/privacy-and-data.md)
- [Security design](docs/security.md)
- [Operations and service objectives](docs/operations.md)
- [Testing and release gates](docs/testing.md)
- [API and schema contract](docs/api.md)
