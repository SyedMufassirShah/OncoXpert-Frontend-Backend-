from django.contrib import admin
from .models import CustomUser, DoctorProfile, PatientProfile
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

class CustomUserAdmin(BaseUserAdmin):
    model = CustomUser
    list_display = (
        'user_uid', 'username', 'email', 'phone', 'is_doctor', 'is_patient'
    )
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Extra Fields', {
            'fields': ('cnic', 'gender', 'date_of_birth', 'is_doctor', 'is_patient')
        }),
    )
    readonly_fields = ('user_uid',)  # Optional: if you want to display it but not edit it
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        # Optional: If you want to hide superuser accounts from normal users
        if request.user.is_superuser:
            return qs
        return qs.exclude(is_superuser=True)

    def has_change_permission(self, request, obj=None):
        if not request.user.is_superuser:
            # Prevent non-superusers from editing other doctors
            if obj and obj.is_doctor:
                return False
        return super().has_change_permission(request, obj)



class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'license_number', 'specialization', 'is_verified')
    search_fields = ('user__username', 'license_number', 'specialization')
    list_filter = ('is_verified', 'specialization')


class PatientProfileAdmin(admin.ModelAdmin):
    list_display = ('get_name', 'user_uid', 'age', 'gender', 'blood_group', 'get_phone')
    list_filter = ('blood_group', 'user__gender')
    search_fields = ('user__username', 'user__cnic', 'user__phone')

    def get_name(self, obj):
        return obj.user.username
    get_name.short_description = 'Patient Name'

    def user_uid(self, obj):
        return obj.user.user_uid
    user_uid.short_description = 'UID'

    def age(self, obj):
        return obj.user.age
    age.short_description = 'Age'

    def gender(self, obj):
        return obj.user.get_gender_display()
    gender.short_description = 'Gender'

    def get_phone(self, obj):
        return obj.user.phone
    get_phone.short_description = 'Phone Number'


admin.site.register(CustomUser, CustomUserAdmin)
admin.site.register(DoctorProfile, DoctorProfileAdmin)
admin.site.register(PatientProfile, PatientProfileAdmin)
