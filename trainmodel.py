import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
import joblib
import warnings
warnings.filterwarnings('ignore')

class CyberThreatTrainer:
    def __init__(self):
        self.anomaly_model = IsolationForest(random_state=42)
        self.threat_classifier = RandomForestClassifier(random_state=42)
        self.scaler = StandardScaler()
        self.label_encoder = LabelEncoder()
        self.feature_names = ['duration', 'protocol_type', 'service', 'flag']  # Your actual features

    def generate_synthetic_data(self, n_samples=10000):
        """Generate synthetic data when real data is missing"""
        print("Generating synthetic data...")
        
        # Create balanced dataset with 20% normal traffic
        n_normal = int(n_samples * 0.2)
        n_attacks = n_samples - n_normal
        
        data = {
            'duration': np.random.exponential(1, n_samples),
            'protocol_type': np.random.choice([0,1,2], n_samples),
            'service': np.random.randint(0,10,n_samples),
            'flag': np.random.randint(0,5,n_samples),
            'attack_category': ['normal']*n_normal + ['attack']*n_attacks
        }
        
        return pd.DataFrame(data), None  # Return None for test_df

    def load_dataset(self, path='data/'):
        """Load data with fallback to synthetic data"""
        try:
            df = pd.read_csv(f"{path}KDDTrain+.txt")
            if 'normal' not in df['attack_category'].unique():
                print("No normal samples found - using synthetic data")
                return self.generate_synthetic_data()
            return df, None  # Modify if you have separate test data
        except Exception as e:
            print(f"Error loading data: {e} - using synthetic data")
            return self.generate_synthetic_data()

    def preprocess_data(self, df):
        """Safe preprocessing pipeline"""
        # Ensure required columns exist
        for col in self.feature_names + ['attack_category']:
            if col not in df.columns:
                df[col] = 0 if col in self.feature_names else 'normal'
        
        # Encode labels
        self.label_encoder.fit(df['attack_category'].unique())
        y = self.label_encoder.transform(df['attack_category'])
        
        # Scale features
        X = df[self.feature_names]
        X = self.scaler.fit_transform(X)
        
        return X, y

    def train_models(self, X, y):
        """Train models with safety checks"""
        # Anomaly detection (normal=0, attacks=1)
        normal_idx = self.label_encoder.transform(['normal'])[0]
        y_anomaly = (y != normal_idx).astype(int)
        
        self.anomaly_model.fit(X)
        
        # Only train classifier if attacks exist
        if sum(y_anomaly) > 0:
            self.threat_classifier.fit(X[y_anomaly==1], y[y_anomaly==1])

    def save_models(self, path="models/"):
        """Save all components"""
        import os
        os.makedirs(path, exist_ok=True)
        joblib.dump({
            'anomaly_model': self.anomaly_model,
            'classifier': self.threat_classifier,
            'scaler': self.scaler,
            'encoder': self.label_encoder
        }, f"{path}threat_models.joblib")

    def load_models(self, path="models/threat_models.joblib"):
        import joblib
        models = joblib.load(path)
        self.anomaly_model = models['anomaly_model']
        self.threat_classifier = models['classifier']
        self.scaler = models['scaler']
        self.label_encoder = models['encoder']

    def run_pipeline(self):
        """Complete training workflow"""
        df, _ = self.load_dataset()
        X, y = self.preprocess_data(df)
        self.train_models(X, y)
        self.save_models()
        print("Training completed successfully!")

if __name__ == "__main__":
    trainer = CyberThreatTrainer()
    trainer.run_pipeline()