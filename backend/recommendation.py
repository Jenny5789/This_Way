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

# 재난문자는 "서울특별시 영등포구"처럼 정식 명칭이고, 코스는 "서울 영등포구"처럼 줄여 쓰므로
# 시·도 이름을 짧은 이름으로 통일해서 비교한다.
SIDO_ALIASES = {
    "서울특별시": "서울", "서울시": "서울", "서울": "서울",
    "부산광역시": "부산", "부산시": "부산", "부산": "부산",
    "대구광역시": "대구", "대구시": "대구", "대구": "대구",
    "인천광역시": "인천", "인천시": "인천", "인천": "인천",
    "광주광역시": "광주", "광주시": "광주", "광주": "광주",
    "대전광역시": "대전", "대전시": "대전", "대전": "대전",
    "울산광역시": "울산", "울산시": "울산", "울산": "울산",
    "세종특별자치시": "세종", "세종시": "세종", "세종": "세종",
    "경기도": "경기", "경기": "경기",
    "강원특별자치도": "강원", "강원도": "강원", "강원": "강원",
    "충청북도": "충북", "충북": "충북",
    "충청남도": "충남", "충남": "충남",
    "전북특별자치도": "전북", "전라북도": "전북", "전북": "전북",
    "전라남도": "전남", "전남": "전남",
    "경상북도": "경북", "경북": "경북",
    "경상남도": "경남", "경남": "경남",
    "제주특별자치도": "제주", "제주도": "제주", "제주": "제주",
}


def _parse_region(region: str) -> tuple[str | None, list[str]]:
    """'서울특별시 영등포구' -> ('서울', ['영등포구']). '전체'는 시·도 전체를 뜻하므로 하위 지역이 없는 것으로 본다."""
    tokens = region.split()
    sido = None
    if tokens and tokens[0] in SIDO_ALIASES:
        sido = SIDO_ALIASES[tokens[0]]
        tokens = tokens[1:]
    return sido, [t for t in tokens if t != "전체"]


def _region_matches(course_region: str, alert_region: str) -> bool:
    course_sido, course_rest = _parse_region(course_region)
    alert_sido, alert_rest = _parse_region(alert_region)

    # 시·도가 둘 다 있는데 다르면 다른 지역
    if course_sido and alert_sido and course_sido != alert_sido:
        return False
    # 알림이 시·도 전체 대상이면, 코스의 시·도를 알 때만 해당
    if not alert_rest:
        return bool(course_sido and alert_sido)
    # 코스가 시·도까지만 적혀 있으면 구체적인 지역의 알림과는 맞출 수 없다
    if not course_rest:
        return False
    # 하위 지역은 앞에서부터 겹치면 같은 지역 ("부천시" 코스 ↔ "부천시 원미구" 알림)
    n = min(len(course_rest), len(alert_rest))
    return course_rest[:n] == alert_rest[:n]


def has_active_disaster_alert(course_region: str, alerts: list[dict]) -> bool:
    """
    코스가 속한 지역에 현재 관련 재난문자가 있는지 확인.
    한 문자에 여러 지역이 쉼표로 묶여 오고, 시·도 표기도 달라서 지역 단위로 나눠 비교한다.
    """
    if not course_region or not course_region.strip():
        return False

    for alert in alerts:
        for alert_region in alert.get("RCPTN_RGN_NM", "").split(","):
            if alert_region.strip() and _region_matches(course_region.strip(), alert_region.strip()):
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