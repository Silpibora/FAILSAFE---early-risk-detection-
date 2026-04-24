from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),   # login, register, me
    path('api/',     include('prediction.urls')),  # predict
]
