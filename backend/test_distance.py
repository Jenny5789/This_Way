from recommendation import calculate_distance_km

# 서울시청 -> 부산시청 (실제 직선거리 약 325km 정도로 알려져 있음)
seoul_lat, seoul_lon = 37.5665, 126.9780
busan_lat, busan_lon = 35.1796, 129.0756

distance = calculate_distance_km(seoul_lat, seoul_lon, busan_lat, busan_lon)
print(f"서울-부산 거리: {distance:.1f} km")

# 아주 가까운 두 지점 (같은 동네 수준, 1km 이내 예상)
lat1, lon1 = 37.5665, 126.9780
lat2, lon2 = 37.5700, 126.9800

distance2 = calculate_distance_km(lat1, lon1, lat2, lon2)
print(f"근거리 테스트: {distance2:.2f} km")

from recommendation import has_active_disaster_alert

test_alerts = [
    {"RCPTN_RGN_NM": "경기도 부천시 원미구 ,경기도 부천시 소사구 ,경기도 부천시 오정구 "},
    {"RCPTN_RGN_NM": "충청남도 청양군 "},
]

print(has_active_disaster_alert("영등포구", test_alerts))   # False 예상
print(has_active_disaster_alert("부천시", test_alerts))     # True 예상
print(has_active_disaster_alert("Seoul ydp", test_alerts))  # False 예상 (영문이라 매칭 안 됨)