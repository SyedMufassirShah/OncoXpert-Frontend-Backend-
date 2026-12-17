from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import CustomUser, DoctorProfile, PatientProfile
from django.contrib.auth.models import Group

# @receiver(post_save, sender=CustomUser)
# def create_user_profile(sender, instance, created, **kwargs):
#     if created:
#         if instance.is_doctor and not hasattr(instance, 'doctor_profile'):
#             DoctorProfile.objects.create(user=instance)
#         elif instance.is_patient and not hasattr(instance, 'patient_profile'):
#             PatientProfile.objects.create(user=instance)


@receiver(post_save, sender=CustomUser)
def assign_user_group(sender, instance, created, **kwargs):
    patient_group, _ = Group.objects.get_or_create(name='Patient')
    doctor_group, _ = Group.objects.get_or_create(name='Doctor')

    # Ensure user is in the right group based on flags
    if instance.is_doctor and instance.is_verified:
        # Remove from Patient, add to Doctor
        instance.groups.remove(patient_group)
        instance.groups.add(doctor_group)
    elif instance.is_patient:
        # Add to Patient group
        instance.groups.add(patient_group)
        instance.groups.remove(doctor_group)