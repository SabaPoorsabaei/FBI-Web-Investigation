# طرح پیشنهادی Google Sheets

این ساختار پیشنهادی مطابق دامنه‌ی پروژه است؛ در نسخه‌ی فعلی همه‌ی این جدول‌ها و عملیات CRUD به‌صورت کامل پیاده‌سازی نشده‌اند.

| Sheet | ستون‌ها |
|---|---|
| students | student_id, full_name, access_code_hash, active, created_at, updated_at |
| competitions | competition_id, title, duration_seconds, status, started_at, paused_at, accumulated_pause_seconds, deadline_at, created_at, archived_at |
| questions | question_id, competition_id, section, type, prompt, options_json, answer_key, explanation, rubric_json, difficulty, points, enabled |
| answers | answer_id, competition_id, student_id, question_id, answer_json, updated_at, version |
| submissions | submission_id, competition_id, student_id, submitted_at, status, mcq_score, practical_score, raw_score, normalized_score |
| practical_reviews | review_id, submission_id, question_id, reviewer_id, score, feedback, reviewed_at, version |
| sessions | session_id, token_hash, role, subject_id, created_at, expires_at, revoked_at, last_seen_at |
| audit_logs | audit_id, actor_id, action, target_type, target_id, before_json, after_json, created_at |
| settings | setting_key, setting_value_json, updated_at |

## اصول پیاده‌سازی
- شناسه‌های پایدار UUID باشند؛ شماره‌ی ردیف Sheet شناسه نیست.
- کد ورود دانش‌آموز و رمز استاد به‌صورت متن ساده ذخیره نشوند؛ از هش مناسب همراه salt استفاده شود.
- answer_key و explanation هرگز در پاسخ API دانش‌آموز برنگردند.
- هر درخواست حساس باید نشست معتبر و نقش مجاز را سمت سرور بررسی کند.
- تغییر نمره‌ی عملی باید در audit_logs ثبت شود.
- برای نوشتن هم‌زمان از `LockService` استفاده شود.
