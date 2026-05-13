from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import json
import os
from datetime import timedelta

auth_bp = Blueprint('auth', __name__)

# Simple JSON file-based user storage (for demo purposes)
USERS_FILE = os.path.join(os.path.dirname(__file__), '..', 'data', 'users.json')


def ensure_data_dir():
    """Ensure data directory exists"""
    os.makedirs(os.path.dirname(USERS_FILE), exist_ok=True)
    if not os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'w') as f:
            json.dump({}, f)


def load_users():
    """Load users from JSON file"""
    ensure_data_dir()
    with open(USERS_FILE, 'r') as f:
        return json.load(f)


def save_users(users):
    """Save users to JSON file"""
    ensure_data_dir()
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=2)


@auth_bp.route('/api/auth/register', methods=['POST'])
def register():
    """Register a new user"""
    try:
        print("Registration attempt received")
        data = request.get_json()
        print(f"Received data: {data}")
        
        if not data:
            print("No data provided")
            return jsonify({'error': 'No data provided'}), 400
        
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        
        print(f"Name: {name}, Email: {email}")
        
        if not all([name, email, password]):
            print("Missing required fields")
            return jsonify({'error': 'Name, email, and password are required'}), 400
        
        users = load_users()
        print(f"Loaded {len(users)} existing users")
        
        # Check if user already exists
        if email in users:
            print(f"Email {email} already registered")
            return jsonify({'error': 'Email already registered'}), 409
        
        # Hash password and save user
        hashed_password = generate_password_hash(password)
        users[email] = {
            'name': name,
            'email': email,
            'password': hashed_password
        }
        
        save_users(users)
        print(f"User {email} registered successfully")
        
        return jsonify({
            'message': 'User registered successfully',
            'user': {'name': name, 'email': email}
        }), 201
        
    except Exception as e:
        print(f"Registration error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/api/auth/login', methods=['POST'])
def login():
    """Login user and return JWT token"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        email = data.get('email')
        password = data.get('password')
        
        if not all([email, password]):
            return jsonify({'error': 'Email and password are required'}), 400
        
        users = load_users()
        
        # Check if user exists
        if email not in users:
            return jsonify({'error': 'Invalid credentials'}), 401
        
        user = users[email]
        
        # Verify password
        if not check_password_hash(user['password'], password):
            return jsonify({'error': 'Invalid credentials'}), 401
        
        # Create access token
        access_token = create_access_token(
            identity=email,
            additional_claims={'name': user['name']},
            expires_delta=timedelta(hours=1)
        )
        
        return jsonify({
            'message': 'Login successful',
            'access_token': access_token,
            'user': {'name': user['name'], 'email': email}
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/api/auth/verify', methods=['GET'])
@jwt_required()
def verify():
    """Verify JWT token"""
    try:
        current_user = get_jwt_identity()
        return jsonify({
            'valid': True,
            'email': current_user
        }), 200
    except Exception as e:
        return jsonify({'valid': False, 'error': str(e)}), 401
