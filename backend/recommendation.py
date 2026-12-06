from math import radians, sin, cos, sqrt, atan2


def calculate_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    두 지점 간의 실제 거리(km)를 계산 (하버사인 공식).
    지구가 둥글다는 걸 고려한 계산이라, 단순 좌표 차이보다 정확함.
    """
    R = 6371.0  # 지구 반지름(km)

    lat1_rad, lon1_rad = radians(lat1), radians(lon1)
    lat2_rad, lon2_rad = radians(lat2), radians(lon2)

    dlat = lat2_rad - lat1_rad
    dlon = lon2_rad - lon1_rad

    a = sin(dlat / 2) ** 2 + cos(lat1_rad) * cos(lat2_rad) * sin(dlon / 2) ** 2
    c = 2 * atan2(sqrt(a), sqrt(1 - a))

    return R * c

def calculate_safety_score(is_road_adjacent: bool, is_verified: bool) -> int:
    """
    안전도를 0~10점으로 환산.
    - 도로 인접: 위험 요소라 감점
    - 검증 여부: 신뢰할 수 있는 정보라 가점
    """
    score = 5  # 기본 점수

    if is_road_adjacent:
        score -= 2
    else:
        score += 1

    if is_verified:
        score += 3

    return max(0, min(10, score))  # 0~10 범위로 고정

def has_active_disaster_alert(course_region: str, alerts: list[dict]) -> bool:
    """
    코스가 속한 지역에 현재 관련 재난문자가 있는지 확인.
    지역명 표기가 완전히 같지 않을 수 있어서, 핵심 키워드 포함 여부로 느슨하게 비교.
    """
    if not course_region:
        return False

    for alert in alerts:
        alert_region = alert.get("RCPTN_RGN_NM", "")
        if course_region in alert_region or alert_region.strip() in course_region:
            return True
    return False


def calculate_disaster_penalty(course_region: str, alerts: list[dict]) -> int:
    """재난 경보 있으면 감점."""
    return -4 if has_active_disaster_alert(course_region, alerts) else 0

def calculate_difficulty_bonus(course_difficulty: str | None, preferred_difficulty: str | None) -> int:
    """
    사용자가 선호하는 난이도와 일치하면 가점.
    선호도를 안 정했으면(None) 보너스 없음 (중립).
    """
    if not preferred_difficulty:
        return 0
    if course_difficulty == preferred_difficulty:
        return 2
    return 0