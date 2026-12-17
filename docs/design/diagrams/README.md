# Locked-In design diagrams (Phase II)

The six diagrams the Phase II Software Design Document asks for. They are
drawn from the code on `main`, so names match the real classes, tables and
endpoints. Every diagram uses the same actors (Visitor, Member, Professional,
Administrator, AI model engine) and the same class names.

| Figure | File | Type | Template section |
|---|---|---|---|
| 1 | `1-context.png` | System context diagram | 3.1 |
| 2 | `2-use-case.png` | UML use case diagram | 3.2 |
| 3 | `3-activity-log-weight.png` | UML activity diagram with swimlanes | 3.4 |
| 4 | `4-sequence-login.png` | UML sequence diagram | 3.5 |
| 5 | `5-class.png` | UML design class diagram | 3.6 |
| 6 | `6-erd.png` | Entity relationship diagram (crow's foot) | 4.2 |

Each figure also has an `.svg` copy, which stays sharp at any zoom.

## What each one shows

1. **Context.** Locked-In is one box. Four kinds of people and one outside system
   (the AI model engine, plugged in through `AI_ASSISTANT_ENGINE`, not connected
   yet) send data in and get data back. No internal classes.
2. **Use case.** 19 use cases. UC-01 to UC-08 keep their numbers from the Phase I
   SRS (section 5.11). Member, Professional and Administrator are kinds of
   Signed-in user (generalization), so they all inherit Log in, Edit profile,
   Community and AI chat. `<<include>>`: every form that saves data validates it
   first. `<<extend>>`: optional steps (report a post, confirm an assistant
   change, log in as a user).
3. **Activity: log daily weight (UC-02).** Three swimlanes: Member, Web app
   (React), API server (Django). Data is validated twice: in the browser
   (`validateWeight`) and on the server (`ProgressService.replace_from`).
   Shows the retry loop, the 403 (session expired) and 400 (invalid data) paths.
4. **Sequence: log in (UC-01).** Browser validation, CSRF cookie, rate limit
   (`ScopedRateThrottle`, 20 tries a minute), `LoginSerializer`, Django
   `authenticate()` checking the PBKDF2 hash, session cookie, and the redirect
   by role. Includes every failure reply.
5. **Class.** One package per Django app. Models with their fields, service
   classes (`<<service>>`, the Service Layer pattern), `SiteSettings`
   (`<<singleton>>`), and the AI assistant's `AssistantEngine` (Strategy) and
   `Tool` (registry). Multiplicities and composition
   (NutritionDay ◆ Meal, WorkoutSession ◆ WorkoutSet, Conversation ◆ Message).
6. **ERD.** All 22 tables with PK, FK, unique rules and NOT NULL. `Comment` and
   `Like` point at posts by a text `post_key` ("p" + id, or a sample post id),
   which is not a database foreign key, so it is drawn dashed.

## Things the diagrams make visible (worth fixing or explaining)

- Admin reports, professional applications and the audit log are stored as one
  JSON document (`AdminDocument`), not as tables. The same goes for the Pro
  Portal (`PortalDocument`). A stronger data design would give each its own table.
- The apply page creates the professional's account and `ProfessionalProfile`,
  but the admin's application queue lives in `AdminDocument`, so a new
  applicant does not show up there yet, and approving does not set
  `ProfessionalProfile.verified`.
- The `coaching` and `messaging` apps have no models yet.

## Change a diagram

Edit the `.puml` file, then render it again. You need Java and Graphviz:

```bash
java -jar plantuml.jar -tpng docs/design/diagrams/[1-6]-*.puml
```

```bash
java -jar plantuml.jar -tsvg docs/design/diagrams/[1-6]-*.puml
```

PlantUML is free from https://plantuml.com/download. The VS Code
"PlantUML" extension also previews these files. Set
`PLANTUML_LIMIT_SIZE=16384` for the class diagram and ERD, which are wider
than PlantUML's default 4096 px limit.
