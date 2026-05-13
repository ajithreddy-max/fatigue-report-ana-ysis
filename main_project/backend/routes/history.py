from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import json
import os
from datetime import datetime

history_bp = Blueprint('history', __name__)

HISTORY_FILE = os.path.join(os.path.dirname(__file__), '..', 'data', 'history.json')


def ensure_data_dir():
    """Ensure data directory exists"""
    os.makedirs(os.path.dirname(HISTORY_FILE), exist_ok=True)
    if not os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, 'w') as f:
            json.dump({}, f)


def load_history():
    """Load history from JSON file"""
    ensure_data_dir()
    with open(HISTORY_FILE, 'r') as f:
        return json.load(f)


def save_history(history):
    """Save history to JSON file"""
    ensure_data_dir()
    with open(HISTORY_FILE, 'w') as f:
        json.dump(history, f, indent=2)


@history_bp.route('/api/history', methods=['GET'])
@jwt_required()
def get_history():
    """Get all history for current user"""
    try:
        current_user = get_jwt_identity()
        history = load_history()
        
        # Filter by current user
        user_history = []
        for report_id, report in history.items():
            if report.get('user_email') == current_user:
                user_history.append({
                    'report_id': report_id,
                    'summary': report.get('summary', ''),
                    'causes': report.get('causes', []),
                    'precautions': report.get('precautions', []),
                    'risk_level': report.get('risk_level', 'moderate'),
                    'risk_score': report.get('risk_score', 0),
                    'summary_length': report.get('summary_length', 'medium'),
                    'created_at': report.get('created_at', ''),
                    'preview': report.get('original_text', '')[:200]
                })
        
        # Sort by date (newest first)
        user_history.sort(key=lambda x: x['created_at'], reverse=True)
        
        return jsonify({
            'history': user_history,
            'total': len(user_history)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@history_bp.route('/api/history/<report_id>', methods=['GET'])
@jwt_required()
def get_report(report_id):
    """Get specific report by ID"""
    try:
        current_user = get_jwt_identity()
        history = load_history()
        
        if report_id not in history:
            return jsonify({'error': 'Report not found'}), 404
        
        report = history[report_id]
        
        if report.get('user_email') != current_user:
            return jsonify({'error': 'Access denied'}), 403
        
        return jsonify({
            'report_id': report_id,
            'summary': report.get('summary', ''),
            'causes': report.get('causes', []),
            'precautions': report.get('precautions', []),
            'risk_level': report.get('risk_level', 'moderate'),
            'risk_score': report.get('risk_score', 0),
            'created_at': report.get('created_at', '')
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@history_bp.route('/api/history/<report_id>', methods=['DELETE'])
@jwt_required()
def delete_report(report_id):
    """Delete a report"""
    try:
        current_user = get_jwt_identity()
        history = load_history()
        
        if report_id not in history:
            return jsonify({'error': 'Report not found'}), 404
        
        if history[report_id].get('user_email') != current_user:
            return jsonify({'error': 'Access denied'}), 403
        
        del history[report_id]
        save_history(history)
        
        return jsonify({'message': 'Report deleted successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
