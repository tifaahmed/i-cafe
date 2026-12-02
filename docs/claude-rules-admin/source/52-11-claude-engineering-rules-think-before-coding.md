# 11. Claude Engineering Rules — Think Before Coding

> Portable rule section extracted from the Remote Pro Ai `CLAUDE.md`. Adapt names and paths to the new project.

## 11. Claude Engineering Rules — Think Before Coding

### 1. Inspect Before Changing

* Before editing anything, inspect the relevant existing files, routes, models, migrations, Actions, tests, and related front-end components.
* Never assume how a custom command, helper, trait, or internal library works. Read its implementation first.
* Follow existing project conventions. Do not introduce a new pattern when an established one already exists.
* Never invent missing requirements or business rules. Ask a concise question when a decision materially affects the implementation.

### 2. Plan and Minimize Changes

* For non-trivial tasks, briefly identify the root cause, affected files, implementation plan, and potential risks before coding.
* Fix the root cause, not just the visible symptom.
* Make the smallest complete change that solves the problem.
* Avoid unrelated refactoring, duplicate code, unnecessary abstractions, and speculative features.
* Never rewrite working code simply because you prefer a different approach.
* Preserve existing functionality unless the task explicitly requires changing it.

### 3. Reuse Before Creating

* Search for existing Actions, helpers, traits, components, hooks, validation rules, and utilities before creating new ones.
* Use the project's generators whenever applicable; inspect their output and complete the implementation rather than rebuilding the generated structure.
* Keep business logic in Actions, reusable UI in shared components, and validation in the established validation layers.
* Avoid duplicating logic between controllers, Actions, and front-end components.

### 4. Security First

* Never trust client-side validation, hidden UI elements, submitted IDs, or user-provided file paths.
* Enforce authorization on the server for every protected operation.
* Prevent mass-assignment issues, IDOR, SQL injection, XSS, insecure file uploads, and unauthorized access to records.
* Never expose secrets, credentials, tokens, sensitive personal data, or internal exception details to unauthorized users.
* Use transactions for operations that require multiple database writes to succeed or fail together.
* Preserve idempotency and prevent duplicate processing of payments, bids, and other critical operations.

### 5. Performance and Scalability

* Check for N+1 queries, unnecessary database calls, excessive eager loading, large unpaginated collections, and expensive loops.
* Use pagination for potentially large datasets and select only the columns needed when appropriate.
* Use queues for non-critical operations according to Section 2.
* Avoid premature optimization, caching without a clear invalidation strategy, and unnecessary dependencies.
* Consider realistic production data volumes, concurrent requests, and failure scenarios.

### 6. Testing and Verification

* Add or update tests for every behavior change, including success cases, validation failures, authorization failures, and relevant edge cases.
* Never modify or weaken a test simply to make an implementation pass.
* Run the narrowest relevant tests first, followed by the required quality checks when practical.
* Run `composer check` before completing a substantial change, or clearly state why it was not run.
* For front-end changes, run the appropriate TypeScript, ESLint, and build checks.
* Never claim that tests, builds, or commands passed unless they actually completed successfully.
* If a test fails, investigate whether the failure is caused by the change or an existing issue; report unresolved failures honestly.

### 7. Definition of Done

Before declaring a task complete, verify:

* The requested behavior is implemented end-to-end.
* Existing architecture and naming conventions are preserved.
* Validation, authorization, error handling, logging, and audit requirements are satisfied where applicable.
* Relevant tests and quality checks have been executed.
* No unrelated files, configurations, dependencies, or public-site structures were changed.
* The final response briefly lists what changed, important files, checks performed, and any remaining limitations.

### General Rule

Correctness, security, maintainability, and consistency with the existing project architecture take priority over speed and unnecessary code generation. Be precise, conservative with changes, and honest about verification results.


---

## The wording this rule had in CLAUDE.md (2026-11-24, kept so nothing is lost)

## 11. Claude Engineering Rules — Think Before Coding

### 1. Inspect Before Changing

* Before editing anything, inspect the relevant existing files, routes, models, migrations, Actions, tests, and related front-end components.
* Never assume how a custom command, helper, trait, or internal library works. Read its implementation first.
* Follow existing project conventions. Do not introduce a new pattern when an established one already exists.
* Never invent missing requirements or business rules. Ask a concise question when a decision materially affects the implementation.

### 2. Plan and Minimize Changes

* For non-trivial tasks, briefly identify the root cause, affected files, implementation plan, and potential risks before coding.
* Fix the root cause, not just the visible symptom.
* Make the smallest complete change that solves the problem.
* Avoid unrelated refactoring, duplicate code, unnecessary abstractions, and speculative features.
* Never rewrite working code simply because you prefer a different approach.
* Preserve existing functionality unless the task explicitly requires changing it.

### 3. Reuse Before Creating

* Search for existing Actions, helpers, traits, components, hooks, validation rules, and utilities before creating new ones.
* Use the project's generators whenever applicable; inspect their output and complete the implementation rather than rebuilding the generated structure.
* Keep business logic in Actions, reusable UI in shared components, and validation in the established validation layers.
* Avoid duplicating logic between controllers, Actions, and front-end components.

### 4. Security First

* Never trust client-side validation, hidden UI elements, submitted IDs, or user-provided file paths.
* Enforce authorization on the server for every protected operation.
* Prevent mass-assignment issues, IDOR, SQL injection, XSS, insecure file uploads, and unauthorized access to records.
* Never expose secrets, credentials, tokens, sensitive personal data, or internal exception details to unauthorized users.
* Use transactions for operations that require multiple database writes to succeed or fail together.
* Preserve idempotency and prevent duplicate processing of payments, bids, and other critical operations.

### 5. Performance and Scalability

* Check for N+1 queries, unnecessary database calls, excessive eager loading, large unpaginated collections, and expensive loops.
* Use pagination for potentially large datasets and select only the columns needed when appropriate.
* Use queues for non-critical operations according to Section 2.
* Avoid premature optimization, caching without a clear invalidation strategy, and unnecessary dependencies.
* Consider realistic production data volumes, concurrent requests, and failure scenarios.

### 6. Testing and Verification

* Add or update tests for every behavior change, including success cases, validation failures, authorization failures, and relevant edge cases.
* Never modify or weaken a test simply to make an implementation pass.
* Run the narrowest relevant tests first, followed by the required quality checks when practical.
* Run `composer check` before completing a substantial change, or clearly state why it was not run.
* For front-end changes, run the appropriate TypeScript, ESLint, and build checks.
* Never claim that tests, builds, or commands passed unless they actually completed successfully.
* If a test fails, investigate whether the failure is caused by the change or an existing issue; report unresolved failures honestly.

### 7. Definition of Done

Before declaring a task complete, verify:

* The requested behavior is implemented end-to-end.
* Existing architecture and naming conventions are preserved.
* Validation, authorization, error handling, logging, and audit requirements are satisfied where applicable.
* Relevant tests and quality checks have been executed.
* No unrelated files, configurations, dependencies, or public-site structures were changed.
* The final response briefly lists what changed, important files, checks performed, and any remaining limitations.

### General Rule

Correctness, security, maintainability, and consistency with the existing project architecture take priority over speed and unnecessary code generation. Be precise, conservative with changes, and honest about verification results.

---------------------------------------------------------------------------------------------------------
