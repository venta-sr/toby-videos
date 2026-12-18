# Toby Tales automation runbook

This file is read by Claude's scheduled tasks. It describes the daily Shorts run, the
Instagram slot posts and the weekly report. Talk to the owner in Roman Hindi only (Hinglish in
Latin script, never Devanagari), in simple normal language.

## Fixed facts

- Channel: Toby Tales. YouTube via Windsor.ai connector `youtube`, account `222471`.
  Instagram via Windsor.ai connector `instagram`, account `17841455624418103` (itstobytales).
- Videos live in this public repo; Windsor fetches them from
  `https://raw.githubusercontent.com/venta-sr/toby-videos/main/<path>`.
- Audience: USA. Everything in English, set in the US. Never mention India.
- Main character: Toby (backwards red cap, orange hoodie, brown hair puffs), plus the recurring
  cast (Chad, Mia, Mom, Mr. Grumble...). Every video is made ONLY with the 2D card engine in
  `engine/` (follow `engine/README.md` step by step). Never draw Toby any other way, never 3D.
- Voice: Kokoro `am_michael`, speed 1.12, 0.16 s gaps, tags change speed/volume only.
- Watermark: `assets/toby_watermark.png`, top-left, as in `engine/README.md` step 10.

## Setup in a fresh session

Follow "One-time setup" in `engine/README.md`.

## Upload slots (IST) - 5 videos a day on Instagram

Owner's rule (2026-12-18): 5 Instagram Reels every day, each at its own US-friendly time, posted by
one-shot scheduled tasks (Instagram's API cannot schedule). YouTube is uploaded manually by the owner.

17:30 (7am ET), 21:30 (11am ET), 01:30 (3pm ET), 04:30 (6pm ET), 07:30 (9pm ET).
The last three are the next calendar day. Never schedule a slot less than 20 minutes away; if a
slot has passed, use the next free one. If more than 5 videos are ready, the extra ones go into the
next day's free slots.

## Daily run (about 13:36 IST)

1. Research
   - WebSearch what is trending in the US today that a teen/young audience talks about
     (school life, holidays, viral challenges, games, food, pets, sports moments, weather events).
   - Read channel performance with Windsor `get_data`:
     YouTube fields `video_title, views, engaged_views, average_view_percentage, likes, comments, published_at`
     (date_preset `last_14dT`); Instagram fields `media_id, media_caption, media_views, media_reach, media_like_count, timestamp`.
   - Read `notes/learnings.md` and `notes/topics.csv` (never repeat a topic in topics.csv).
2. Pick 8 to 10 topics (never fewer than 8). Every one must pass all three: tied to something
   trending or a proven high-view theme from the channel, relatable to US teens, and a funny or
   dramatic twist Toby can tell first-person. Drop weak ones; do not pad.
3. For each topic follow `engine/README.md` steps 1-10: tagged.txt script (45-60 s, hook first,
   twist, ending "Follow for more of my crazy life."), voice, timing, shots in main.js, still check,
   render, music/SFX, captions, final MP4 with watermark. Save the episode files in
   `engine/episodes/<date>-<slug>/`.
4. Copy each final MP4 to `videos/YYYY-MM-DD/NN.mp4` (date = IST date of the run). Look at about
   10 stills from each before keeping it. Max 100 MB per file.
5. Write `videos/YYYY-MM-DD/plan.json`: for each video: file, slot (ISO with +05:30), YouTube title
   (ONE best title, under 70 chars, ends with #shorts), YouTube description (sections: hook line,
   story summary, "Original content" disclaimer, copyright notice, keywords, 3-5 hashtags),
   tags list, Instagram caption, TikTok caption, status "pending".
6. Append the topics to `notes/topics.csv`. Commit and push (`git -c push.negotiate=true push`).
7. Comments: read YouTube comments (`comment_id, comment_text, comment_video_id, comment_published_at`,
   last 3 days) and Instagram comments on recent posts. Draft short friendly replies in Toby's voice
   for real comments; list spam/hate to hide. Do not post anything yet.
8. Ask the owner, with SendUserMessage AND a push notification:
   a numbered list (title + IST slot) of the day's videos, the reply drafts and spam to hide, then
   "Sab approve? 'haan' bolo, ya batao kaunsi hatani hai." Then wait for the reply in this session.
9. Only after the owner's yes in chat, for exactly what he approved:
   - YouTube: `youtube_upload_video` per video, privacy_status `private`, `publish_at` = its slot,
     made_for_kids false, category_id "1", title/description/tags from plan.json.
   - Instagram (cannot be scheduled through the API): create one one-shot scheduled task per video
     with `run_once_at` = its slot, prompt from the template below.
   - Post the approved comment replies and hides.
   - Set status "approved" in plan.json, push, and send a short confirmation.
   If the owner says no to a video, mark it "rejected" and do nothing with it.

### Instagram slot task prompt template

"The owner of Toby Tales approved this exact Instagram Reel on <date> in chat. Post it now with the
Windsor.ai connector: instagram_create_video_post, account 17841455624418103, video_url <url>,
caption <caption>, is_ai_generated true. Post it once only; if it fails, retry once, then send the
owner a short Roman Hindi message saying which video failed. Do nothing else."

## Weekly report (Monday)

Pull 7-day YouTube and Instagram numbers, find best/worst videos, which topics, hooks and slots
worked, and update `notes/learnings.md` (keep it short, newest first). Send the owner a short
Roman Hindi report: views, subscribers gained, top 3 and bottom 3 videos, and what changes next week.
