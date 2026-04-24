from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    CustomTokenObtainPairView,
    register_view,
    me_view,
    update_profile_view,
)

urlpatterns = [
    path("login/",    CustomTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("refresh/",  TokenRefreshView.as_view(),          name="token_refresh"),
    path("register/", register_view,                       name="register"),
    path("me/",       me_view,                             name="me"),
    path("me/update/",update_profile_view,                 name="me_update"),
]
