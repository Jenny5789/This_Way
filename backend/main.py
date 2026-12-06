## uvicorn main:app --reload
from datetime import datetime, timedelta
from jose import jwt
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from weather import fetch_weather, calculate_weather_penalty
from database import engine, Base, get_db
import models
import schemas
from auth import hash_password, verify_password, create_access_token, get_current_user
from disaster import get_relevant_alerts
from recommendation import calculate_distance_km, calculate_safety_score, calculate_disaster_penalty, calculate_difficulty_bonus
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "ok"}


@app.post("/signup", response_model=schemas.UserResponse)
def signup(request: schemas.SignupRequest, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.username == request.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="이미 사용 중인 아이디예요.")

    new_user = models.User(
        username=request.username,
        hashed_password=hash_password(request.password),
        nickname=request.nickname,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@app.post("/login")
def login(request: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == request.username).first()
    if not user or not verify_password(request.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="아이디 또는 비밀번호가 잘못되었습니다.")

    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/me", response_model=schemas.UserResponse)
def read_current_user(username: str = Depends(get_current_user), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="사용자를 찾을 수 없습니다.")
    return user


@app.post("/courses", response_model=schemas.CourseResponse)
def create_course(request: schemas.CourseCreate, db: Session = Depends(get_db)):
    new_course = models.Course(**request.model_dump())
    db.add(new_course)
    db.commit()
    db.refresh(new_course)
    return new_course

@app.get("/courses/recommend")
def recommend_courses(
    lat: float,
    lng: float,
    radius_km: float = 10.0,
    preferred_difficulty: str | None = None,   # ← 추가 (쿼리 파라미터, 선택)
    db: Session = Depends(get_db),
):
    all_courses = db.query(models.Course).all()
    alerts = get_relevant_alerts(num_of_rows=100)

    weather_data = fetch_weather(lat, lng)
    weather_penalty = calculate_weather_penalty(weather_data)

    results = []
    for course in all_courses:
        distance = calculate_distance_km(lat, lng, course.latitude, course.longitude)
        if distance > radius_km:
            continue

        safety_score = calculate_safety_score(course.is_road_adjacent, course.is_verified)
        disaster_penalty = calculate_disaster_penalty(course.region, alerts)
        distance_score = max(0, 10 - distance)
        difficulty_bonus = calculate_difficulty_bonus(course.difficulty, preferred_difficulty)

        total_score = safety_score + disaster_penalty + distance_score + weather_penalty + difficulty_bonus

        results.append({
            "id": course.id,
            "name": course.name,
            "region": course.region,
            "difficulty": course.difficulty,
            "distance_km": round(distance, 2),
            "is_verified": course.is_verified,
            "is_road_adjacent": course.is_road_adjacent,
            "open_time": course.open_time,
            "close_time": course.close_time,
            "safety_score": safety_score,
            "disaster_penalty": disaster_penalty,
            "weather_penalty": weather_penalty,
            "difficulty_bonus": difficulty_bonus,
            "total_score": round(total_score, 1),
        })

    results.sort(key=lambda x: x["total_score"], reverse=True)
    return {
        "weather": {
            "condition": weather_data["weather"][0]["description"],
            "temp": weather_data["main"]["temp"],
            "feels_like": weather_data["main"]["feels_like"],
        },
        "courses": results,
    }


@app.get("/courses", response_model=list[schemas.CourseResponse])
def list_courses(region: str | None = None, db: Session = Depends(get_db)):
    query = db.query(models.Course)
    if region:
        query = query.filter(models.Course.region == region)
    return query.all()


@app.get("/courses/{course_id}", response_model=schemas.CourseResponse)
def get_course(course_id: int, db: Session = Depends(get_db)):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="코스를 찾을 수 없습니다.")
    return course


@app.get("/disaster-alerts")
def read_disaster_alerts(page: int = 1, size: int = 100):
    alerts = get_relevant_alerts(page_no=page, num_of_rows=size)
    return {"count": len(alerts), "alerts": alerts}

@app.post("/change-password")
def change_password(
    request: schemas.ChangePasswordRequest,
    username: str = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="사용자를 찾을 수 없습니다.")

    if not verify_password(request.current_password, user.hashed_password):
        raise HTTPException(status_code=401, detail="현재 비밀번호가 일치하지 않습니다.")

    user.hashed_password = hash_password(request.new_password)
    db.commit()
    return {"message": "비밀번호가 변경되었습니다."}