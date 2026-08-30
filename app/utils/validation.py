from typing import Dict, Any, List, Tuple

VALID_GENDERS = {"Male", "Female"}
VALID_ACADEMIC_LEVELS = {"High School", "Undergraduate", "Graduate"}
VALID_PLATFORMS = {
    "Facebook", "Instagram", "Snapchat", "Twitter", "YouTube",
    "TikTok", "LinkedIn", "LINE", "KakaoTalk", "VKontakte", "WhatsApp", "WeChat"
}
VALID_PURPOSES = {"Networking", "Education", "Entertainment", "News"}
VALID_STRESS_LEVELS = {"Low", "Medium", "High", "Very High"}

def validate_student_record(data: Dict[str, Any]) -> List[str]:
    """
    Validates a raw dictionary representing student habits against domain bounds.
    Returns a list of error strings if invalid, or an empty list if valid.
    """
    errors = []
    
    # Numeric bounds
    age = data.get("Age") or data.get("age")
    if age is None or not (10 <= age <= 100):
        errors.append("Age must be an integer between 10 and 100.")
        
    usage = data.get("Avg_Daily_Usage_Hours") or data.get("avg_daily_usage_hours")
    if usage is None or not (0.0 <= usage <= 24.0):
        errors.append("Avg_Daily_Usage_Hours must be between 0.0 and 24.0.")
        
    unlocks = data.get("Daily_Unlocks") or data.get("daily_unlocks")
    if unlocks is None or unlocks < 0:
        errors.append("Daily_Unlocks must be non-negative.")
        
    study = data.get("Study_Hours") or data.get("study_hours")
    if study is None or not (0.0 <= study <= 24.0):
        errors.append("Study_Hours must be between 0.0 and 24.0.")
        
    physical = data.get("Physical_Activity_Hours") or data.get("physical_activity_hours")
    if physical is None or not (0.0 <= physical <= 24.0):
        errors.append("Physical_Activity_Hours must be between 0.0 and 24.0.")
        
    sleep = data.get("Sleep_Hours_Per_Night") or data.get("sleep_hours_per_night")
    if sleep is None or not (0.0 <= sleep <= 24.0):
        errors.append("Sleep_Hours_Per_Night must be between 0.0 and 24.0.")
        
    # Categorical bounds
    gender = data.get("Gender") or data.get("gender")
    if gender not in VALID_GENDERS:
        errors.append(f"Gender must be one of: {sorted(list(VALID_GENDERS))}")
        
    academic = data.get("Academic_Level") or data.get("academic_level")
    if academic not in VALID_ACADEMIC_LEVELS:
        errors.append(f"Academic_Level must be one of: {sorted(list(VALID_ACADEMIC_LEVELS))}")
        
    platform = data.get("Most_Used_Platform") or data.get("most_used_platform")
    if platform not in VALID_PLATFORMS:
        errors.append(f"Most_Used_Platform must be one of: {sorted(list(VALID_PLATFORMS))}")
        
    purpose = data.get("Purpose_Of_Use") or data.get("purpose_of_use")
    if purpose not in VALID_PURPOSES:
        errors.append(f"Purpose_Of_Use must be one of: {sorted(list(VALID_PURPOSES))}")
        
    stress = data.get("Stress_Level") or data.get("stress_level")
    if stress not in VALID_STRESS_LEVELS:
        errors.append(f"Stress_Level must be one of: {sorted(list(VALID_STRESS_LEVELS))}")
        
    return errors
