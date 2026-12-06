import os
import requests
from dotenv import load_dotenv
from datetime import datetime, timedelta

load_dotenv()

BASE_URL = "https://www.safetydata.go.kr"
ENDPOINT = "/V2/api/DSSP-IF-00247"

# 산책/러닝 안전에 직접 영향을 주는 재난 구분만 선별
RELEVANT_DISASTER_TYPES = {
    "호우", "강풍", "대설", "한파", "폭염", "태풍", "풍랑",
    "산사태", "홍수", "붕괴",
    "교통통제", "교통사고",
    "화재", "산불", "지진",
}


def fetch_disaster_alerts(page_no: int = 1, num_of_rows: int = 100, days_back: int = 7) -> list[dict]:
    """재난안전문자 API를 호출해서 원본 데이터를 그대로 가져옴.
    days_back: 오늘로부터 며칠 전까지의 데이터를 조회할지 (기본 7일)
    """
    start_date = (datetime.now() - timedelta(days=days_back)).strftime("%Y%m%d")

    params = {
        "serviceKey": os.getenv("SAFETY_API_KEY"),
        "returnType": "json",
        "pageNo": str(page_no),
        "numOfRows": str(num_of_rows),
        "crtDt": start_date,
    }
    response = requests.get(BASE_URL + ENDPOINT, params=params)
    response.raise_for_status()
    data = response.json()
    return data.get("body", [])


def get_relevant_alerts(page_no: int = 1, num_of_rows: int = 100) -> list[dict]:
    """산책/러닝 안전과 관련 있는 유형만 걸러서 반환."""
    raw_alerts = fetch_disaster_alerts(page_no, num_of_rows)
    return [
        alert for alert in raw_alerts
        if alert.get("DST_SE_NM") in RELEVANT_DISASTER_TYPES
    ]