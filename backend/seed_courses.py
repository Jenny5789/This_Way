"""서울 산책·러닝 코스 시드 데이터.

사용법 (backend 폴더에서):
    python seed_courses.py

- 이미 같은 이름의 코스가 있으면 건너뛰므로 여러 번 실행해도 안전하다.
- 좌표·거리는 지도로 대략 잡은 값이다. 정확한 값은 현장 확인 후 수정할 것.
- is_verified 는 우리가 직접 검증하기 전까지 기본 False 다.
  현장 확인이 끝난 코스만 아래 VERIFIED_NAMES 에 이름을 추가하면 된다.
"""
from database import SessionLocal, engine, Base
import models

Base.metadata.create_all(bind=engine)

# 현장 확인(도로 분리, 개방시간 등)을 마친 코스 이름만 넣는다.
VERIFIED_NAMES: set[str] = set()

# (이름, 지역, 위도, 경도, 코스 길이 km, 난이도, 도로 인접, 개방, 폐장)
COURSES = [
    ("여의도 한강공원 산책로", "서울 영등포구", 37.5284, 126.9326, 5.9, "easy", False, None, None),
    ("반포 한강공원 산책로", "서울 서초구", 37.5106, 126.9963, 4.5, "easy", False, None, None),
    ("뚝섬 한강공원 산책로", "서울 광진구", 37.5311, 127.0670, 5.0, "easy", False, None, None),
    ("망원 한강공원 산책로", "서울 마포구", 37.5547, 126.8985, 4.0, "easy", False, None, None),
    ("이촌 한강공원 산책로", "서울 용산구", 37.5190, 126.9680, 3.5, "easy", False, None, None),
    ("잠실 한강공원 산책로", "서울 송파구", 37.5190, 127.0820, 4.8, "easy", False, None, None),
    ("남산 둘레길", "서울 중구", 37.5512, 126.9882, 7.0, "medium", False, None, None),
    ("남산 순환 산책로", "서울 용산구", 37.5495, 126.9910, 3.5, "medium", False, None, None),
    ("서울숲 산책로", "서울 성동구", 37.5444, 127.0374, 4.0, "easy", False, "05:00", "22:00"),
    ("경의선 숲길", "서울 마포구", 37.5590, 126.9230, 6.3, "easy", False, None, None),
    ("청계천 산책로", "서울 종로구", 37.5696, 126.9784, 5.8, "easy", True, None, None),
    ("올림픽공원 둘레길", "서울 송파구", 37.5209, 127.1216, 5.0, "medium", False, "05:00", "22:00"),
    ("북악산 한양도성길", "서울 종로구", 37.5967, 126.9700, 7.0, "hard", False, "09:00", "17:00"),
    ("인왕산 자락길", "서울 종로구", 37.5800, 126.9590, 2.6, "medium", False, None, None),
    ("선유도공원 산책로", "서울 영등포구", 37.5434, 126.8996, 1.5, "easy", False, "06:00", "24:00"),
    ("효창공원 둘레길", "서울 용산구", 37.5446, 126.9610, 1.5, "easy", False, None, None),
    ("보라매공원 순환 산책로", "서울 동작구", 37.4930, 126.9190, 3.0, "easy", False, None, None),
    ("월드컵공원 평화의공원 산책로", "서울 마포구", 37.5710, 126.8970, 5.0, "easy", False, None, None),
    ("양재천 산책로", "서울 서초구", 37.4710, 127.0390, 6.0, "easy", True, None, None),
    ("용산공원 순환 산책로", "서울 용산구", 37.5297, 126.9803, 6.3, "medium", False, "09:00", "18:00"),
]


def main() -> None:
    db = SessionLocal()
    added = 0
    try:
        existing = {name for (name,) in db.query(models.Course.name).all()}
        for name, region, lat, lng, km, difficulty, road, open_t, close_t in COURSES:
            if name in existing:
                continue
            db.add(
                models.Course(
                    name=name,
                    region=region,
                    latitude=lat,
                    longitude=lng,
                    distance_km=km,
                    difficulty=difficulty,
                    is_road_adjacent=road,
                    open_time=open_t,
                    close_time=close_t,
                    is_verified=name in VERIFIED_NAMES,
                )
            )
            added += 1
        db.commit()
    finally:
        db.close()
    print(f"추가 {added}개, 건너뜀 {len(COURSES) - added}개")


if __name__ == "__main__":
    main()
