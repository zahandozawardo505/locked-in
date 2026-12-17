# Locked-In design diagrams (Phase II)

The six diagrams the Phase II Software Design Document asks for. They are
drawn from the code on `main`, so names match the real classes, tables and
endpoints. Every diagram uses the same actors (Visitor, Member, Professional,
Administrator) and the same class names.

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

1. **Context.** Locked-In is one box. Four kinds of people send data in and get
   data back. No internal classes.
2. **Use case.** 21 use cases. UC-01 to UC-08 keep their numbers from the Phase I
   SRS (section 5.11). UC-18 to UC-21 cover coaching plans, messaging, custom
   routines and editing your own posts. Member, Professional and Administrator are kinds of
   Signed-in user (generalization), so they all inherit Log in, Edit profile and
   Community. `<<include>>`: every form that saves data validates it first.
   `<<extend>>`: optional steps (report a post or member, edit or delete your
   own post, log in as a user).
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
   (`<<singleton>>`) and `UserManager` (creates users). Multiplicities and
   composition (NutritionDay ◆ Meal, WorkoutSession ◆ WorkoutSet,
   Thread ◆ Message). `MessagingService` asks `CoachingService` whether a
   member and a professional have a pending or active subscription before a
   chat opens.
6. **ERD.** All 24 tables with PK, FK, unique rules and NOT NULL. `Comment`,
   `Like` and `Report` point at posts by a text `post_key` ("p" + id, or a
   sample post id), which is not a database foreign key, so it is drawn dashed.

## Things the diagrams make visible (worth fixing or explaining)

- Professional applications and the audit log are still stored as one JSON
  document (`AdminDocument`). Member reports now have their own `Report`
  table, and Pro Portal plans and clients come from `CoachingPlan` and
  `Subscription`. `PortalDocument` now only keeps the specialist profile
  tab and the sample payout history.
- A professional who signs up gets an account and a `ProfessionalProfile`
  with `verified = false`. The admin queue lists real applicants from
  `/api/site/users/`, and approving sends `PATCH {verified: true}`.
- Coaching plans, subscriptions and messaging are built (`coaching` and
  `messaging` apps). Files sent in messages are checked by extension, size
  (5 MB) and first bytes, stored under `media/`, and served only to the two
  people in the chat. No payments are taken: a price is shown, and the
  professional accepts or declines each request.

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
