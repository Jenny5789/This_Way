from pydantic import BaseModel

class SignupRequest(BaseModel):
    username: str
    password: str
    nickname: str

class UserResponse(BaseModel):
    id: int
    username: str
    nickname: str

    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    username: str
    password: str

class CourseCreate(BaseModel):
    name: str
    region: str | None = None
    latitude: float
    longitude: float
    distance_km: float | None = None
    difficulty: str | None = None 
    is_road_adjacent: bool = False
    open_time: str | None = None
    close_time: str | None = None

class CourseResponse(BaseModel):
    id: int
    name: str
    region: str | None
    latitude: float
    longitude: float
    distance_km: float | None
    difficulty: str | None
    is_road_adjacent: bool
    open_time: str | None
    close_time: str | None
    is_verified: bool

    class Config:
        from_attributes = True

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str