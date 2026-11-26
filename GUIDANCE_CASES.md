# Scholar guidance catalog

This catalog defines the messages and next steps shown when a scholar's experience, goals, available time, and remaining course options do not line up. The implementation is in `src/guidance.mjs`; the student-facing component is `src/components/RecommendationGuidance.jsx`.

## Principles

- Explain the specific constraint rather than saying preferences need more room.
- Keep a learner's goal valid while suggesting a manageable starting point.
- Do not equate college year, confidence, or a project in another domain with advanced readiness.
- Never tell scholars to select a higher experience level to unlock courses. Reviewing experience is for correcting an inaccurate answer.
- Give course names, total hours, and estimates at the actual weekly pace.
- Increasing the finish window does not resolve missing foundations. Extra preparation is separate from course hours.
- Suggest higher weekly hours only from the supported 3/5/8/12-hour options, only when sufficient to meet the chosen window, and as an optional commitment.
- A short advanced course is not a substitute for an accessible beginner course.
- Never invent a beginner course, final project, prerequisite, or assessment count.
- Keep source-document references and internal metadata out of scholar-facing messages.

## Scenarios and responses

| Situation | Message / guidance | Available next step |
| --- | --- | --- |
| At least one appropriate course fits, with no conflicting answers | Normal recommendations; no unnecessary warning | View or save a course |
| An appropriate course exists, but all suitable courses exceed the finish window | **Keep your starting level. Give yourself more time.** Name the shortest suitable remaining course, hours, estimated weeks, and the extra weeks needed | View the course; extend the window; optionally consider realistic weekly hours; review time preferences |
| A shorter higher-level course fits the deadline while suitable-level courses do not | Explain that a shorter advanced course is not a shortcut around foundations | Keep the suitable starting level and change the timeline or explore another field |
| No beginner course is available in the chosen field | **Build your foundations before moving ahead.** Explain where the track starts and list subject-specific concepts to practise with a mentor | View a future option; review experience if inaccurate; explore another field |
| Every remaining course needs more preparation and the least demanding future option also exceeds the time window | **Build your foundations, then allow more time.** State both constraints and separate preparation time from course study time | View a future option; review experience; review time; explore another field |
| Beginner courses are marked complete, but the scholar reports being new to the subject | Acknowledge completed learning and recommend revisiting concepts or checking confidence with a mentor | Review experience or completed-course selections without asking the scholar to unmark genuinely completed courses |
| Foundation/intermediate courses are completed and only advanced options remain, but reported readiness is intermediate | Acknowledge progress and recommend independent intermediate practice before advanced work | View a future advanced option; discuss progression with a mentor |
| A scholar is ready for a higher level, but only a lower-level refresher fits the deadline | **A refresher fits now. Allow more time to progress.** Explain that the lower level reflects the deadline, not a loss of experience | View an option at their next level; extend the finish window; review time |
| A portfolio goal is selected, but suitable final-project courses exceed the deadline | **Build towards a project at a manageable pace.** Separate an accessible start-now option from a suitable course with a final project | View either course; allow a longer finish window |
| New learner wants a portfolio or internship/job preparation | **Keep the goal. Start with the foundations.** Explain foundation study, a small practice task, then progression to a larger project | View a suitable starting course |
| A same-domain project is completed, but the subject is still reported as new | **Start where you feel confident today.** Revisit foundations and try explaining/repeating prior project work independently | View a foundation option; review experience if an answer was inaccurate |
| New learner has a project in another domain and an ambitious goal | Keep the career/portfolio goal, while explaining that the other-domain project does not replace subject foundations | Start with an appropriate course in the new field |
| Confident foundations, but no Coursera project in this domain | **Put your knowledge into practice before moving up.** Suggest a manageable applied course and an independent practical milestone | View a course; review experience if inaccurate; discuss equivalent non-Coursera project work with a mentor |
| Confident foundations and a project in a different domain | Explain the need for subject-specific practical experience rather than disregarding the previous project | Start manageable applied work in the chosen domain |
| A project in another domain with beginner-level readiness and an exploratory goal | **A new field can have a new starting point.** Beginner courses can be appropriate in any college year | View the suggested starting course |
| Every course in the field is marked complete | **You've completed the courses in this field.** Treat this as progress, not a mismatch | Explore a new field; ask about opportunities beyond the catalog; correct mistaken completed selections |
| No courses exist for the selected field | Explain availability, without claiming the scholar has completed the track | Explore another field |
| Flexible completion window | Do not issue a deadline warning; still communicate preparation, experience, or project-goal guidance when relevant | Retain the learner's selected weekly pace |

## Message priority when several conditions apply

1. Unavailable track or completed track.
2. No course fits both readiness and time: separate a time-only constraint from missing preparation, or both.
3. Suitable courses fit, but progression-level courses need more time.
4. Suitable courses fit, but portfolio final-project options need more time.
5. Contextual support for same-domain project/low confidence, a new learner's ambitious goal, confident theory without relevant projects, or a new domain.
6. Normal results without an extra warning.

A higher-priority message still includes applicable secondary cautions. The result table shows all preparation/time cautions, with a separate warning next to the estimated duration. A message never changes questionnaire answers on its own. A clearly labelled time-action button updates only that time preference and recalculates results immediately. Review buttons open the relevant questionnaire step with the learner's existing answers preserved.

## Representative examples

- New to web development; 3 hours/week; finish in 4 weeks: the suitable beginner option is 227 hours, approximately 76 weeks. Offer a flexible finish date or another field; do not recommend an intensive weekly commitment just to hit one month.
- New to finance; 3 hours/week; finish in 4 weeks: the 16-hour foundation course takes approximately 6 weeks. A 5-hour weekly pace takes approximately 4 weeks if realistic for the scholar. A shorter intermediate course does not bypass foundations.
- New to civil engineering; 3 hours/week; finish in 4 weeks: the track has no beginner course. Give civil foundations to practise and identify a future intermediate option (21 course hours, approximately 7 weeks), with extra preparation time explicitly separate.
- Relevant project and confident finance foundations; 5 hours/week; finish in 4 weeks: a short refresher can fit, while advanced options need longer. Explain the time trade-off and provide a next-level option.
- New to finance with a portfolio goal; 5 hours/week; finish in 4 weeks: show an accessible foundation option and a suitable final-project course requiring a longer window.

## Verification

Matching scores and readiness rules are unchanged. Tests check the scenario decisions and estimates, realistic optional pace changes, course-action targets, completed-track handling, and 11,520 guidance profiles spanning fields, knowledge, Coursera experience, project-domain match, goals, weekly hours, and completion windows. Existing ranking tests independently include both cohort mappings. Interaction checks cover opening relevant steps, preserving experience answers, changing time preferences, and recalculating results.
