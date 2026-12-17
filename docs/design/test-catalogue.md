# Unit test catalogue

Every automated test has an ID (UT-01 to UT-127) and the SRS requirement it checks.
The ID is in the test itself: the docstring in Django tests, the test title in the
frontend tests. All 127 passed on December 17, 2026.

Run them:

```bash
cd backend && python manage.py test -v 2
```

```bash
cd frontend && npm test
```

| Test ID | File | Class / function | Scenario | Input / setup | Expected result | SRS ID | Status |
|---|---|---|---|---|---|---|---|
| UT-01 | `accounts/tests.py` | RegisterView, accounts.services.create_account | Register a new member | POST /api/auth/register/ with valid name, email, password | 201; email lower-cased; role member; session started | LI-SR-1.1, LI-SR-1.2 | Pass |
| UT-02 | `accounts/tests.py` | RegistrationSerializer | Registration with several bad fields | Taken email, 1-letter name, mismatched confirmation | 400 with errors for email, fullName, confirmPassword | LI-SR-1.2 | Pass |
| UT-03 | `accounts/tests.py` | RegistrationSerializer + Django password validators | Common password is refused | password = "password1" | 400 with a password error | LI-SR-1.2, LI-SR-1.3 | Pass |
| UT-04 | `accounts/tests.py` | ensure_registration_open, SiteSettings | Sign-up while registration is closed | SiteSettings.allow_registration = False | 403 Forbidden | LI-SR-1.1, LI-SR-7.1 | Pass |
| UT-05 | `accounts/tests.py` | LoginView, LogoutView | Wrong password, then good login and logout | Wrong password; then " LINA@example.com " + correct password | 400, then 200; after logout bootstrap user is null and /me is 403 | LI-SR-1.3 | Pass |
| UT-06 | `accounts/tests.py` | MeView, PasswordView | Edit profile and change password | Taken email; valid edit; wrong then right current password | Taken email rejected; edit saved; new password works | LI-SR-1.5 | Pass |
| UT-07 | `accounts/tests.py` | Django CSRF middleware + SessionAuthentication | Write without and with CSRF token | PUT /api/progress/ with no token; PATCH /me with token | 403 without token, 200 with token | LI-SR-1.3 | Pass |
| UT-08 | `accounts/tests.py` | seed_demo management command | Demo accounts can log in | Run seed_demo; log in as pro@lockedin.com | Role professional, 5 weights, 5 food days, 6 workouts, portal data | LI-SR-1.1, LI-SR-1.4 | Pass |
| UT-09 | `accounts/test_profile_picture.py` | accounts.services (profile picture) | Upload PNG, JPEG, WEBP pictures | 64x64 image as data URL | 200; stored as JPEG of the same size; other users unchanged | LI-SR-1.5, LI-SR-5.6 | Pass |
| UT-10 | `accounts/test_profile_picture.py` | MeView | Keep or remove a picture | PATCH without the field, then with "" | Picture kept when omitted, removed when empty | LI-SR-1.5 | Pass |
| UT-11 | `accounts/test_profile_picture.py` | accounts.services (profile picture) | Unsafe or invalid pictures | External URL, SVG, bad base64, wrong MIME, 513 px wide | 400 each time; saved picture unchanged | LI-SR-1.5 | Pass |
| UT-12 | `accounts/test_profile_picture.py` | MeView permissions | Guest edits a picture | Unauthenticated PATCH /api/auth/me/ | 403 Forbidden | LI-SR-1.4 | Pass |
| UT-13 | `administration/tests.py` | PublicSettingsView, AdminStoreView, IsPlatformAdmin | Only admins change site settings | Member PUT, then admin PUT of a new banner | Member 403; admin 200; public settings show the new banner | LI-SR-1.4, LI-SR-7.1 | Pass |
| UT-14 | `administration/tests.py` | UserListView, UserDetailView, admin services | New sign-ups reach the admin; admin verifies a pro | Register a member and a nutritionist; admin PATCH verified | Both listed newest first; pro unverified, then verified; admin cannot delete self | LI-SR-5.1, LI-SR-7.1, LI-SR-7.2 | Pass |
| UT-15 | `administration/tests.py` | ImpersonateUserView, StopImpersonatingView | Admin logs in as a user and returns | Guest, member, admin without CSRF, self, suspended, active member | 403/403/403/400/400, then 200 as member; stop returns to admin | LI-SR-7.1, LI-SR-1.3 | Pass |
| UT-16 | `administration/tests.py` | Whole API (integration) | Register, post, admin banner, impersonate, comment | Seeded data, CSRF enforced throughout | Every step 200/201; feed, banner and audit log show the changes | LI-SR-1.1, LI-SR-6.1, LI-SR-6.2, LI-SR-7.1 | Pass |
| UT-17 | `community/tests.py` | community.services (like, comment, activity) | Like twice and comment | POST like ×2 and a comment on post 101 | Like on then off; comment returned with author initials | LI-SR-6.2 | Pass |
| UT-18 | `community/tests.py` | Community views + post key check | Guest writes and bad keys | Guest like; key "p999"; empty comment | 403, 400, 400 | LI-SR-1.4, LI-SR-6.2 | Pass |
| UT-19 | `community/tests.py` | PostListView, community.services | Member publishes a post | category "tips", content with HTML tags | Stored as plain text; can be liked | LI-SR-6.1 | Pass |
| UT-20 | `community/tests.py` | community.services | Singular UI categories and the feed | Posts in "workout" and "question"; like and comment | Saved as workouts/questions; newest first; activity counts correct | LI-SR-6.1, LI-SR-6.2 | Pass |
| UT-21 | `nutrition/tests.py` | NutritionView, NutritionService.replace_from | Save and reload the food diary | PUT targets + one day with one meal | GET returns the same document | LI-SR-3.1, LI-SR-3.3 | Pass |
| UT-22 | `nutrition/tests.py` | NutritionService.validate_meal | Invalid meal | Empty name, 99,999 kcal | 400; nothing saved | LI-SR-3.1 | Pass |
| UT-23 | `nutrition/tests.py` | NutritionService.add_meal, MealView | Add meals to today | 650 kcal meal, then POST "Apple" 95 kcal | 201; second id is 2; day total 745 kcal | LI-SR-3.1, LI-SR-3.2 | Pass |
| UT-24 | `professionals/tests.py` | RegisterProfessionalView, PortalView, DirectoryView | Professional signs up | POST /api/professionals/register/ as Personal Trainer | 201; role professional; unverified; portal saves; listed in directory | LI-SR-5.1, LI-SR-5.2, LI-SR-5.3 | Pass |
| UT-25 | `professionals/tests.py` | register_professional, IsProfessional | Bad type and member access | professionalType "Wizard"; member GET portal | 400 and no account; member 403 | LI-SR-5.1, LI-SR-1.4 | Pass |
| UT-26 | `progress/tests.py` | ProgressView, ProgressService.replace_from | Save and reload progress | Goal, weight, measurement, settings | GET returns the same document | LI-SR-2.1, LI-SR-2.4, LI-SR-2.6 | Pass |
| UT-27 | `progress/tests.py` | ProgressService validation | Five invalid documents | Future date, 5 kg, two weights same day, 1-letter goal, unit "stone" | 400 each time; nothing saved | LI-SR-2.1, LI-SR-2.2, LI-SR-2.3, LI-SR-2.6 | Pass |
| UT-28 | `progress/tests.py` | ProgressService.log_weight | Log weight twice on the same day | Yesterday 80 kg; today 77.5 kg then 78 kg | Today's entry is replaced; 2 entries in total | LI-SR-2.1, LI-SR-2.2 | Pass |
| UT-29 | `progress/tests.py` | ProgressView permissions | Users see only their own data | Second user and a guest read /api/progress/ | Second user sees empty goals; guest 403 | LI-SR-1.4 | Pass |
| UT-30 | `workouts/tests.py` | WorkoutHistoryView, WorkoutService | Save and reload workout history | One session with two exercises | GET returns the same history | LI-SR-4.5 | Pass |
| UT-31 | `workouts/tests.py` | WorkoutService validation | Invalid session | durationMin = 0 | 400 Bad Request | LI-SR-4.5 | Pass |
| UT-32 | `workouts/tests.py` | ActiveWorkoutView | Save, read and clear an active session | PUT state, GET, DELETE, GET | Same state returned; null after delete | LI-SR-4.6 | Pass |
| UT-33 | `pages/admin-access.test.js` | isDemoAdmin (demo-session.js) | Admin tools follow the server role | role admin, member, professional, empty; email admin@lockedin.com without role | Only role admin is treated as admin | LI-SR-1.4 | Pass |
| UT-34 | `pages/admin-access.test.js` | isAdminRoute (routes.js) | Every admin URL is guarded | All /admin paths, old .html aliases, and /, /login, /administrator | Admin paths need the admin gate; others do not | LI-SR-1.4 | Pass |
| UT-35 | `pages/admin-users-sync.test.js` | mergeServerUsersIntoStore | Server users reach the admin screens | Server list with a member and a professional | Both in Users; professional in Applications as pending | LI-SR-7.1, LI-SR-7.2 | Pass |
| UT-36 | `pages/community-account.test.js` | commentAuthor (community-account.js) | Guest comment identity | No session | Returns null | LI-SR-6.2 | Pass |
| UT-37 | `pages/community-account.test.js` | commentAuthor | Signed-in comment identity | Session for a member | Uses the real name and initials; not marked verified | LI-SR-6.2 | Pass |
| UT-38 | `pages/community-feed-helpers.test.js` | formatMemberPostHtml (community-feed-helpers.js) | Escape user content | "<script>alert(1)</script>\nNew PR today! #LegDay" | Markup escaped; hashtags wrapped in post-tag spans; <br> added | LI-SR-6.1 | Pass |
| UT-39 | `pages/community-feed-helpers.test.js` | normalizeFeedCategory, toApiCategory | Map categories | "workouts", "questions", "workout", "all" | UI uses singular, API uses plural; "all" posts as tips | LI-SR-6.2 | Pass |
| UT-40 | `pages/community-feed-helpers.test.js` | mapServerPost, mergePosts | Merge server and sample posts | Server post p14 + samples [101, p14] | Order [p14, 101]; no duplicates | LI-SR-6.1 | Pass |
| UT-41 | `pages/community-feed-helpers.test.js` | isImeConfirmingEnter | Enter while typing with an input method | isComposing true; keyCode 229; plain Enter | First two are composition; plain Enter submits | LI-SR-6.2 | Pass |
| UT-42 | `pages/demo-passwords.test.js` | validatePasswordChange | Change-password form checks | Empty current, weak new, same as old, mismatch | An error for each bad field | LI-SR-1.5, LI-SR-1.2 | Pass |
| UT-43 | `pages/demo-profiles.test.js` | getDemoProfile (demo-profiles.js) | Look up sample profiles | Each sample id | Ids are unique; matching profile returned | LI-SR-1.5 | Pass |
| UT-44 | `pages/demo-profiles.test.js` | getDemoProfile | Unknown profile id | "unknown", "", undefined, null | null | LI-SR-1.5 | Pass |
| UT-45 | `pages/demo-profiles.test.js` | demoProfiles | No secrets in profiles | All sample profiles | Valid email; no password field | LI-SR-1.3 | Pass |
| UT-46 | `pages/demo-profiles.test.js` | getDemoProfile | Empty-state profile exists | Profile "sara" | Empty bio and activity level | LI-SR-1.5 | Pass |
| UT-47 | `pages/demo-session.test.js` | getDemoSession (demo-session.js) | Read the signed-in user | Cached server profile for Lina Park | Session with id 7, name, email, role member | LI-SR-1.3 | Pass |
| UT-48 | `pages/demo-session.test.js` | getDemoSession | Bad cache entries | Missing, "not JSON", "{}", profile without email, blocked storage | null (signed out) | LI-SR-1.3 | Pass |
| UT-49 | `pages/demo-session.test.js` | isDemoAdmin, isDemoProfessional | Permissions per role | member, professional, admin, null | Each role gets only its own tools | LI-SR-1.4 | Pass |
| UT-50 | `pages/demo-session.test.js` | getImpersonator | Impersonation banner data | Session with and without impersonator | Impersonator shown only while active | LI-SR-7.1 | Pass |
| UT-51 | `pages/directory-controls.test.js` | sortDirectoryEntries (directory-controls.js) | Sort the directory | Sort keys price-asc, price-desc, rating, experience | Profiles in the right order | LI-SR-5.2 | Pass |
| UT-52 | `pages/directory-controls.test.js` | sortDirectoryEntries | Stable, side-effect-free sort | Ties and the original array | Tie order kept; source unchanged | LI-SR-5.2 | Pass |
| UT-53 | `pages/fitness-data.test.js` | chartDateRange, chartEntries | 30-day, 90-day and all-time windows | Dates around 2026-10-22 | 30d keeps 2 entries, 90d 4, all 6 | LI-SR-2.5 | Pass |
| UT-54 | `pages/fitness-data.test.js` | adjustGoalProgress | +1 / -1 goal buttons | current 2, 0.3, 2.3, 100000 | 3, 1, 0, 3.3, capped at 100000 | LI-SR-2.6 | Pass |
| UT-55 | `pages/fitness-data.test.js` | isValidDate | Date validation | 2024-02-29, 2026-02-29, 2026-13-01, "" | Only real calendar dates pass | LI-SR-2.1 | Pass |
| UT-56 | `pages/fitness-data.test.js` | validateGoal | Goal form checks | Short title, target 0 / -1 / 100001, negative progress, bad unit | An error for each bad field | LI-SR-2.6 | Pass |
| UT-57 | `pages/fitness-data.test.js` | goalProgress | Goal percentage | current 2, 15, 0 of target 10 | 20, 100, 0 | LI-SR-2.6 | Pass |
| UT-58 | `pages/fitness-data.test.js` | validateWeight | Weight form checks | 19.9, 20, 500, 500.1 kg; future date; 201-char note; same date | Only 20–500 kg, past dates, one entry per day pass | LI-SR-2.1, LI-SR-2.2 | Pass |
| UT-59 | `pages/fitness-data.test.js` | validateMeasurement | Measurement form checks | Height 251, waist 9, only waist given, duplicate date | Out-of-range rejected; one valid value is enough | LI-SR-2.4 | Pass |
| UT-60 | `pages/fitness-data.test.js` | toKilograms, toDisplayWeight | Unit conversion | 75 kg → lb → kg; -1 kg | Back to 75 within 1e-10; sign kept | LI-SR-2.3 | Pass |
| UT-61 | `pages/fitness-data.test.js` | sortedEntries, chartEntries | Sort and filter history | Unsorted records | Oldest first; 30d filter correct; input unchanged | LI-SR-2.5 | Pass |
| UT-62 | `pages/fitness-data.test.js` | normalizeGoal, normalizeLog | Clean records before saving | Extra fields, spaces, empty waist | Extra fields dropped; text trimmed; empty kept as null | LI-SR-2.4, LI-SR-2.6 | Pass |
| UT-63 | `pages/fitness-data.test.js` | saveFitnessData, loadFitnessData | Data kept per user | Save for alex; load alex and sara | Alex gets his data; Sara gets her own; unknown id refused | LI-SR-1.4 | Pass |
| UT-64 | `pages/fitness-data.test.js` | loadFitnessData | Bad or blocked cache | Invalid JSON, duplicate dates, bad settings, throwing storage | Safe defaults; no crash | LI-NFR-2.1 | Pass |
| UT-65 | `pages/fitness-data.test.js` | saveFitnessData | Invalid save attempt | Save a document with a bad record | Save refused; old data kept | LI-SR-2.1 | Pass |
| UT-66 | `pages/fitness-data.test.js` | sampleFitnessData | Sample data quality | All sample accounts | Every record passes validation; no future dates | LI-SR-2.1 | Pass |
| UT-67 | `pages/fitness-data.test.js` | accountFitnessData | Starter data for demo accounts | First and second load for each account | Different starter data; loaded only once | LI-SR-2.6 | Pass |
| UT-68 | `pages/login-validation.test.js` | validateLogin | Valid login form | alex@example.com / Fitness123 | No errors | LI-SR-1.3 | Pass |
| UT-69 | `pages/login-validation.test.js` | validateLogin | Empty login form | Empty email and password | Errors for both | LI-SR-1.2 | Pass |
| UT-70 | `pages/login-validation.test.js` | validateLogin | Bad emails | "alex", "alex@", "a b@example.com", 250+ chars | Email error each time | LI-SR-1.2 | Pass |
| UT-71 | `pages/login-validation.test.js` | validateLogin | Spaces around email | " alex@example.com " | No errors | LI-SR-1.2 | Pass |
| UT-72 | `pages/login-validation.test.js` | validateLogin | Blank passwords | "", " ", tab/newline | Password error each time | LI-SR-1.2 | Pass |
| UT-73 | `pages/login-validation.test.js` | validateLogin | Login does not leak rules | "a", "12345678", "pass word" | No errors (the server decides) | LI-SR-1.3 | Pass |
| UT-74 | `pages/login-validation.test.js` | validateLogin | Maximum password length | 128 and 129 characters | 128 passes, 129 fails | LI-SR-1.2 | Pass |
| UT-75 | `pages/login-validation.test.js` | validateLogin | No side effects | Values with spaces | Input object unchanged | LI-SR-1.2 | Pass |
| UT-76 | `pages/nutrition-history.test.js` | sampleNutritionHistory | Sample food history | Each demo account, today 2026-10-22 | 5 past days with 4 meals each; new accounts empty | LI-SR-3.3 | Pass |
| UT-77 | `pages/nutrition-history.test.js` | save/loadNutritionHistory | Food diary kept per account | Edit a meal for alex; clear the log | Alex sees his edit; Sara does not; cleared log stays empty | LI-SR-3.1, LI-SR-3.3 | Pass |
| UT-78 | `pages/nutrition-history.test.js` | nutritionTotals, saveNutritionHistory | Daily totals and bad saves | Two meals; invalid day; blocked storage | Totals 300 kcal/20 g/30 g/12 g; bad save refused | LI-SR-3.2 | Pass |
| UT-79 | `pages/professional-accounts.test.js` | professionalTypes | Frontend and backend agree | Type list | Personal Trainer, Sports Nutritionist, Dual Specialist | LI-SR-5.1 | Pass |
| UT-80 | `pages/professional-accounts.test.js` | isProfessionalRoute (routes.js) | Pro Portal URLs are guarded | /professionals/dashboard and aliases; /professionals/apply | Portal paths guarded; the public apply page is not | LI-SR-1.4, LI-SR-5.3 | Pass |
| UT-81 | `pages/profile-editing.test.js` | validateProfile | Valid profile edit | Name, email, empty bio | No errors | LI-SR-1.5 | Pass |
| UT-82 | `pages/profile-editing.test.js` | validateProfile | Profile limits | Empty name, 501-char bio, bad email | An error for each bad field | LI-SR-1.5 | Pass |
| UT-83 | `pages/profile-editing.test.js` | saveDemoProfile (profile-editing.js) | Save a profile edit | Details with extra spaces | Trimmed values saved; id unchanged | LI-SR-1.5 | Pass |
| UT-84 | `pages/profile-editing.test.js` | saveDemoProfile | Edits per profile | Edit alex, read sara | Only alex changes | LI-SR-1.5 | Pass |
| UT-85 | `pages/profile-editing.test.js` | saveDemoProfile | Bad edit | Unknown id; invalid email | Refused; saved data kept | LI-SR-1.5 | Pass |
| UT-86 | `pages/profile-editing.test.js` | loadDemoProfile | Bad cached edits | Invalid JSON, wrong field types | Falls back to the original profile | LI-SR-1.5 | Pass |
| UT-87 | `pages/profile-editing.test.js` | saveDemoProfile | Storage unavailable | Storage that throws | Returns false | LI-SR-1.5 | Pass |
| UT-88 | `pages/profile-picture.test.js` | pictureFileError (profile-picture.js) | Allowed picture files | JPEG/PNG/WEBP of 2 MB | Accepted | LI-SR-1.5 | Pass |
| UT-89 | `pages/profile-picture.test.js` | pictureFileError | Rejected picture files | No file, 0 bytes, 2 MB + 1 byte, SVG, text file | Error message each time | LI-SR-1.5 | Pass |
| UT-90 | `pages/react-structure.test.js` | pages/*.jsx | Code structure check | Every page file | All are JSX components without their own navbar | LI-NFR-5.3 | Pass |
| UT-91 | `pages/react-structure.test.js` | main.jsx, App.jsx | Single entry and layout | Source tree | One entry point; one Navbar in the layout | LI-NFR-5.3 | Pass |
| UT-92 | `pages/react-structure.test.js` | canonicalPathname (routes.js) | Old links still work | Legacy .html paths | Each maps to a React route | LI-NFR-4.1 | Pass |
| UT-93 | `pages/react-structure.test.js` | Profile page | Edit button link | Profile page source | Links to the absolute /profile/edit route | LI-SR-1.5 | Pass |
| UT-94 | `pages/registration-validation.test.js` | validateRegistration | Valid sign-up form | Alex Smith, alex@example.com, Fitness123 ×2 | No errors | LI-SR-1.2 | Pass |
| UT-95 | `pages/registration-validation.test.js` | validateRegistration | Empty sign-up form | All fields empty | An error for every field | LI-SR-1.2 | Pass |
| UT-96 | `pages/registration-validation.test.js` | validateRegistration | Name rules | " ", "A", 101 chars, Arabic name | Short/long rejected; Arabic name accepted | LI-SR-1.2 | Pass |
| UT-97 | `pages/registration-validation.test.js` | validateRegistration | Email rules | "alex", "alex@example", "a@@example.com", 250+ chars | Email error each time; trimmed email accepted | LI-SR-1.2 | Pass |
| UT-98 | `pages/registration-validation.test.js` | validateRegistration | Password rules | "Ab123", "abcdefgh", "12345678", "Fitness 123", 129 chars | Password error each time | LI-SR-1.2 | Pass |
| UT-99 | `pages/registration-validation.test.js` | validateRegistration | Password length limits | 8 and 128 characters | No errors | LI-SR-1.2 | Pass |
| UT-100 | `pages/registration-validation.test.js` | validateRegistration | Confirmation must match | "", different case, trailing space | Confirmation error each time | LI-SR-1.2 | Pass |
| UT-101 | `pages/registration-validation.test.js` | validateRegistration | No side effects | Name with spaces | Input object unchanged | LI-SR-1.2 | Pass |
| UT-102 | `motion/count.test.js` | parseCount (motion/count.js) | Count-up animation text | "$41,104", "2.4K+", "3 / 5", "+2.0 kg", "-1.5 kg" | Prefix, value, decimals and suffix found | LI-NFR-3.1 | Pass |
| UT-103 | `motion/count.test.js` | parseCount | Nothing to animate | Text without a number; "0" | null (left alone) | LI-NFR-3.1 | Pass |
| UT-104 | `motion/count.test.js` | formatCount | Format during animation | In-between values of a grouped or decimal number | Same prefix, grouping, decimals and suffix | LI-NFR-3.1 | Pass |
| UT-105 | `coaching/tests.py` | coaching.services.create_plan, ProfessionalProfileView | Professional publishes a plan | POST /api/coaching/plans/ with a "Day 1" section; member tries the same | 201 with content; public profile lists the plan without content; member 403 | LI-SR-5.3, LI-SR-5.7 | Pass |
| UT-106 | `coaching/tests.py` | coaching.services.subscribe, change_status | Subscribe, accept, read plan, cancel | Member subscribes with a goal; subscribes again; pro accepts; member cancels | pending, then 400 on duplicate; active shows plan content; cancelled | LI-SR-5.4, LI-SR-5.7 | Pass |
| UT-107 | `coaching/tests.py` | coaching.services.change_status (allowed transitions) | Wrong person changes a request | Member sets own request active; outsider cancels; pro subscribes | 400, 403, 403 | LI-SR-5.4, LI-SR-1.4 | Pass |
| UT-108 | `coaching/tests.py` | coaching.services.delete_plan | Delete plans with and without subscribers | Delete an empty plan and a plan with a request; content "not a dict" | deleted, then paused; neither listed publicly; bad content 400 | LI-SR-5.3 | Pass |
| UT-109 | `messaging/tests.py` | messaging.services.open_thread, contacts_for | Chat needs a coaching relationship | Open a thread with no subscription, then with a pending one | 403, then the pro appears as a contact and the thread opens (201) | LI-SR-5.8 | Pass |
| UT-110 | `messaging/tests.py` | messaging.services.send_message, messages_for | Exchange messages and read receipts | Member sends "Hi coach"; pro opens; pro replies; member polls with ?after= | Unread 1, then 0 after opening; only the new reply returned; blank text 400 | LI-SR-5.8 | Pass |
| UT-111 | `messaging/tests.py` | messaging.services.attachment_for, AttachmentView | Share a PDF | Pro sends plan.pdf; member and an outsider download it | Member gets the same bytes (200); outsider 403 for file and thread | LI-SR-5.8, LI-SR-1.4 | Pass |
| UT-112 | `messaging/tests.py` | messaging.services.check_attachment | Unsafe files and closed chats | "virus.pdf" with EXE bytes; run.exe; subscription cancelled | 400, 400; then sending 403 and canWrite false | LI-SR-5.8 | Pass |
| UT-113 | `pages/coaching-helpers.test.js` | textToSections, sectionsToText | Plan content editor | "Day 1: Squat 5x5, Bench 5x5" lines with extra spaces and commas | Three sections with trimmed items; text written back in one format | LI-SR-5.3 | Pass |
| UT-114 | `pages/coaching-helpers.test.js` | attachmentError | File check before upload | plan.PDF, 5 MB photo.jpeg, run.exe, 5 MB + 1 byte PDF | First two pass; type error; size error | LI-SR-5.8 | Pass |
| UT-115 | `pages/coaching-helpers.test.js` | portalRows, formatPrice | Pro Portal tables from subscriptions | Pending, two active (one weekly) and one cancelled subscription | 3 applications, 2 clients, monthly revenue 100; "$49.50 once" | LI-SR-5.4, LI-SR-5.5 | Pass |
| UT-116 | `workouts/tests.py` | workouts.services.replace_routines, RoutinesView | Save and reload custom routines | PUT one routine; then built-in id, no exercises, blank name, 0 sets | Same routine returned and in bootstrap; each bad one 400; saved list unchanged | LI-SR-4.7 | Pass |
| UT-117 | `pages/custom-routines.test.js` | toRoutine | Custom routine shown like a built-in one | Bench press, an unknown exercise and a row | Unknown dropped; muscles Chest, Back; 10 min; push photo; goal Strength | LI-SR-4.7 | Pass |
| UT-118 | `pages/custom-routines.test.js` | routineProblems | Routine builder validation | Valid draft; blank name with bad sets, reps, rest and weight; no exercises | No problems; 6 problems; "at least one" message | LI-SR-4.7 | Pass |
| UT-119 | `pages/custom-routines.test.js` | upsertRoutine, newRoutineId | Add and edit routines | Add custom-2, then replace custom-1 | Names A2, B; original list unchanged; id starts with custom- | LI-SR-4.7 | Pass |
| UT-120 | `pages/training-stats.test.js` | trainingSummary, startOfWeek | Dashboard training numbers | Three sessions on Nov 20, Dec 8 and Dec 15 | 3 total, 1 this week, 480 kg volume, 140 min in 30 days, 8 weekly bars | LI-SR-2.7 | Pass |
| UT-121 | `pages/training-stats.test.js` | trainingSummary (records), exerciseName | Personal records table | Bench press and pull-up sets over three sessions | Bench 55 kg to 60 kg (+5); pull-up +3 reps; empty history gives 0 | LI-SR-2.7, LI-SR-4.5 | Pass |
| UT-122 | `community/tests.py` | community.services.edit_post, delete_post | Author edits and deletes a post | Other user edits; author edits content and category; sample post edit; deletes | 403; saved with editedAt; 400 for sample post; other 403; author deletes | LI-SR-6.4 | Pass |
| UT-123 | `community/tests.py` | community.services.file_report, update_report | Report a post and a user; admin acts | Member reports post (spam) and user (fake account); admin resolves with removeContent | 201 each; member cannot list (403); admin sees 2; post hidden from feed | LI-SR-6.3, LI-SR-7.3 | Pass |
| UT-124 | `community/tests.py` | community.services.file_report | Bad reports | Reason "Bored"; self-report; user id "x"; guest report | 400, 400, 400, 403 | LI-SR-6.3 | Pass |
| UT-125 | `community/tests.py` | community.services.public_profile, MemberProfileView | Open a member profile | Guest GET /api/community/users/<id>/ after one like | Name, bio, 1 post, 1 like, recent post; no email | LI-SR-6.4 | Pass |
| UT-126 | `pages/community-moderation.test.js` | moderationMenuItems, isOwnPost, editedLabel | Post menu per viewer | Own post, another member's post, guest, sample post | Own: edit and delete; others: report user and profile, name escaped; none for sample | LI-SR-6.4 | Pass |
| UT-127 | `pages/community-moderation.test.js` | reportPayload | Report request body | Post report with spaces and 600-char details; user report | Trimmed reason, details cut to 500; user id as a number | LI-SR-6.3 | Pass |
