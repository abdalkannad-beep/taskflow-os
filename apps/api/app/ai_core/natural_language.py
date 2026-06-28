import re
from datetime import datetime, timedelta
from .schemas import NaturalTaskResponse

AR_PRIORITY = {'عاجل':'urgent','عاجلة':'urgent','مهم':'high','مهمة':'high','عالي':'high','متوسط':'medium','منخفض':'low'}
EN_PRIORITY = {'urgent':'urgent','important':'high','high':'high','medium':'medium','low':'low'}
CATEGORY_WORDS = {
    'study':['study','exam','homework','assignment','دراسة','اختبار','امتحان','واجب'],
    'work':['work','meeting','report','client','عمل','اجتماع','تقرير','عميل'],
    'health':['gym','walk','doctor','medicine','health','رياضة','مشي','طبيب','دواء','صحة'],
    'home':['home','clean','family','منزل','تنظيف','عائلة'],
    'finance':['pay','invoice','bank','money','دفع','فاتورة','بنك','مال'],
    'travel':['travel','flight','trip','سفر','رحلة','طيران']
}

def _detect_priority(text: str) -> str:
    lower = text.lower()
    for key, val in {**AR_PRIORITY, **EN_PRIORITY}.items():
        if key.lower() in lower:
            return val
    return 'medium'

def _detect_category(text: str) -> str:
    lower = text.lower()
    for cat, words in CATEGORY_WORDS.items():
        if any(w.lower() in lower for w in words):
            return cat
    return 'other'

def _detect_minutes(text: str) -> int:
    m = re.search(r'(\d+)\s*(min|minute|minutes|دقيقة|دقائق)', text, re.I)
    if m: return max(5, min(480, int(m.group(1))))
    h = re.search(r'(\d+)\s*(h|hour|hours|ساعة|ساعات)', text, re.I)
    if h: return max(10, min(480, int(h.group(1))*60))
    return 30

def _detect_due(text: str) -> str:
    now = datetime.now().replace(second=0, microsecond=0)
    lower = text.lower()
    if 'tomorrow' in lower or 'غدا' in lower or 'غداً' in lower:
        base = now + timedelta(days=1)
    elif 'بعد غد' in lower:
        base = now + timedelta(days=2)
    elif 'next week' in lower or 'الأسبوع القادم' in lower:
        base = now + timedelta(days=7)
    else:
        base = now
    time_match = re.search(r'(?:at|الساعة|ساعه)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|ص|م)?', lower)
    if time_match:
        hour = int(time_match.group(1)); minute = int(time_match.group(2) or 0); suffix = time_match.group(3)
        if suffix == 'pm' and hour < 12: hour += 12
        if suffix == 'am' and hour == 12: hour = 0
        if suffix == 'م' and hour < 12: hour += 12
        if suffix == 'ص' and hour == 12: hour = 0
        if 0 <= hour <= 23:
            base = base.replace(hour=hour, minute=minute)
    else:
        base = base.replace(hour=18, minute=0)
    if base < now and ('tomorrow' not in lower and 'غدا' not in lower and 'غداً' not in lower):
        base += timedelta(days=1)
    return base.isoformat(timespec='minutes')

def parse_natural_task(text: str, locale: str = 'en') -> NaturalTaskResponse:
    cleaned = text.strip()
    remove_patterns = [r'\b(add|create|remind me to|task|todo|tomorrow|today|next week|at|urgent|important|high|medium|low)\b', r'(أضف|انشئ|ذكرني|مهمة|غدا|غداً|اليوم|الأسبوع القادم|الساعة|عاجل|مهم|متوسط|منخفض)']
    title = cleaned
    for p in remove_patterns:
        title = re.sub(p, ' ', title, flags=re.I).strip()
    title = re.sub(r'(?:\b\d{1,2}(?::\d{2})?\s*(?:am|pm)?\b|\b\d{1,2}\s*(?:ص|م)\b)', ' ', title, flags=re.I)
    title = re.sub(r'\s+', ' ', title).strip(' -،,.') or cleaned
    priority = _detect_priority(cleaned)
    task = {
        'title': title[:90],
        'notes': f'Created from natural language: {cleaned}',
        'dueAt': _detect_due(cleaned),
        'estimatedMinutes': _detect_minutes(cleaned),
        'priority': priority,
        'status': 'todo',
        'category': _detect_category(cleaned),
        'tags': ['ai-created'],
        'reminderMinutesBefore': 10,
        'recurrence': 'none',
        'soundId': 'crystal'
    }
    explanation = 'تم تحويل النص إلى مهمة قابلة للإضافة.' if locale == 'ar' else 'Converted your text into a ready-to-add task.'
    return NaturalTaskResponse(task=task, confidence=0.78, explanation=explanation)
