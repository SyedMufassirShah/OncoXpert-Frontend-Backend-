from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone

GENDER_CHOICES = (
    ('Male', 'Male'),
    ('Female', 'Female'),
    ('Other', 'Other'),
)

class CustomUser(AbstractUser):
    user_uid = models.CharField(max_length=10, unique=True, editable=False)
    cnic = models.CharField(max_length=15, unique=True)
    phone = models.CharField(max_length=15, unique=True)
    gender = models.CharField(max_length=6, choices=GENDER_CHOICES)
    date_of_birth = models.DateField()
    profile_image = models.ImageField(upload_to='profiles/', blank=True, null=True)
    
    is_doctor = models.BooleanField(default=False)
    is_patient = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False)# Superuser verification for doctors
    is_staff = models.BooleanField(default=True)

    def save(self, *args, **kwargs):
        if not self.user_uid:
            count = CustomUser.objects.count() + 1
            self.user_uid = f"UID{count:03d}"
        super().save(*args, **kwargs)

    @property
    def age(self):
        today = timezone.now().date()
        dob = self.date_of_birth
        return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))



BLOOD_GROUP_CHOICES = (
    ('A+', 'A+'), ('A-', 'A-'),
    ('B+', 'B+'), ('B-', 'B-'),
    ('AB+', 'AB+'), ('AB-', 'AB-'),
    ('O+', 'O+'), ('O-', 'O-'),
)

class PatientProfile(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='patient_profile')
    blood_group = models.CharField(max_length=3, choices=BLOOD_GROUP_CHOICES)
    medical_history = models.TextField(blank=True)

    def __str__(self):
        return f"{self.user.username}"



class DoctorProfile(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='doctor_profile')
    specialization = models.CharField(max_length=100)
    bio = models.TextField(blank=True)
    license_number = models.CharField(max_length=30, unique=True)
    is_verified = models.BooleanField(default=False) 
    is_patient = models.BooleanField(default=False)
    is_doctor = models.BooleanField(default=True)
    

    def __str__(self):
        return f"Dr. {self.user.username}"


