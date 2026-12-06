import os
import requests
from dotenv import load_dotenv

load_dotenv()

BASE_URL = "https://api.openweathermap.org/data/2.5/weather"


def fetch_weather(lat: float, lon: float) -> dict:
    api_key = os.getenv("WEATHER_API_KEY")

    """
    특정 좌표의 현재 날씨 정보를 가져옴.
    """
    params = {
        "lat": lat,
        "lon": lon,
        "units": "metric",   # 섭씨 단위로 받기
        "lang": "kr",
        "appid": os.getenv("WEATHER_API_KEY"),
    }
    response = requests.get(BASE_URL, params=params)
    response.raise_for_status()
    return response.json()

def calculate_weather_penalty(weather_data: dict) -> int:
    """
    날씨 조건에 따라 감점.
    폭염, 비, 강풍 등 산책/러닝에 불리한 조건일수록 감점 폭이 커짐.
    """
    penalty = 0

    condition = weather_data["weather"][0]["main"]
    feels_like = weather_data["main"]["feels_like"]
    wind_speed = weather_data["wind"]["speed"]

    # 강수 관련 (비/눈)
    if condition in ("Rain", "Thunderstorm", "Snow", "Drizzle"):
        penalty -= 4

    # 체감온도 기준 폭염/한파
    if feels_like >= 33:
        penalty -= 3
    elif feels_like >= 30:
        penalty -= 1
    elif feels_like <= -10:
        penalty -= 3

    # 강풍 (초속 10m 이상이면 체감상 꽤 강한 바람)
    if wind_speed >= 10:
        penalty -= 2

    return penalty