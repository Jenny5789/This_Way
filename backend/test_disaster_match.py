"""재난문자 지역 매칭 테스트. `python test_disaster_match.py` 로 실행 (pytest 로도 실행 가능)."""
from recommendation import has_active_disaster_alert, calculate_disaster_penalty


def alert(region: str) -> list[dict]:
    return [{"RCPTN_RGN_NM": region}]


def test_short_sido_matches_official_name():
    # 실제 문제였던 경우: 코스는 "서울 영등포구", 문자는 "서울특별시 영등포구"
    assert has_active_disaster_alert("서울 영등포구", alert("서울특별시 영등포구 "))
    assert has_active_disaster_alert("경기 부천시", alert("경기도 부천시 "))
    assert has_active_disaster_alert("부산 해운대구", alert("부산광역시 해운대구 "))


def test_different_district_does_not_match():
    assert not has_active_disaster_alert("서울 영등포구", alert("서울특별시 용산구 "))
    assert not has_active_disaster_alert("서울 중구", alert("부산광역시 중구 "))  # 같은 이름의 다른 시·도


def test_sido_wide_alert_applies_to_all_districts():
    assert has_active_disaster_alert("서울 용산구", alert("서울특별시 전체 "))
    assert has_active_disaster_alert("세종", alert("세종특별자치시  "))
    assert not has_active_disaster_alert("부산 중구", alert("서울특별시 전체 "))


def test_multiple_regions_in_one_alert():
    multi = alert("경기도 부천시 원미구 ,경기도 부천시 소사구 ,경기도 부천시 오정구 ")
    assert has_active_disaster_alert("부천시", multi)
    assert has_active_disaster_alert("경기 부천시 소사구", multi)
    assert not has_active_disaster_alert("경기 부천시 중동", multi)  # 구가 아닌 다른 하위 지역
    assert not has_active_disaster_alert("경기 수원시", multi)


def test_course_without_sido_still_matches_by_district():
    # 시·도 없이 "영등포구"만 적힌 예전 데이터
    assert has_active_disaster_alert("영등포구", alert("서울특별시 영등포구 "))
    assert not has_active_disaster_alert("영등포구", alert("서울특별시 용산구 "))
    assert not has_active_disaster_alert("영등포구", alert("충청남도 청양군 "))


def test_course_with_only_sido_does_not_match_specific_district_alert():
    assert not has_active_disaster_alert("서울", alert("서울특별시 영등포구 "))
    assert has_active_disaster_alert("서울", alert("서울특별시 전체 "))


def test_empty_inputs():
    assert not has_active_disaster_alert("", alert("서울특별시 전체 "))
    assert not has_active_disaster_alert("  ", alert("서울특별시 전체 "))
    assert not has_active_disaster_alert("서울 용산구", [])
    assert not has_active_disaster_alert("서울 용산구", [{}])
    assert not has_active_disaster_alert("Seoul ydp", alert("경기도 부천시 원미구 "))


def test_penalty_value():
    assert calculate_disaster_penalty("서울 용산구", alert("서울특별시 용산구 ")) == -4
    assert calculate_disaster_penalty("서울 용산구", alert("서울특별시 중구 ")) == 0


if __name__ == "__main__":
    tests = [(n, f) for n, f in sorted(globals().items()) if n.startswith("test_") and callable(f)]
    for name, fn in tests:
        fn()
        print(f"통과  {name}")
    print(f"{len(tests)}개 테스트 통과")
