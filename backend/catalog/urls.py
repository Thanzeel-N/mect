from django.urls import path
from . import views
urlpatterns = [path('faqs/', views.faqs), path('courses/', views.courses), path('courses/<slug:slug>/', views.course_detail),
               path('announcement/', views.announcement), path('health/', views.health)]
