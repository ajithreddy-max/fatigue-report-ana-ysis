def analyze_risk(text):
    """
    Analyze risk level based on keywords in the text.
    Returns risk_level (low/moderate/high) and risk_score (0-100)
    """
    
    # Define keyword categories with scores
    high_risk_keywords = {
        # Medical emergencies
        'severe', 'critical', 'danger', 'emergency', 'extreme',
        'hazardous', 'life-threatening', 'crisis', 'catastrophic', 'fatal',
        'death', 'collapse', 'unconscious', 'hospitalization', 'injury',
        
        # Serious medical conditions
        'brain tumor', 'tumor', 'cancer', 'stroke', 'heart attack',
        'seizure', 'epilepsy', 'coma', 'paralysis', 'disability',
        'chronic', 'permanent', 'irreversible', 'degenerative',
        
        # Severe symptoms
        'excruciating', 'agonizing', 'intense pain', 'unbearable',
        'vomiting', 'bleeding', 'hemorrhage', 'fracture', 'concussion',
        'memory loss', 'confusion', 'hallucination', 'delirium',
        
        # High-risk situations
        'accident', 'crash', 'fall', 'explosion', 'fire',
        'toxic', 'poison', 'contamination', 'radiation',
        'suicidal', 'depression', 'mental breakdown', 'panic attack'
    }
    
    medium_risk_keywords = {
        # Fatigue-related
        'tired', 'fatigue', 'drowsy', 'slow', 'exhausted', 'stress',
        'overwork', 'sleep deprivation', 'impaired', 'decreased',
        'reduced alertness', 'concentration problems', 'difficulty',
        'strain', 'burnout', 'insomnia', 'restless',
        
        # Moderate symptoms
        'headache', 'nausea', 'dizziness', 'weakness', 'numbness',
        'blurred vision', 'trembling', 'sweating', 'palpitations',
        'shortness of breath', 'chest pain', 'back pain',
        
        # Work-related stress
        'overtime', 'deadline', 'pressure', 'overwhelming',
        'anxiety', 'worried', 'nervous', 'frustrated',
        'irritability', 'mood swings', 'emotional'
    }
    
    low_risk_keywords = {
        'mild', 'occasional', 'minor', 'slight', 'manageable',
        'temporary', 'moderate discomfort', 'watchful', 'cautious',
        'preventive', 'monitoring', 'routine', 'check-up',
        'rest', 'relaxation', 'break', 'recovery'
    }
    
    text_lower = text.lower()
    
    # Count keyword occurrences with weighting
    high_score = 0
    for word in high_risk_keywords:
        if word in text_lower:
            # Multi-word phrases get higher scores
            word_count = len(word.split())
            high_score += 15 if word_count > 1 else 10
    
    medium_score = 0
    for word in medium_risk_keywords:
        if word in text_lower:
            word_count = len(word.split())
            medium_score += 8 if word_count > 1 else 5
    
    low_score = 0
    for word in low_risk_keywords:
        if word in text_lower:
            low_score += 2
    
    # Calculate total score
    total_score = high_score + medium_score + low_score
    
    # Check for critical medical terms (instant high risk)
    critical_terms = ['brain tumor', 'tumor', 'cancer', 'stroke', 'heart attack', 
                      'seizure', 'fatal', 'death', 'life-threatening', 'critical']
    has_critical = any(term in text_lower for term in critical_terms)
    
    # Normalize to 0-100 scale
    if has_critical:
        # If critical terms found, ensure minimum high risk
        risk_score = max(85, min(100, total_score + 30))
    elif total_score == 0:
        risk_score = 0
    else:
        # Cap at 100
        risk_score = min(100, total_score)
    
    # Determine risk level
    if risk_score <= 30:
        risk_level = 'low'
    elif risk_score <= 70:
        risk_level = 'moderate'
    else:
        risk_level = 'high'
    
    # Override: if critical terms present, always high risk
    if has_critical:
        risk_level = 'high'
    
    return {
        'risk_level': risk_level,
        'risk_score': risk_score
    }
