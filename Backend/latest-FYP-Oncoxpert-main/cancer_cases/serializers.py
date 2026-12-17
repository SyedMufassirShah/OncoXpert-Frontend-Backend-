from rest_framework import serializers
from .models import CancerCase, Symptom, Prescription, CancerCaseSymptom, DiagnosisResult, CancerCaseImage
from users.models import DoctorProfile, CustomUser
from users.serializers import CustomUserSerializer  # ✅ Import from user app


class SymptomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Symptom
        fields = '__all__'


class CancerCaseImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = CancerCaseImage
        fields = ['id', 'image']

class DiagnosisResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiagnosisResult
        fields = ['result', 'confidence', 'notes']

class PrescriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prescription
        fields = ['id', 'case', 'medication', 'notes', 'created_at']  # omit prescribed_by from fields

    def create(self, validated_data):
        user = self.context['request'].user
        return Prescription.objects.create(prescribed_by=user, **validated_data)


# class CancerCaseSerializer(serializers.ModelSerializer):
#     symptoms = SymptomSerializer(many=True, read_only=True)
#     images = CancerCaseImageSerializer(many=True, read_only=True)  # ✅ Add this
#     symptom_ids = serializers.PrimaryKeyRelatedField(
#         queryset=Symptom.objects.all(), many=True, write_only=True
#     )
#     doctor_id = serializers.PrimaryKeyRelatedField(
#         queryset=CustomUser.objects.filter(is_doctor=True), write_only=True
#     )

#     class Meta:
#         model = CancerCase
#         fields = [
#             'id', 'patient', 'doctor', 'doctor_id',
#             'specialization_required', 'description',
#             'symptoms', 'symptom_ids', 'status', 'created_at',
#             'images',  # ✅ Include image list in the output
#         ]
#         read_only_fields = ['id', 'status', 'created_at', 'doctor', 'patient']
        
#     def create(self, validated_data):
#         symptom_ids = validated_data.pop('symptom_ids', [])
#         doctor = validated_data.pop('doctor_id')
#         image_files = validated_data.pop('image_files', [])

#         case = CancerCase.objects.create(
#             **validated_data,
#             doctor=doctor
#         )

#         for symptom in symptom_ids:
#             CancerCaseSymptom.objects.create(case=case, symptom=symptom)

#         for image in image_files:
#             CancerCaseImage.objects.create(case=case, image=image)

#         return case


#     def update(self, instance, validated_data):
#         symptom_ids = validated_data.pop('symptom_ids', None)
#         image_files = validated_data.pop('image_files', [])

#         for attr, value in validated_data.items():
#             setattr(instance, attr, value)
#         instance.save()

#         if symptom_ids is not None:
#             CancerCaseSymptom.objects.filter(case=instance).delete()
#             for symptom in symptom_ids:
#                 CancerCaseSymptom.objects.create(case=instance, symptom=symptom)

#         for image in image_files:
#             CancerCaseImage.objects.create(case=instance, image=image)

#         return instance



class CancerCaseSerializer(serializers.ModelSerializer):
    symptoms = SymptomSerializer(many=True, read_only=True)
    images = CancerCaseImageSerializer(many=True, read_only=True)
    diagnosis = DiagnosisResultSerializer(read_only=True) 
    prescription = PrescriptionSerializer(read_only=True)
    patient = CustomUserSerializer(read_only=True)  # ✅  detailed serializer
    doctor = CustomUserSerializer(read_only=True)   # ✅  detailed serializer

    symptom_ids = serializers.PrimaryKeyRelatedField(
        queryset=Symptom.objects.all(), many=True, write_only=True
    )
    doctor_id = serializers.PrimaryKeyRelatedField(
        queryset=CustomUser.objects.filter(is_doctor=True), write_only=True
    )

    class Meta:
        model = CancerCase
        fields = [
            'id', 'patient', 'doctor', 'doctor_id',
            'specialization_required', 'description',
            'symptoms', 'symptom_ids', 'status', 'created_at',
            'images',
            'diagnosis',  # ✅ INCLUDE IT IN OUTPUT
            'prescription'  # ✅ INCLUDE THIS TOO
        ]
        read_only_fields = [
            'id', 'status', 'created_at',
            'doctor', 'patient', 'diagnosis', 'prescription'
        ]

    def create(self, validated_data):
        symptom_ids = validated_data.pop('symptom_ids', [])
        doctor = validated_data.pop('doctor_id')
        image_files = validated_data.pop('image_files', [])

        case = CancerCase.objects.create(
            **validated_data,
            doctor=doctor
        )

        for symptom in symptom_ids:
            CancerCaseSymptom.objects.create(case=case, symptom=symptom)

        for image in image_files:
            CancerCaseImage.objects.create(case=case, image=image)

        return case

    def update(self, instance, validated_data):
        symptom_ids = validated_data.pop('symptom_ids', None)
        image_files = validated_data.pop('image_files', [])

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if symptom_ids is not None:
            CancerCaseSymptom.objects.filter(case=instance).delete()
            for symptom in symptom_ids:
                CancerCaseSymptom.objects.create(case=instance, symptom=symptom)

        for image in image_files:
            CancerCaseImage.objects.create(case=instance, image=image)

        return instance


class DoctorListSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField()

    class Meta:
        model = DoctorProfile
        fields = ['id', 'user', 'specialization', 'is_verified']
