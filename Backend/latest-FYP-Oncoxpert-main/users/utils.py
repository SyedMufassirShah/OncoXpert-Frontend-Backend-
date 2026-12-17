from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import default_token_generator
from django.conf import settings  

def send_activation_email(user, request):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    activation_url = f"{request.scheme}://{request.get_host()}/activate/{uid}/{token}/"

    context = {
        "user": user,
        "activation_url": activation_url,
    }

    subject = "Activate your account"
    
    from_email = settings.DEFAULT_FROM_EMAIL  # ✅ Use Django settings, not djoser_settings

    # from_email = djoser_settings.DEFAULT_FROM_EMAIL
    to_email = [user.email]

    message = render_to_string("activation_email.html", context)

    email = EmailMultiAlternatives(subject, message, from_email, to_email)
    email.attach_alternative(message, "text/html")
    email.send()
