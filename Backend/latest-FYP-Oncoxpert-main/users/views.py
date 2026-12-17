from rest_framework import generics, permissions
from rest_framework.exceptions import NotFound
from .models import CustomUser, DoctorProfile, PatientProfile
from .serializers import (
    CustomUserSerializer, DoctorProfileSerializer, PatientProfileSerializer, CustomUserCreateSerializer
)
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer
from djoser.conf import settings as djoser_settings
from djoser.compat import get_user_email
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_decode
from django.contrib.auth import get_user_model
from django.http import HttpResponse, JsonResponse
from django.shortcuts import redirect
# from rest_framework import status
# from rest_framework.response import Response
# from djoser.views import UserViewSet
# from djoser import signals
# from djoser.utils import ActionViewMixin, encode_uid, decode_uid, send_email
from .utils import send_activation_email

from djoser.compat import get_user_email
class UsersListView(generics.ListAPIView):
    queryset = CustomUser.objects.all()
    serializer_class = CustomUserSerializer
    
class UserDetailView(generics.RetrieveAPIView):
    queryset = CustomUser.objects.all()
    serializer_class = CustomUserSerializer
    permission_classes = [permissions.IsAdminUser | permissions.IsAuthenticated]
    lookup_field = 'id'
    
    def get_object(self):
        try:
            return self.queryset.get(id=self.kwargs['id'])
        except CustomUser.DoesNotExist:
            raise NotFound("User not found.")

class RegisterUserView(generics.CreateAPIView):
    queryset = CustomUser.objects.all()
    serializer_class =  CustomUserCreateSerializer
    permission_classes = [permissions.AllowAny]
    
    def perform_create(self, serializer):
        user = serializer.save()
        user.is_active = False
        user.save()

        if djoser_settings.SEND_ACTIVATION_EMAIL:
            try:
                send_activation_email(user, self.request)
            except Exception as e:
                # Log the error, don't crash the registration
                print("Activation email sending failed:", e)

        return user



class DoctorListView(generics.ListAPIView):
    queryset = DoctorProfile.objects.filter(is_verified=True)
    serializer_class = DoctorProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

class PatientListView(generics.ListAPIView):
    queryset = PatientProfile.objects.all()
    serializer_class = PatientProfileSerializer
    permission_classes = [permissions.IsAdminUser]

class DoctorDetailView(generics.RetrieveAPIView):
    queryset = DoctorProfile.objects.all()
    serializer_class = DoctorProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'
    
    def get_object(self):
        try:
            return DoctorProfile.objects.get(user__id=self.kwargs['id'])
        except DoctorProfile.DoesNotExist:
            raise NotFound("Doctor not found.")

    
class PatientDetailView(generics.RetrieveAPIView):
    queryset = PatientProfile.objects.all()
    serializer_class = PatientProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'
    
    def get_object(self):
        try:
            return PatientProfile.objects.get(user__id=self.kwargs['id'])
        except PatientProfile.DoesNotExist:
            raise NotFound("Doctor not found.")
    
    


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
    
    
User = get_user_model()

def activate_user_account(request, uid, token):
    try:
        uid = urlsafe_base64_decode(uid).decode()
        user = User.objects.get(pk=uid)
    except (User.DoesNotExist, ValueError, TypeError, OverflowError):
        user = None

    if user is not None and default_token_generator.check_token(user, token):
        user.is_active = True
        user.save()
        return HttpResponse("Account successfully activated!"), JsonResponse("Account Successfully Activated!")
        # OR: return redirect("https://your-frontend-url/login") 
    else:
        return HttpResponse("Activation link is invalid!", status=400)
