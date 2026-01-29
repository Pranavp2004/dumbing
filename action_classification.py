import mediapipe as mp
import math

mp_pose = mp.solutions.pose

def calculate_angle(a, b, c):
    """Calculate angle (in degrees) at point b formed by points a, b, c."""
    try:
        ba_x = a.x - b.x
        ba_y = a.y - b.y
        bc_x = c.x - b.x
        bc_y = c.y - b.y

        dot = (ba_x * bc_x + ba_y * bc_y)
        mag_ba = math.sqrt(ba_x**2 + ba_y**2)
        mag_bc = math.sqrt(bc_x**2 + bc_y**2)

        if mag_ba == 0 or mag_bc == 0:
            return 180.0

        cos_angle = dot / (mag_ba * mag_bc)
        cos_angle = max(-1.0, min(1.0, cos_angle))  # clamp
        angle = math.degrees(math.acos(cos_angle))
        return angle
    except:
        return 180.0
    

def classify_action(landmarks, frame_height):
    """
    Rule-based dumping detection:
    - Require bending (knee or waist) AND wrist near ground
    """
    try:
        # Landmarks
        left_hip = landmarks[mp_pose.PoseLandmark.LEFT_HIP.value]
        right_hip = landmarks[mp_pose.PoseLandmark.RIGHT_HIP.value]
        left_knee = landmarks[mp_pose.PoseLandmark.LEFT_KNEE.value]
        right_knee = landmarks[mp_pose.PoseLandmark.RIGHT_KNEE.value]
        left_ankle = landmarks[mp_pose.PoseLandmark.LEFT_ANKLE.value]
        right_ankle = landmarks[mp_pose.PoseLandmark.RIGHT_ANKLE.value]
        left_wrist = landmarks[mp_pose.PoseLandmark.LEFT_WRIST.value]
        right_wrist = landmarks[mp_pose.PoseLandmark.RIGHT_WRIST.value]
        left_shoulder = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER.value]
        right_shoulder = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER.value]

        # Knee bend
        left_angle = calculate_angle(left_hip, left_knee, left_ankle)
        right_angle = calculate_angle(right_hip, right_knee, right_ankle)
        knee_bending = (left_angle < 165) or (right_angle < 165)  # looser threshold

        # Waist bend (hips significantly below shoulders)
        avg_shoulder_y = (left_shoulder.y + right_shoulder.y) / 2 * frame_height
        avg_hip_y = (left_hip.y + right_hip.y) / 2 * frame_height
        waist_bending = (avg_hip_y > avg_shoulder_y + frame_height * 0.05)  # smaller gap

        # Wrist near ground
        lw_y = int(left_wrist.y * frame_height)
        rw_y = int(right_wrist.y * frame_height)
        wrist_near_ground = (lw_y > frame_height * 0.65) or (rw_y > frame_height * 0.65)

        # Final condition: must bend AND wrist low
        if (knee_bending or waist_bending) and wrist_near_ground:
            return "Dumping Detected"
        else:
            return "Normal Action"

    except Exception:
        return "Normal Action"


