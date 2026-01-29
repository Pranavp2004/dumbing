import cv2
import mediapipe as mp
import csv
from collections import deque
import os
from action_classification import classify_action
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import requests
from twilio.rest import Client

# ========== CONFIG ==========

INPUT_VIDEO = "CCTV_Footage_Dropping_Garbage_Bag.mp4"
OUTPUT_VIDEO = "output_with_alerts.mp4"
DETECTIONS_CSV = "detections.csv"
SNAPSHOTS_DIR = "snapshots"

DEBOUNCE_FRAMES = 3

SAVE_CLIPS = False
CLIP_PRE_SEC = 2
CLIP_POST_SEC = 2

# ===========================
# EMAIL ALERT SETTINGS
# ===========================

SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
ALERT_EMAIL = "p23343258@gmail.com"
ALERT_EMAIL_PASSWORD = "wuto xrvi dsgi xmvg"
RECIPIENT_EMAIL = "p23343258@gmail.com"

# ===========================
# TWILIO SMS SETTINGS
# ===========================

TWILIO_ACCOUNT_SID = "AC64f6cd50ee02cee39c17507fbc03dab7"
TWILIO_AUTH_TOKEN = "d969be606c5e1c589ee780b03a99c8f0"
TWILIO_PHONE = "+15177779196"    # your Twilio number
RECIPIENT_PHONE = "+916238082898"   # your number

ALERT_SMS_ENABLED = True

# -------------------------------------------------
# Function: Send Email Alert
# -------------------------------------------------
def send_email_alert(subject, body):
    try:
        msg = MIMEMultipart()
        msg["From"] = ALERT_EMAIL
        msg["To"] = RECIPIENT_EMAIL
        msg["Subject"] = subject
        msg.attach(MIMEText(body, "plain"))

        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(ALERT_EMAIL, ALERT_EMAIL_PASSWORD)
        server.sendmail(ALERT_EMAIL, RECIPIENT_EMAIL, msg.as_string())
        server.quit()

        print("[Email] Alert Sent Successfully")
    except Exception as e:
        print(f"[Email Error] {e}")

# -------------------------------------------------
# Function: Send SMS Alert via Twilio
# -------------------------------------------------
def send_twilio_sms(text):
    try:
        client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

        message = client.messages.create(
            body=text,
            from_=TWILIO_PHONE,
            to=RECIPIENT_PHONE
        )

        print("[Twilio SMS] Sent:", message.sid)

    except Exception as e:
        print(f"[Twilio SMS Error] {e}")

# ========== MAIN PROCESSING ==========

if not os.path.exists(SNAPSHOTS_DIR):
    os.makedirs(SNAPSHOTS_DIR)

cap = cv2.VideoCapture(INPUT_VIDEO)
if not cap.isOpened():
    raise RuntimeError(f"Cannot open video: {INPUT_VIDEO}")

width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
fps = cap.get(cv2.CAP_PROP_FPS) or 20.0

fourcc = cv2.VideoWriter_fourcc(*'H264')
out = cv2.VideoWriter(OUTPUT_VIDEO, fourcc, fps, (width, height))

if not out.isOpened():
    fourcc = cv2.VideoWriter_fourcc(*'avc1')
    out = cv2.VideoWriter(OUTPUT_VIDEO, fourcc, fps, (width, height))
    if not out.isOpened():
        raise RuntimeError("Could not open video writer")

mp_pose = mp.solutions.pose
mp_drawing = mp.solutions.drawing_utils
pose = mp_pose.Pose(min_detection_confidence=0.35, min_tracking_confidence=0.35)

frame_no = 0
dump_buffer = 0
alert_sent = False

pre_buffer = deque(maxlen=int(CLIP_PRE_SEC * fps))
in_event = False
clip_writer = None
post_frames_remaining = 0

with open(DETECTIONS_CSV, "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["frame", "time_seconds", "action"])

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        frame_no += 1
        frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = pose.process(frame_rgb)

        action = "Normal Action"

        if results.pose_landmarks:
            mp_drawing.draw_landmarks(frame, results.pose_landmarks, mp_pose.POSE_CONNECTIONS)
            try:
                action = classify_action(results.pose_landmarks.landmark, frame.shape[0])
            except:
                action = "Normal Action"

        if action == "Dumping Detected":
            dump_buffer += 1
        else:
            dump_buffer = 0
            alert_sent = False  # reset alert

        announced = "Dumping Detected" if dump_buffer >= DEBOUNCE_FRAMES else "Normal Action"

        color = (0, 0, 255) if announced == "Dumping Detected" else (0, 255, 0)
        cv2.putText(frame, announced, (30, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.0, color, 2)

        time_sec = frame_no / fps

        # === ALERT SECTION ===
        if announced == "Dumping Detected" and not alert_sent:

            snapshot_path = os.path.join(SNAPSHOTS_DIR, f"frame_{frame_no}.jpg")
            cv2.imwrite(snapshot_path, frame)
            print(f"[Snapshot] Saved {snapshot_path}")

            alert_msg = f"Waste dumping detected at {time_sec:.2f}s (Frame {frame_no})"

            send_email_alert("Dumping Detected!", alert_msg)

            if ALERT_SMS_ENABLED:
                send_twilio_sms(alert_msg)

            alert_sent = True

        out.write(frame)
        writer.writerow([frame_no, f"{time_sec:.3f}", announced])
        print(f"Frame {frame_no}: {announced}")

        cv2.imshow("Dumping Detection", frame)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

cap.release()
out.release()
pose.close()
cv2.destroyAllWindows()

if os.path.exists(OUTPUT_VIDEO):
    print(f"Finished: {OUTPUT_VIDEO}")
print("CSV Saved:", DETECTIONS_CSV)
print("Snapshots in:", SNAPSHOTS_DIR)
