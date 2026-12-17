from django.urls import path
from .views import RegisterUserView, DoctorListView, PatientListView, DoctorDetailView, PatientDetailView, UsersListView, UserDetailView

urlpatterns = [
    path('<int:id>/', UserDetailView.as_view(), name='users-By-Id'),
    path('all/', UsersListView.as_view(), name='all-users'),
    path('register/', RegisterUserView.as_view(), name='user-register'),
    path('doctors/', DoctorListView.as_view(), name='doctor-list'),
    path('doctors/<int:id>/', DoctorDetailView.as_view(), name='doctor-Retrieve'),
    path('patients/', PatientListView.as_view(), name='patient-list'),
    path('patients/<int:id>/', PatientDetailView.as_view(), name='patient-Retrieve'),
    
]
