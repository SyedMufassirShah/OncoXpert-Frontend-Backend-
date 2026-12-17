# import tensorflow as tf
# import os
# from django.conf import settings

# # Load the model from the specified path
# print("Current directory:", os.getcwd())
# MODEL_PATH = os.path.join(settings.BASE_DIR, 'api', 'model', 'model.h5')
# print("Model path:", os.path.abspath(MODEL_PATH))


# try:
#     model = tf.keras.models.load_model(MODEL_PATH)
#     print("File exists:", os.path.exists(MODEL_PATH))
#     print("Model loaded successfully")
# except Exception as e:
#     print(f"Error loading model: {e}")
#     model = None


import os
from django.conf import settings
from tensorflow.keras.models import load_model

# Define model paths
BREAST_MODEL_PATH = os.path.join(settings.BASE_DIR, 'api', 'models', 'breast_model.h5')
LUNG_MODEL_PATH = os.path.join(settings.BASE_DIR, 'api', 'models', 'lung_model.h5')
COLON_MODEL_PATH = os.path.join(settings.BASE_DIR, 'api', 'models', 'colon_cnn_model.h5')

# Load the models
try:
    BREAST_MODEL = load_model(BREAST_MODEL_PATH)
    print("✅ Breast cancer model loaded.")
except Exception as e:
    print(f"❌ Failed to load breast cancer model: {e}")
    BREAST_MODEL = None

try:
    LUNG_MODEL = load_model(LUNG_MODEL_PATH)
    print("✅ Lung cancer model loaded.")
except Exception as e:
    print(f"❌ Failed to load lung cancer model: {e}")
    LUNG_MODEL = None

try:
    COLON_MODEL = load_model(COLON_MODEL_PATH)
    print("✅ colon cancer model loaded.")
except Exception as e:
    print(f"❌ Failed to load colon cancer model: {e}")
    COLON_MODEL = None