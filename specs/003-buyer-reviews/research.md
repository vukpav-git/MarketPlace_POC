# Research

- **Decision**: Retain one account for both buying and selling. **Rationale**: Feature 002 already provides identity and MFA. **Alternative**: Store a second customer identity, introducing duplicate emails and order ownership.
- **Decision**: Accept a narrowly validated service continuation through sign-in and verification. **Rationale**: Buyers return to the offer that prompted registration. **Alternative**: Always redirect to the workspace.
- **Decision**: One written review per completed order. **Rationale**: The existing order determines author, listing and eligibility. **Alternative**: Open listing comments, which cannot establish a purchase.
- **Decision**: Seed completed historical orders and attach synthetic review records. **Rationale**: Samples follow the same relationships and do not consume active capacity. **Alternative**: Hardcode unrelated review cards.
