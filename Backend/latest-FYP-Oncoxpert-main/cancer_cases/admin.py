from django.contrib import admin
from .models import (
    CancerCase,
    Symptom,
    CancerCaseImage,
    CancerCaseSymptom,
    DiagnosisResult,
    Prescription
)

# Inline model for adding symptoms directly in CancerCase admin
class CancerCaseSymptomInline(admin.TabularInline):
    model = CancerCaseSymptom
    extra = 1

class CancerCaseAdmin(admin.ModelAdmin):
    inlines = [CancerCaseSymptomInline]
    list_display = ('id', 'patient', 'doctor', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('patient__username', 'doctor__username')

# Optional: Customize Symptom admin
class SymptomAdmin(admin.ModelAdmin):
    list_display = ('id', 'name')
    search_fields = ('name',)

admin.site.register(CancerCase, CancerCaseAdmin)
admin.site.register(Symptom, SymptomAdmin)
admin.site.register(CancerCaseImage)
admin.site.register(CancerCaseSymptom)
admin.site.register(DiagnosisResult)
admin.site.register(Prescription)
