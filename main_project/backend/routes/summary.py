from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from utils.risk_analyzer import analyze_risk
import json
import os
import uuid
from datetime import datetime

summary_bp = Blueprint('summary', __name__)

# History file storage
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


def generate_summary(text, length='medium'):
    """
    Generate a summary that can be SHORTER or LONGER than the original text.
    Uses AI-style expansion/condensation based on user's length preference.
    """
    # Split into sentences
    sentences = []
    current_sentence = []
    
    for word in text.split():
        current_sentence.append(word)
        if word.endswith(('.', '!', '?')):
            sentence = ' '.join(current_sentence).strip()
            # Only add sentences with meaningful content
            if len(sentence) > 20 and len(sentence.split()) > 5:
                sentences.append(sentence)
            current_sentence = []
    
    # Handle last sentence
    if current_sentence:
        sentence = ' '.join(current_sentence).strip()
        if len(sentence) > 20 and len(sentence.split()) > 5:
            sentences.append(sentence)
    
    # If text is very short (less than 3 sentences), we need to EXPAND it
    if len(sentences) <= 3:
        return expand_summary(text, length, sentences)
    
    # For longer texts, use extractive summarization
    return extractive_summary(sentences, length, text)


def expand_summary(original_text, length, sentences):
    """
    Expand short text into longer summaries by elaborating on key points.
    """
    # Extract key information
    text_lower = original_text.lower()
    
    # Identify key themes
    medical_terms = []
    fatigue_terms = []
    workplace_terms = []
    symptom_terms = []
    
    medical_keywords = ['tumor', 'cancer', 'stroke', 'heart', 'brain', 'seizure', 'diagnosis', 
                       'treatment', 'medication', 'surgery', 'hospital', 'doctor', 'patient']
    fatigue_keywords = ['tired', 'fatigue', 'sleep', 'drowsy', 'exhaust', 'rest', 'insomnia']
    workplace_keywords = ['work', 'shift', 'overtime', 'job', 'employee', 'worker', 'schedule', 
                         'deadline', 'stress', 'pressure']
    symptom_keywords = ['pain', 'headache', 'nausea', 'dizzy', 'weak', 'confusion', 
                       'memory', 'vision', 'concentration']
    
    for word in text_lower.split():
        word = word.strip('.,!?;:')
        if word in medical_keywords and word not in medical_terms:
            medical_terms.append(word)
        if word in fatigue_keywords and word not in fatigue_terms:
            fatigue_terms.append(word)
        if word in workplace_keywords and word not in workplace_terms:
            workplace_terms.append(word)
        if word in symptom_keywords and word not in symptom_terms:
            symptom_terms.append(word)
    
    # Build expanded summary based on length
    expanded_parts = []
    
    if length == 'short':
        # Short: Add minimal elaboration (2-4 lines total)
        if sentences:
            expanded_parts.append(sentences[0]) # Use first sentence if available
        
        if medical_terms:
            expanded_parts.append(f"Medical conditions identified include {', '.join(medical_terms[:2])}.")
        if symptom_terms:
            expanded_parts.append(f"Reported symptoms involve {', '.join(symptom_terms[:2])}.")
        
        # If still empty, use a generic summary
        if not expanded_parts:
            expanded_parts.append("Fatigue report indicates symptoms that warrant attention.")
        
    elif length == 'medium':
        # Medium: Add moderate elaboration (5-8 lines total)
        if sentences:
            expanded_parts.append(' '.join(sentences[:2]))
            
        if medical_terms:
            expanded_parts.append(f"The medical assessment reveals conditions related to {', '.join(medical_terms[:3])}.")
        if symptom_terms:
            expanded_parts.append(f"Primary symptoms reported are {', '.join(symptom_terms[:3])}, which require immediate attention.")
        if workplace_terms:
            expanded_parts.append(f"Workplace factors such as {', '.join(workplace_terms[:2])} may be contributing to the condition.")
        expanded_parts.append("Further evaluation and monitoring is recommended to assess the full impact on health and safety.")
        
    else:  # long
        # Long: Add comprehensive elaboration (10-15 lines total)
        if sentences:
            expanded_parts.append(' '.join(sentences))
            
        if medical_terms:
            expanded_parts.append(f"Medical analysis indicates the presence of {', '.join(medical_terms[:4])}, which are significant health concerns requiring immediate professional intervention.")
        if symptom_terms:
            expanded_parts.append(f"The individual is experiencing multiple symptoms including {', '.join(symptom_terms[:4])}. These symptoms suggest a serious underlying condition that warrants comprehensive medical evaluation.")
        if workplace_terms:
            expanded_parts.append(f"Occupational factors play a critical role, with {', '.join(workplace_terms[:3])} identified as potential contributing elements. Workplace modifications and accommodations may be necessary.")
        expanded_parts.append("Immediate actions should include: comprehensive medical assessment, implementation of rest protocols, workplace hazard evaluation, and development of a personalized health management plan.")
        expanded_parts.append("Long-term recommendations involve regular health monitoring, lifestyle modifications, stress management strategies, and ongoing consultation with healthcare professionals to ensure optimal recovery and prevention of future incidents.")
    
    return ' '.join(expanded_parts)


def extractive_summary(sentences, length, original_text):
    """
    Extract most important sentences for longer original texts.
    """
    # Calculate word frequency for important terms
    word_freq = {}
    stop_words = {
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
        'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
        'it', 'its', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'we', 'they',
        'them', 'their', 'his', 'her', 'my', 'your', 'our', 'not', 'no', 'from',
        'as', 'if', 'when', 'than', 'then', 'so', 'about', 'into', 'through',
        'during', 'before', 'after', 'above', 'below', 'between', 'under', 'again',
        'further', 'once', 'here', 'there', 'all', 'each', 'few', 'more', 'most',
        'other', 'some', 'such', 'only', 'own', 'same', 'also', 'back', 'just'
    }
    
    # Count word frequencies (only important words)
    for sentence in sentences:
        for word in sentence.lower().split():
            word = word.strip('.,!?;:()[]{}"\'')
            if word not in stop_words and len(word) > 3:
                word_freq[word] = word_freq.get(word, 0) + 1
    
    # Score each sentence
    sentence_scores = []
    for i, sentence in enumerate(sentences):
        words = sentence.lower().split()
        score = 0
        keyword_count = 0
        
        for word in words:
            word = word.strip('.,!?;:()[]{}"\'')
            if word in word_freq:
                score += word_freq[word]
                keyword_count += 1
        
        # Position bonus (introductory and concluding sentences often important)
        if i == 0:
            score *= 1.3
        elif i == 1:
            score *= 1.1
        elif i == len(sentences) - 1:
            score *= 1.2
        
        # Prefer sentences with higher keyword density
        keyword_density = keyword_count / max(len(words), 1)
        final_score = score * (1 + keyword_density)
        
        sentence_scores.append((i, sentence, final_score))
    
    # Sort by score (highest first)
    sentence_scores.sort(key=lambda x: x[2], reverse=True)
    
    # Determine how many sentences to extract based on length preference
    total_sentences = len(sentences)
    
    if length == 'short':
        # Short: Extract only 25% of sentences (minimum 2, maximum 4)
        num_sentences = max(2, min(4, int(total_sentences * 0.25)))
    elif length == 'medium':
        # Medium: Extract 45% of sentences (minimum 5, maximum 8)
        num_sentences = max(5, min(8, int(total_sentences * 0.45)))
    else:  # long
        # Long: Extract 80% of sentences (minimum 8, maximum 15)
        num_sentences = max(8, min(15, int(total_sentences * 0.80)))
    
    # Ensure we don't try to extract more sentences than available
    num_sentences = min(num_sentences, total_sentences)
    
    # Select top-scoring sentences
    top_sentences = sentence_scores[:num_sentences]
    
    # Sort by original position to maintain logical flow
    top_sentences.sort(key=lambda x: x[0])
    
    # Join selected sentences
    summary = ' '.join([s[1] for s in top_sentences])
    
    return summary


def identify_causes(text):
    """Identify potential causes of fatigue from text"""
    text_lower = text.lower()
    
    cause_keywords = {
        'Sleep deprivation': ['sleep', 'insomnia', 'rest', 'awake', 'night'],
        'Long working hours': ['long hours', 'overtime', 'extended shift', 'overwork'],
        'High workload': ['workload', 'demanding', 'heavy', 'pressure', 'stress'],
        'Poor work environment': ['environment', 'lighting', 'noise', 'temperature', 'uncomfortable'],
        'Mental stress': ['stress', 'anxiety', 'mental', 'psychological', 'worried'],
        'Physical exhaustion': ['physical', 'exhaustion', 'tired', 'fatigue', 'drained'],
        'Lack of breaks': ['no break', 'continuous', 'without rest', 'non-stop'],
        'Irregular schedule': ['irregular', 'shift work', 'night shift', 'schedule', 'rotating']
    }
    
    causes = []
    for cause, keywords in cause_keywords.items():
        if any(keyword in text_lower for keyword in keywords):
            causes.append(cause)
    
    if not causes:
        causes = ['General fatigue indicators detected']
    
    return causes


def generate_precautions(text, risk_level):
    """Generate precautionary measures based on risk level"""
    all_precautions = {
        'low': [
            'Continue monitoring fatigue levels regularly',
            'Maintain current work-rest balance',
            'Ensure adequate sleep (7-9 hours per night)',
            'Stay hydrated and maintain healthy diet'
        ],
        'moderate': [
            'Implement regular break schedules (15 min every 2 hours)',
            'Review and optimize workload distribution',
            'Consider task rotation to reduce monotony',
            'Encourage reporting of fatigue symptoms',
            'Provide fatigue management training'
        ],
        'high': [
            'Immediate intervention required - reduce workload',
            'Mandatory rest periods before continuing work',
            'Conduct comprehensive fatigue risk assessment',
            'Implement emergency fatigue control measures',
            'Seek medical evaluation if symptoms persist',
            'Restructure work schedule to allow recovery time'
        ]
    }
    
    return all_precautions.get(risk_level, all_precautions['moderate'])


def is_relevant_content(text):
    """
    Check if the content is related to fatigue, medical symptoms, or workplace stress.
    """
    text_lower = text.lower()
    
    # Combined keywords from expand_summary
    relevant_keywords = [
        'tired', 'fatigue', 'sleep', 'drowsy', 'exhaust', 'rest', 'insomnia',
        'tumor', 'cancer', 'stroke', 'heart', 'brain', 'seizure', 'diagnosis', 
        'treatment', 'medication', 'surgery', 'hospital', 'doctor', 'patient',
        'work', 'shift', 'overtime', 'job', 'employee', 'worker', 'schedule', 
        'deadline', 'stress', 'pressure',
        'pain', 'headache', 'nausea', 'dizzy', 'weak', 'confusion', 
        'memory', 'vision', 'concentration'
    ]
    
    # Check if any keyword exists in the text
    found_keywords = [kw for kw in relevant_keywords if kw in text_lower]
    
    # Also check for minimum length and word count to avoid "random letters"
    words = text_lower.split()
    if len(words) < 5:
        return False
        
    # If it's just random letters, it won't have many real English words
    # This is a simple heuristic: at least 2 relevant keywords or enough common words
    return len(found_keywords) >= 1 or len(words) > 20


@summary_bp.route('/api/summary/generate', methods=['POST'])
@jwt_required()
def generate_summary_route():
    """Generate summary, causes, precautions, and risk analysis"""
    try:
        current_user = get_jwt_identity()
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        text = data.get('text', '')
        length = data.get('length', 'medium')
        file_id = data.get('file_id', '')
        
        if not text:
            return jsonify({'error': 'Text content is required'}), 400
        
        # Validate content relevance
        if not is_relevant_content(text):
            return jsonify({
                'error': 'Invalid content. Please provide a report or text containing details about fatigue conditions, medical symptoms, or workplace stress.'
            }), 400
        
        # Generate summary
        summary = generate_summary(text, length)
        
        # Identify causes
        causes = identify_causes(text)
        
        # Analyze risk
        risk_analysis = analyze_risk(text)
        risk_level = risk_analysis['risk_level']
        risk_score = risk_analysis['risk_score']
        
        # Generate precautions
        precautions = generate_precautions(text, risk_level)
        
        # Save to history - check if report with same file_id exists
        history = load_history()
        
        # Find existing report with same file_id for this user
        existing_report_id = None
        for report_id, report in history.items():
            if report.get('user_email') == current_user and report.get('file_id') == file_id and file_id:
                existing_report_id = report_id
                break
        
        if existing_report_id:
            # Update existing report
            history[existing_report_id].update({
                'summary': summary,
                'causes': causes,
                'precautions': precautions,
                'risk_level': risk_level,
                'risk_score': risk_score,
                'summary_length': length,  # Save the length preference
                'updated_at': datetime.now().isoformat()
            })
            report_id = existing_report_id
        else:
            # Create new report
            report_id = str(uuid.uuid4())
            history[report_id] = {
                'user_email': current_user,
                'file_id': file_id if file_id else str(uuid.uuid4()),
                'summary': summary,
                'causes': causes,
                'precautions': precautions,
                'risk_level': risk_level,
                'risk_score': risk_score,
                'summary_length': length,  # Save the length preference
                'created_at': datetime.now().isoformat(),
                'original_text': text[:500]  # Store preview only
            }
        
        save_history(history)
        
        return jsonify({
            'report_id': report_id,
            'summary': summary,
            'causes': causes,
            'precautions': precautions,
            'risk_level': risk_level,
            'risk_score': risk_score
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
