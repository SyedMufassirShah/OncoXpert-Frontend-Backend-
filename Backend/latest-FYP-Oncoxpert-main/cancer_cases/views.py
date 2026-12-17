from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.shortcuts import get_object_or_404
from .models import CancerCase, Symptom, Prescription
from .serializers import (
    CancerCaseSerializer,
    SymptomSerializer,
    PrescriptionSerializer,
    DoctorListSerializer
)
from users.models import DoctorProfile, PatientProfile
from .permissions import IsVerifiedDoctor
from .models import CancerCaseImage, DiagnosisResult
from .serializers import DiagnosisResultSerializer
from PIL import Image
import numpy as np
import os
from django.conf import settings
from tensorflow.keras.models import load_model
from .models import CancerCaseImage, DiagnosisResult
from .serializers import DiagnosisResultSerializer
from api.ml_model_loader import BREAST_MODEL, LUNG_MODEL, COLON_MODEL
from rest_framework.throttling import UserRateThrottle
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page

class DiagnosisThrottle(UserRateThrottle):
    rate = '40/min'

class CancerCaseViewSet(viewsets.ModelViewSet):
    queryset = CancerCase.objects.all()
    serializer_class = CancerCaseSerializer
    permission_classes = [permissions.IsAuthenticated]

    # def get_queryset(self):
    #     user = self.request.user

    #     if user.is_superuser:
    #         return CancerCase.objects.all()  # ✅ Admin sees all cases

    #     if hasattr(user, 'patient_profile'):
    #         return CancerCase.objects.filter(patient=user.patient_profile)  # ✅ Patient sees their cases

    #     if hasattr(user, 'doctor_profile'):
    #         return CancerCase.objects.filter(doctor=user.doctor_profile)  # ✅ Doctor sees their assigned cases

    #     return CancerCase.objects.none()
    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return CancerCase.objects.all()

        if hasattr(user, 'patient_profile'):
            return CancerCase.objects.filter(patient=user)  # ✅ FIXED

        if hasattr(user, 'doctor_profile'):
            return CancerCase.objects.filter(doctor=user)  # ✅ GOOD

        return CancerCase.objects.none()

    def perform_create(self, serializer):
        user = self.request.user
        if hasattr(user, 'patient_profile'):
            serializer.save(patient=user)
        else:
            raise PermissionError("Only patients can create cancer cases.")


    @action(detail=True, methods=['post'])
    def accept_case(self, request, pk=None):
        case = self.get_object()

        if not hasattr(request.user, 'doctor_profile'):
            return Response({'error': 'Only doctors can accept cases.'}, status=status.HTTP_403_FORBIDDEN)

        case.doctor = request.user
        case.status = 'accepted'
        case.save()
        return Response({'status': 'Case accepted'})

    

    
    # # Load models once globally
    # BREAST_MODEL = load_model(os.path.join(settings.BASE_DIR, 'api', 'models', 'breast_model.h5'))
    # LUNG_MODEL = load_model(os.path.join(settings.BASE_DIR, 'api', 'models', 'lung_model.h5'))


    @action(
    detail=True, 
    methods=['post'], 
    throttle_classes=[DiagnosisThrottle]
)
    def diagnose(self, request, pk=None):
        case = self.get_object()

        if not hasattr(request.user, 'doctor_profile'):
            return Response({'error': 'Only doctors can diagnose.'}, status=403)

        image_file = request.FILES.get('image')
        if not image_file:
            return Response({'error': 'Image is required for diagnosis.'}, status=400)

        # Save image
        CancerCaseImage.objects.create(case=case, image=image_file)

        specialization = case.specialization_required.lower()

        try:
            img = Image.open(image_file).convert('RGB')

            if "lung" in specialization:
                model = LUNG_MODEL
                target_size = (128, 128)
            elif "breast" in specialization:
                model = BREAST_MODEL
                target_size = (50, 50)
            elif "colon" in specialization:
                model = COLON_MODEL
                target_size = (128, 128)
            else:
                return Response({'error': 'No prediction model'}, status=400)

            img = img.resize(target_size)
            img_array = np.array(img) / 255.0
            img_array = np.expand_dims(img_array, axis=0)

            prediction = model.predict(img_array)
            confidence_score = prediction[0][0]

            if confidence_score > 0.5:
                diagnosis = "Benign"
            else:
                diagnosis = "Malignant"

            # ✅ THIS IS WHERE YOU ALREADY HAVE IT:
            result = DiagnosisResult.objects.create(
                case=case,
                result=diagnosis,
                confidence=confidence_score,
                notes=f"Predicted using {specialization} model"
            )

            # ✅ THIS IS THE NEW PART:
            case.diagnosis_result = diagnosis
            case.status = 'diagnosed'
            case.save()

            return Response(DiagnosisResultSerializer(result).data)

        except Exception as e:
            return Response({'error': str(e)}, status=500)

    
    @action(detail=True, methods=['post'])
    def prescribe(self, request, pk=None):
        case = self.get_object()

        if not hasattr(request.user, 'doctor_profile'):
            return Response({'error': 'Only doctors can prescribe.'}, status=status.HTTP_403_FORBIDDEN)

        medicine_details = request.data.get('medicine_details')
        notes = request.data.get('notes', '')
        if not medicine_details:
            return Response({'error': 'Medicine details are required.'}, status=status.HTTP_400_BAD_REQUEST)

        Prescription.objects.create(
            case=case,
            prescribed_by=request.user, 
            medication=medicine_details,
            notes=notes
        )

        case.status = 'closed'
        case.save()

        return Response({'status': 'Prescription given and case closed'})
    
    def destroy(self, request, *args, **kwargs):
        case = self.get_object()

        # Only the patient who created it or an admin can delete
        if case.patient != request.user and not request.user.is_superuser:
            return Response({'error': 'You are not allowed to delete this case.'}, status=status.HTTP_403_FORBIDDEN)

        return super().destroy(request, *args, **kwargs)



class SymptomViewSet(viewsets.ModelViewSet):
    queryset = Symptom.objects.all()
    serializer_class = SymptomSerializer
    permission_classes = [permissions.IsAuthenticated]

    @method_decorator(cache_page(60 * 15))  # 15 min
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

class PrescriptionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Prescription.objects.all()
    serializer_class = PrescriptionSerializer
    permission_classes = [permissions.IsAuthenticated, IsVerifiedDoctor]


class DoctorListView(viewsets.ReadOnlyModelViewSet):
    serializer_class = DoctorListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        specialization = self.request.query_params.get('specialization')
        if specialization:
            return DoctorProfile.objects.filter(specialization__icontains=specialization, is_verified=True)
        return DoctorProfile.objects.filter(is_verified=True)
