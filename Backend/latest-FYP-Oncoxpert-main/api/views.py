from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
import os
from django.conf import settings
from tensorflow.keras.models import load_model
from PIL import Image
import numpy as np

# Loading ML Models using Absolute Path

# Loading Breast model only once globally
breast_model_path = os.path.join(settings.BASE_DIR, 'api', 'models', 'breast_model.h5')            
breast_model = load_model(breast_model_path)

# Loading Lung model only once globally
lung_model_path = os.path.join(settings.BASE_DIR, 'api', 'models', 'lung_model.h5')
lung_model = load_model(lung_model_path)

class PredictBreastCancerView(APIView):
    # def get(self, request):
    #     # Render the form when user first visits
    #     return render(request, 'breast_upload_template.html')

    def post(self, request):
        file = request.FILES.get('image')

        if not file:
            return Response({'error': 'No file uploaded'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # --- Updated Model Prediction Logic ---

            # Open and convert to RGB (if not already)
            img = Image.open(file).convert('RGB')

            # Resize image to 50x50 as per model requirement
            img = img.resize((50, 50))

            # Convert to numpy array
            img_array = np.array(img)

            # Normalize pixel values
            img_array = img_array / 255.0

            # Expand dimensions to add batch size (1, 50, 50, 3)
            img_array = np.expand_dims(img_array, axis=0)

            # Model prediction
            breast_prediction = breast_model.predict(img_array)

            # breast_prediction = breast_model.predict(img_array)  # This should be the prediction line
            # Extract confidence score from the prediction
            # Assuming the model outputs a single value between 0 and 1 for binary classification
            # breast_confidence_score = breast_prediction[0][0]  # Adjust based on your model's output shape
            # For binary classification, the output is usually a single value between 0 and 1
            # If the value is greater than 0.5, classify as malignant (IDC), else benign (Non-IDC)
            # breast_confidence_score = breast_prediction[0][0]
            # Extract confidence score from the prediction
            
            breast_confidence_score = breast_prediction[0][0]

            if breast_confidence_score > 0.5:
                breast_result = "✅ Prediction: Benign (Non-IDC)"
            else:
                breast_result = "🛑 Prediction: Malignant (IDC)"


            # Pass both result and confidence to template
            return Response({
                'prediction': breast_result,
                'confidence': f"{breast_confidence_score:.6f}"  # rounding to 2 decimal places
            })

        except Exception as e:
            return render(request, 'upload.html', {'error': str(e)})


class PrdictLungCancerView(APIView):
    
    # def get(self, request):
    #     # Render the Lung Cancer From when user first visits
    #     return render(request, 'lung_cancer_upload_template.html')
    
    def post(self, request):
        file = request.FILES.get('image')
        
        if not file:
            return Response({'error': 'No file uploaded'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            img = Image.open(file).convert('RGB')
            img = img.resize((128, 128))
            img_array = np.array(img)
            img_array = img_array / 255.0   
            img_array = np.expand_dims(img_array, axis=0)
            
            lung_prediction = lung_model.predict(img_array)
            lung_confidence_score = lung_prediction[0][0]
            
            if lung_confidence_score > 0.5:
                lung_result = "🛑 Prediction: Malignant (Lung Cancer Detected.)"
            else:
                lung_result = "✅ Prediction: Benign (No Lung Cancer Detected.)"
                
            return Response({
                'prediction': lung_result,
                'confidence': f"{lung_confidence_score:.6f}"
            })
                
        except Exception as e:
            return render(request, 'lung_cancer_upload_template.html', {
                'error': f"An error occurred: {str(e)}"
            })