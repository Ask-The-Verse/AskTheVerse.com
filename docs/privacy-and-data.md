# Privacy and Data Lifecycle

## Status

Draft during requirements discovery.

## 1. Anonymous Identity

- Users do not need accounts.
- The server issues a random high-entropy bearer token.
- The token is stored in a rotating `Secure`, `HttpOnly`, `SameSite` cookie.
- Raw database identifiers are not exposed in URLs or browser JavaScript.
- Possession of the token grants access to the associated conversation history.

## 2. Conversation Storage

- Store all conversation turns in the database.
- Retain conversations indefinitely.
- Let the user hide one conversation or all conversations associated with the
  current anonymous identity.
- Hidden content remains stored indefinitely and is excluded from the user's
  normal history.
- Reserve data-model support for future conversation sharing.
- If the cookie is lost, issue a new anonymous identity; v1 provides no history
  recovery.
- All OIDC administrators may inspect raw conversation content.
- Audit every administrative raw-content access with actor, reason,
  conversation, and timestamp.

Open decisions:

- Whether backups age out deleted records.
- Whether users can reset the anonymous identity independently of hiding all
  current history.
- Whether administrative content access requires a reason field or user support
  request.

Because hidden records are not erased, product copy and the privacy notice must
not describe this action as permanent deletion without disclosing retention.

## 3. Product Improvement

- Raw conversation content is excluded from evaluation, model training, and
  product research unless the user explicitly opts in.
- Aggregate operational metrics should avoid raw text by default.
- Capability-demand events should use capability IDs and coarse categories
  rather than full prompts unless the user has opted in.

## 4. Answer Feedback

Each answer includes a localized binary question equivalent to:

> Did this answer your question?

Recommended feedback record:

- Answer ID and immutable answer version.
- Positive or negative selection.
- Optional reason codes or text, pending confirmation.
- Event time and interface language.
- Model profile, prompt version, capability versions, and source snapshot IDs.
- Future experiment ID and variant ID.
- Raw-chat-use consent state at event time.

## 5. Future Experiments

The first version need not assign A/B variants, but schemas and telemetry must
support immutable experiment and variant identifiers. Experiment assignment
must not weaken citation, safety, privacy, or correctness requirements.
