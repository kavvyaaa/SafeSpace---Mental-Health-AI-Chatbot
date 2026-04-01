from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
from datetime import datetime, timezone
import os
import smtplib
import secrets
from email.mime.text import MIMEText
import requests

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# PostgreSQL connection
app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL")  # from .env
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db = SQLAlchemy(app)

# ------------------- MODELS -------------------

class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.now(timezone.utc))


class Chat(db.Model):
    __tablename__ = "chats"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    sender = db.Column(db.String(20), nullable=False)  # 'user' or 'bot'
    message = db.Column(db.Text, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.now(timezone.utc))

    user = db.relationship("User", backref=db.backref("chats", lazy=True))


class MagicToken(db.Model):
    __tablename__ = "magic_tokens"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(100), nullable=False, index=True)
    token = db.Column(db.String(128), unique=True, nullable=False, index=True)
    purpose = db.Column(db.String(20), nullable=False)  # 'login' | 'reset'
    expires_at = db.Column(db.DateTime, nullable=False)
    used = db.Column(db.Boolean, default=False)

# ------------------- ROUTES -------------------

@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already exists"}), 400

    new_user = User(email=email, password=password)
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message": "Signup successful"})


@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")

    user = User.query.filter_by(email=email, password=password).first()
    if user:
        return jsonify({"message": "Login successful"})
    else:
        return jsonify({"error": "Invalid credentials"}), 401


@app.route('/reset_password', methods=['POST'])
def reset_password():
    data = request.get_json()
    email = data.get("email")
    new_password = data.get("new_password")

    if not email or not new_password:
        return jsonify({"error": "Email and new_password are required"}), 400

    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    user.password = new_password
    db.session.commit()

    return jsonify({"message": "Password updated successfully"})


# ------------------- MAGIC LINK / RESET VIA EMAIL -------------------

def _send_email(subject: str, to_email: str, html_body: str) -> bool:
    smtp_host = os.getenv('SMTP_HOST')
    smtp_port = int(os.getenv('SMTP_PORT', '587'))
    smtp_user = os.getenv('SMTP_USER')
    smtp_pass = os.getenv('SMTP_PASS')
    from_email = os.getenv('FROM_EMAIL', smtp_user)

    if not smtp_host or not smtp_user or not smtp_pass:
        # Graceful fallback for local dev: no SMTP, just indicate failure to caller
        return False

    msg = MIMEText(html_body, 'html')
    msg['Subject'] = subject
    msg['From'] = from_email
    msg['To'] = to_email

    with smtplib.SMTP(smtp_host, smtp_port) as server:
        server.starttls()
        server.login(smtp_user, smtp_pass)
        server.sendmail(from_email, [to_email], msg.as_string())
    return True


def _create_token(email: str, purpose: str, ttl_minutes: int = 30) -> MagicToken:
    token = secrets.token_urlsafe(32)
    expiry = datetime.now(timezone.utc) + timedelta(minutes=ttl_minutes)
    mt = MagicToken(email=email, token=token, purpose=purpose, expires_at=expiry)
    db.session.add(mt)
    db.session.commit()
    return mt


from datetime import timedelta  # placed after function defs used above


@app.route('/auth/request_link', methods=['POST'])
def request_magic_and_reset_links():
    data = request.get_json()
    email = data.get('email')
    if not email:
        return jsonify({"error": "Email is required"}), 400

    # Ensure user exists (auto-provision for first-time)
    user = User.query.filter_by(email=email).first()
    if not user:
        user = User(email=email, password="")
        db.session.add(user)
        db.session.commit()

    login_token = _create_token(email, 'login', ttl_minutes=30)
    reset_token = _create_token(email, 'reset', ttl_minutes=30)

    frontend_origin = os.getenv('FRONTEND_ORIGIN', 'http://localhost:3000')
    login_link = f"{frontend_origin}/magic?token={login_token.token}"
    reset_link = f"{frontend_origin}/reset?token={reset_token.token}"

    html = f"""
        <p>Hello,</p>
        <p>Use the following links for your SafeSpace account:</p>
        <p><strong>One-click Login:</strong> <a href='{login_link}'>Sign in to SafeSpace</a> (valid 30 minutes)</p>
        <p><strong>Reset Password:</strong> <a href='{reset_link}'>Set a new password</a> (valid 30 minutes)</p>
        <p>If you did not request this, you can safely ignore this email.</p>
    """

    try:
        sent = _send_email('SafeSpace sign-in and reset links', email, html)
        if sent:
            return jsonify({"message": "Email sent"})
        # No SMTP configured: print links and return for local usage
        print('⚠️ SMTP not configured. Use these links locally:')
        print('Login:', login_link)
        print('Reset:', reset_link)
        return jsonify({
            "message": "SMTP not configured; returning links for local use",
            "login_link": login_link,
            "reset_link": reset_link
        })
    except Exception as e:
        print('❌ Email send error:', e)
        return jsonify({"error": "Failed to send email"}), 500


@app.route('/auth/magic_login', methods=['GET'])
def magic_login():
    token = request.args.get('token')
    if not token:
        return jsonify({"error": "Token is required"}), 400

    mt = MagicToken.query.filter_by(token=token, purpose='login').first()
    if not mt or mt.used or mt.expires_at < datetime.now(timezone.utc):
        return jsonify({"error": "Invalid or expired token"}), 400

    mt.used = True
    db.session.commit()
    return jsonify({"message": "Logged in", "email": mt.email})


@app.route('/auth/reset_with_token', methods=['POST'])
def reset_with_token():
    data = request.get_json()
    token = data.get('token')
    new_password = data.get('new_password')
    if not token or not new_password:
        return jsonify({"error": "token and new_password are required"}), 400

    mt = MagicToken.query.filter_by(token=token, purpose='reset').first()
    if not mt or mt.used or mt.expires_at < datetime.now(timezone.utc):
        return jsonify({"error": "Invalid or expired token"}), 400

    user = User.query.filter_by(email=mt.email).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    user.password = new_password
    mt.used = True
    db.session.commit()
    return jsonify({"message": "Password updated"})

@app.route('/get_chats', methods=['POST'])
def get_chats():
    data = request.get_json()
    email = data.get("email")

    user = User.query.filter_by(email=email).first()
    if not user:
        # Auto-provision user on first request from frontend-authenticated session
        user = User(email=email, password="")
        db.session.add(user)
        db.session.commit()

    chats = Chat.query.filter_by(user_id=user.id).all()
    response = [
        {
            "sender": c.sender,
            "message": c.message,
            "timestamp": c.timestamp
        } for c in chats
    ]

    return jsonify({"chats": response})


@app.route('/chat', methods=['POST'])
def chat():
    data = request.get_json()
    message = data.get("message", "")
    email = data.get("email", "")

    user = User.query.filter_by(email=email).first()
    if not user:
        # Auto-provision user if they don't exist yet (frontend uses Firebase auth)
        user = User(email=email, password="")
        db.session.add(user)
        db.session.commit()

    # Save user message
    user_msg = Chat(user_id=user.id, sender="user", message=message)
    db.session.add(user_msg)
    db.session.commit()

    try:
        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {os.getenv('OPENROUTER_API_KEY')}",
                "Content-Type": "application/json"
            },
            json={
                "model": "gryphe/mythomax-l2-13b",  # You can change this
                "messages": [
                   {
    "role": "system",
    "content": (
        "You are SafeBot, a supportive friend who listens carefully. "
        "Speak in a warm, conversational, and human tone. "
        "Use short, empathetic sentences, and avoid sounding robotic. "
        "Show understanding, ask gentle questions, and encourage self-care."
    )
},

                    {
                        "role": "user",
                        "content": message
                    }
                ]
            }
        )

        data = response.json()
        print("✅ OpenRouter response:", data)

        if 'choices' in data:
            reply = data['choices'][0]['message']['content']

            # Save bot reply
            bot_msg = Chat(user_id=user.id, sender="bot", message=reply)
            db.session.add(bot_msg)
            db.session.commit()

            return jsonify({"reply": reply, "timestamp": bot_msg.timestamp.isoformat()})
        else:
            print("❌ API Error:", data)
            return jsonify({"error": data.get("error", {}).get("message", "Unknown error")}), 500

    except Exception as e:
        print("❌ Chat error:", e)
        return jsonify({"error": "Something went wrong. Please try again later."}), 500


# ------------------- MAIN -------------------
if __name__ == '__main__':
    with app.app_context():
        db.create_all()  # Create tables if not exists
    app.run(debug=True)
