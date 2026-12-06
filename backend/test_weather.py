from weather import fetch_weather

# 여의도 근처 좌표로 테스트
data = fetch_weather(37.5285, 126.9335)
print(data)