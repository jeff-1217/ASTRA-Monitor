import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Server
    HOST = os.getenv('HOST', '0.0.0.0')
    PORT = int(os.getenv('PORT', 5000))
    DEBUG = os.getenv('DEBUG', 'True') == 'True'
    
    # Alerting
    EMAIL_RECIPIENT = os.getenv('EMAIL_RECIPIENT', 'alerts@yourdomain.com')
    SMS_RECIPIENT = os.getenv('SMS_RECIPIENT', '+15551234567')
    
    # Email
    EMAIL_SERVER = os.getenv('EMAIL_SERVER', 'smtp.gmail.com')
    EMAIL_PORT = int(os.getenv('EMAIL_PORT', 587))
    EMAIL_USER = os.getenv('EMAIL_USER')
    EMAIL_PASSWORD = os.getenv('EMAIL_PASSWORD')
    
    # SMS (Twilio)
    TWILIO_SID = os.getenv('TWILIO_SID')
    TWILIO_TOKEN = os.getenv('TWILIO_TOKEN')
    TWILIO_NUMBER = os.getenv('TWILIO_NUMBER')
    
    # Database
    DATABASE_PATH = os.getenv('DATABASE_PATH', 'threats.db')
    
    # AI Models
    MODEL_DIR = os.getenv('MODEL_DIR', 'models/')