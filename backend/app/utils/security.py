"""
Xavfsizlik yordamchilari:
- identity_key normalizatsiyasi (bitta hisob = bitta urinish uchun)
- oddiy in-memory rate limiting
"""
import re
import time
import unicodedata
from collections import defaultdict
from threading import Lock


def normalize_name(value: str) -> str:
    """F.I.Sh. ni normalizatsiya qiladi: kichik harf, ortiqcha bo'shliqlar olib tashlanadi."""
    if not value:
        return ""
    value = unicodedata.normalize("NFKC", value).strip().lower()
    value = re.sub(r"\s+", " ", value)
    return value


def build_identity_key(full_name: str, department: str) -> str:
    """
    Unikal identifikator: full_name + department.
    Bir xil F.I.Sh. + bo'lim = bitta urinish.
    """
    return f"{normalize_name(full_name)}|{normalize_name(department)}"


class RateLimiter:
    """
    Oddiy thread-safe in-memory rate limiter.
    Ishlab chiqarishda Redis tavsiya etiladi, lekin bitta server uchun yetarli.
    """
    def __init__(self, max_attempts: int = 10, window_seconds: int = 60):
        self.max_attempts = max_attempts
        self.window_seconds = window_seconds
        self._hits: dict[str, list[float]] = defaultdict(list)
        self._lock = Lock()

    def is_allowed(self, key: str) -> bool:
        now = time.time()
        with self._lock:
            hits = self._hits[key]
            # eski yozuvlarni tozalash
            hits[:] = [t for t in hits if now - t < self.window_seconds]
            if len(hits) >= self.max_attempts:
                return False
            hits.append(now)
            return True


# Global limiterlar
start_limiter = RateLimiter(max_attempts=10, window_seconds=60)   # test boshlash
answer_limiter = RateLimiter(max_attempts=120, window_seconds=60) # javob yuborish
admin_login_limiter = RateLimiter(max_attempts=5, window_seconds=300)  # admin login