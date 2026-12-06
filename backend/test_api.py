import os
import requests
from dotenv import load_dotenv
from collections import Counter

load_dotenv()

url = "https://www.safetydata.go.kr"
data_name = "/V2/api/DSSP-IF-00247"

dst_counter = Counter()
step_counter = Counter()

for page in range(1, 21):  # 1000건 정도 (100건 x 10페이지)
    payloads = {
        "serviceKey": os.getenv("SAFETY_API_KEY"),
        "returnType": "json",
        "pageNo": str(page),
        "numOfRows": "100",
    }
    response = requests.get(url + data_name, params=payloads)
    data = response.json()
    body = data.get("body", [])
    if not body:
        print(f"\n[페이지 {page}에서 중단] 전체 응답:", data.get("header"))
        break
    for item in body:
        dst_counter[item.get("DST_SE_NM")] += 1
        step_counter[item.get("EMRG_STEP_NM")] += 1

print("=== DST_SE_NM (재난 구분) 종류 ===")
for k, v in dst_counter.most_common():
    print(f"{k}: {v}건")

print("\n=== EMRG_STEP_NM (긴급 단계) 종류 ===")
for k, v in step_counter.most_common():
    print(f"{k}: {v}건")