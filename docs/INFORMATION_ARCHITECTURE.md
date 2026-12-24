# Information architecture

Recorded as decision D18.

## Header
Work, Expertise, Thinking, About, then one action, "Start a conversation". Below 1100px wide the four sections move into the menu. The menu lists everything that is live, grouped as Think, Learn, Apply and More.

"Thinking" opens `/think/`, so the Think, Learn and Apply pathways stay whole.

## Pages
| Address | Purpose |
|---|---|
| `/` | Offer, client work, expertise, ideas, author, enquiry |
| `/work/`, `/work/<slug>/` | Showcase with a filter by field; ten case studies |
| `/expertise/` | Four capabilities, each with the projects whose scope records it |
| `/think/`, `/learn/`, `/apply/` | The three pathways |
| `/research/`, `/research/digital-disconnect/`, `/research/nigerian-digital-disconnect-study/` | Savvy Research, the working theory and the proposed study |
| `/frameworks/`, `/frameworks/connected-growth/` | The frameworks |
| `/tools/digital-alignment-self-assessment/` | Educational self-assessment |
| `/perspectives/`, `/insights/` | Essays and library. Each returns 404 until something is published |
| `/about/`, `/start-here/`, `/contact/`, `/advisory/`, `/search/` | Author, orientation, channels, enquiry, search |
| `/privacy/`, `/terms/`, `/editorial-policy/` | Policies |

## Homepage order
1. Opening: offer and elevation
2. What a website stands on
3. Selected work, then the remaining projects as a list
4. Expertise
5. A client's words
6. Ideas: theory, framework, territory, with a link to Savvy Research
7. The Savvy Perspective (only when an essay is published)
8. Author
9. Start a conversation

## Rules
- Unfinished pages are never linked. All navigation passes through `lib/ds/live.ts`.
- Expertise claims come from case-study scope, never from the page: `lib/ds/capabilities.ts`.
- Every address ends with a slash. Old addresses redirect in `next.config.mjs`; old portfolio anchors are forwarded on the homepage.
