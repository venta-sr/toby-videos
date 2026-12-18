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
- Main character: Toby (backwards red cap, orange hoodie, brown hair puffs). Always drawn by
  `pipeline/make_short.py`; never change his look.
- Voice: Kokoro `am_michael`, speed 1.12, 0.16 s gaps (handled by the pipeline).
- Watermark: `assets/toby_watermark.png`, top-left (handled by the pipeline).

## Setup in a fresh session

```
pip install -q --break-system-packages kokoro-onnx soundfile cairocffi
python3 -I pipeline/make_short.py <script.json> <out.mp4>   # downloads the voice model on first run
```

## Upload slots (IST, = US Eastern 7am-9pm)

17:30, 19:30, 21:30, 23:30, 01:30, 03:30, 05:30, 07:30 (the last four are the next calendar day).
For a 9th and 10th video use 18:30 and 22:30. Never schedule a slot that is less than
20 minutes away; if approval comes late, drop the passed slots or move videos to later free slots.
Check `notes/learnings.md` first: if it lists better slots, use those.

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
3. Write each script as JSON (format at top of `pipeline/make_short.py`): 6-10 scenes,
   25-45 seconds, first line is a shocking hook, Toby speaks first person, last line ends with
   "Follow for more" or "Follow for part two". Mix emotions and backgrounds.
4. Render each to `videos/YYYY-MM-DD/NN.mp4` (date = IST date of the run). Look at one still from
   each (ffmpeg -ss 5) before keeping it. Max 100 MB per file.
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
