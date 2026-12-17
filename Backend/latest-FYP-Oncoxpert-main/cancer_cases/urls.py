from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CancerCaseViewSet, SymptomViewSet, PrescriptionViewSet, DoctorListView

router = DefaultRouter()
router.register(r'cases', CancerCaseViewSet)
router.register(r'symptoms', SymptomViewSet)
router.register(r'prescriptions', PrescriptionViewSet)
router.register(r'doctors', DoctorListView, basename='doctors')

urlpatterns = [
    path('', include(router.urls)),
]
