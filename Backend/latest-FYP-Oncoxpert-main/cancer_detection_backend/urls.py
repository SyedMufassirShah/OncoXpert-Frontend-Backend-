"""
URL configuration for cancer_detection_backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from rest_framework_simplejwt.views import TokenRefreshView
from users.views import CustomTokenObtainPairView, activate_user_account

urlpatterns = [
    path('admin/', admin.site.urls),
    path('onco-detection/', include('api.urls')),     # app for detection / cases
    path('users/', include('users.urls')),            # users app
    # path('auth/', include('djoser.urls.jwt')),            
    path('case/', include('cancer_cases.urls')),      # cancer_case app
    path('activate/<uid>/<token>/', activate_user_account, name='activate'),
    # JWT endpoints
    path('auth/jwt/create/', CustomTokenObtainPairView.as_view(), name='jwt-create'),
    path('auth/jwt/refresh/', TokenRefreshView.as_view(), name='jwt-refresh'),
    # Djoser user management
    path('auth/', include('djoser.urls')),            
    path('auth/', include('djoser.urls.jwt')),     # 👈 Djoser fallback JWT endpoints (refresh, verify, etc.)
]


                                # Authentication-Related Endpoints:
                            # path('auth/', include('djoser.urls.authtoken')),

# | Endpoint                        | Method                    | Purpose                                             |
# | ------------------------------- | ------------------------- | --------------------------------------------------- |
# | `auth/users/`                   | `POST`                    | **Register a new user**                             |
# | `auth/users/me/`                | `GET, PUT, PATCH, DELETE` | **Manage logged-in user’s own account**             |
# | `auth/users/{id}/`              | `GET`                     | (Admin) Retrieve specific user by ID                |
# | `auth/users/activation/`        | `POST`                    | Activate user via activation token (email required) |
# | `auth/users/resend_activation/` | `POST`                    | Resend activation email                             |


                                # Password Management Endpoints
                                             
# | Endpoint                             | Method | Purpose                             |
# | ------------------------------------ | ------ | ----------------------------------- |
# | `auth/users/reset_password/`         | `POST` | **Request password reset email**    |
# | `auth/users/reset_password_confirm/` | `POST` | **Submit new password with token**  |
# | `auth/users/set_password/`           | `POST` | **Change password while logged in** |


                                # Username Management 
                                
# | Endpoint                             | Method | Purpose                             |
# | ------------------------------------ | ------ | ----------------------------------- |
# | `auth/users/reset_username/`         | `POST` | **Request username reset email**    |
# | `auth/users/reset_username_confirm/` | `POST` | **Confirm new username with token** |
# | `auth/users/set_username/`           | `POST` | **Change username while logged in** |


                                #  JWT Authentication

# from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

# path('auth/jwt/create/', TokenObtainPairView.as_view(), name='jwt-create'),
# path('auth/jwt/refresh/', TokenRefreshView.as_view(), name='jwt-refresh'),

# | Endpoint            | Method | Purpose                                      |
# | ------------------- | ------ | -------------------------------------------- |
# | `auth/jwt/create/`  | `POST` | **Log in and get access + refresh token**    |
# | `auth/jwt/refresh/` | `POST` | **Refresh access token using refresh token** |




