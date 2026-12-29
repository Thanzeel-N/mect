from django.conf import settings
from django.conf.urls.static import static
from django.http import HttpResponseNotFound
from django.urls import include, path, re_path

urlpatterns = [path('api/', include('catalog.urls'))]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
urlpatterns += [re_path(r'.*', lambda request: HttpResponseNotFound('Page not found'))]
