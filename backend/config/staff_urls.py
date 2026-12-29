from django.conf import settings
from django.contrib import admin
from django.urls import path

from catalog.workspace import workspace

urlpatterns = [
    path(settings.STAFF_PATH + 'workspace/', workspace),
    path(settings.STAFF_PATH, admin.site.urls),
]
