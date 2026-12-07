# UI redesign: staged plan

Direction chosen: a soft-card layout (floating sidebar, rounded cards, hatched charts, raised "3D" buttons) in HAAB's own colours.
Design mock-ups were made on a design canvas; they are not in this repository.

| Stage | What | Status |
|---|---|---|
| 1 | Foundation: tokens, raised buttons, cards, tiles, badges, tabs, inputs, modals, floating sidebar and top bar, hatched bar charts, day and night | Done |
| 2 | Dashboards: welcome card, icon circles and progress rings on tiles, "Coming up" as dated rows, at-a-glance figures | Done |
| 3 | Trainee phone: raised round scan button in the tab bar, large answer tiles and timer pill in exams | Done |
| 4 | Tables: a "more" menu (`RowMenu`) instead of five buttons in a row on Users and Enrolments; modals now render in a portal so they survive the menu closing | Done |
| 5 | Day/Night switch at the foot of the sidebar, Reports page fits phones, final sweep | Done |

Checked in a real browser (day, night, phone) across 32 staff and trainee pages with no page errors and no sideways scrolling.
Nothing here changes data, permissions or the API; it is all in `apps/web`. To undo it, use Render's Rollback on the web service.
