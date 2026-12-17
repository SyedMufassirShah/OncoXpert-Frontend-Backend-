from django.db import models
from users.models import CustomUser

class Symptom(models.Model):
    name = models.CharField(max_length=100)

    def __str__(self):
        return self.name


class CancerCase(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Doctor Approval'),
        ('accepted', 'Accepted by Doctor'),
        ('awaiting_info', 'Awaiting Patient Info'),
        ('in_diagnosis', 'In Diagnosis'),
        ('diagnosed', 'Diagnosed'),
        ('rejected', 'Rejected'),
        ('completed', 'Completed'),
    ]

    patient = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='cases')
    doctor = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, blank=True, limit_choices_to={'is_doctor': True})
    specialization_required = models.CharField(max_length=100)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    diagnosis_result = models.TextField(blank=True, null=True) 
    created_at = models.DateTimeField(auto_now_add=True)
    

    # ✅ Proper many-to-many linking through intermediate model
    symptoms = models.ManyToManyField(Symptom, through='CancerCaseSymptom', related_name='cases')

    def __str__(self):
        return f"Cancer Case #{self.id} - {self.patient.username}"


class CancerCaseImage(models.Model):
    case = models.ForeignKey(CancerCase, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='case_images/')


# ✅ Fixed through model — DO NOT put ManyToManyField here
class CancerCaseSymptom(models.Model):
    case = models.ForeignKey(CancerCase, on_delete=models.CASCADE)
    symptom = models.ForeignKey(Symptom, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.symptom.name} for Case #{self.case.id}"


class DiagnosisResult(models.Model):
    case = models.OneToOneField(CancerCase, on_delete=models.CASCADE, related_name='diagnosis')
    result = models.CharField(max_length=100)
    confidence = models.FloatField()
    notes = models.TextField(blank=True)


class Prescription(models.Model):
    case = models.OneToOneField(CancerCase, on_delete=models.CASCADE, related_name='prescription')
    prescribed_by = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    medication = models.TextField()
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
